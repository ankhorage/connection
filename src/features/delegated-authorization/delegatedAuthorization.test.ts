import { expect, it } from 'bun:test';

import {
  cancelConnectAsync,
  completeConnectAsync,
  type CompletedDelegatedAuthorization,
  type DelegatedAuthorizationAttempt,
  type DelegatedAuthorizationDependencies,
  type ManagedConnection,
  refreshConnectionAsync,
  retryConnectAsync,
  startConnectAsync,
} from '../../index.js';

const input = {
  tenantId: 'tenant-1',
  projectId: 'project-1',
  environmentId: 'production',
  actorId: 'actor-1',
  connectionId: 'connection-1',
  provider: 'instagram-login' as const,
  requestedScopes: ['instagram_basic'],
};
const target = {
  tenantId: input.tenantId,
  projectId: input.projectId,
  environmentId: input.environmentId,
  actorId: input.actorId,
  provider: input.provider,
  connectionId: input.connectionId,
  accountId: 'instagram-account-1',
  targetId: 'instagram-professional-1',
  connectionStatus: 'connected' as const,
  roles: ['publisher'],
  scopes: ['instagram_basic'],
  capabilities: [{ operation: 'publish', status: 'confirmed' as const }],
};
const completed = (
  overrides: Partial<CompletedDelegatedAuthorization> = {},
): CompletedDelegatedAuthorization => ({
  ...input,
  authorizationId: 'authorization-1',
  authorizationRef: 'opaque-authorization-ref',
  accountId: target.accountId,
  grantedScopes: input.requestedScopes,
  targets: [target],
  authorizationRevision: 'revision-1',
  ...overrides,
});
interface State {
  attempts: Map<string, DelegatedAuthorizationAttempt>;
  connection: ManagedConnection | null;
  result: CompletedDelegatedAuthorization | { readonly kind: 'cancelled' };
  refresh: boolean;
  cancels: number;
}
const createState = (result = completed(), refresh = true): State => ({
  attempts: new Map(),
  connection: null,
  result,
  refresh,
  cancels: 0,
});

/*** Model only atomic Connection-owned persistence transitions. */
const createRepository = (state: State): DelegatedAuthorizationDependencies['repository'] => ({
  createAttemptAsync: (request) => {
    const attempt: DelegatedAuthorizationAttempt = {
      ...request,
      purpose: request.purpose ?? 'connect',
      attemptId: `attempt-${state.attempts.size + 1}`,
      status: 'pending',
      expiresAt: '2026-12-01T06:00:00.000Z',
    };
    state.attempts.set(attempt.attemptId, attempt);
    return Promise.resolve(attempt);
  },
  loadAttemptAsync: (id) => Promise.resolve(state.attempts.get(id) ?? null),
  consumeAttemptAsync: (id, now) => transitionAttempt(state, id, now, 'consumed'),
  cancelAttemptAsync: (id, now) => transitionAttempt(state, id, now, 'cancelled'),
  loadConnectionAsync: () => Promise.resolve(state.connection),
  saveConnectionAsync: (connection, expected) => {
    if (
      state.connection?.revision !== expected &&
      (state.connection !== null || expected !== null)
    ) {
      return Promise.resolve(null);
    }
    state.connection = connection;
    return Promise.resolve(connection);
  },
});
/*** Atomically move a still-live attempt to one terminal state. */
const transitionAttempt = (
  state: State,
  id: string,
  now: string,
  status: 'consumed' | 'cancelled',
) => {
  const attempt = state.attempts.get(id);
  if (attempt?.status !== 'pending' || attempt.expiresAt <= now) return Promise.resolve(null);
  const updated = { ...attempt, status };
  state.attempts.set(id, updated);
  return Promise.resolve(updated);
};
/*** Model the host boundary without protocol values or credentials. */
const createAdapter = (state: State): DelegatedAuthorizationDependencies['adapter'] => ({
  startAsync: (attempt) =>
    Promise.resolve({
      attemptId: attempt.attemptId,
      authorizationUrl: `https://trusted.example.test/${attempt.attemptId}`,
      expiresAt: attempt.expiresAt,
    }),
  completeAsync: () => Promise.resolve(state.result),
  cancelAsync: () => {
    state.cancels += 1;
    return Promise.resolve();
  },
  refreshAsync: (connection) =>
    Promise.resolve(
      state.refresh
        ? {
            kind: 'refreshed' as const,
            authorizationRef: 'rotated-opaque-authorization-ref',
            grantedScopes: connection.grantedScopes,
            authorizationRevision: 'revision-2',
          }
        : { kind: 'reconnect-required' as const },
    ),
});
/*** Build deterministic trusted-adapter fixtures. */
const createFixture = (result = completed(), refresh = true) => {
  const state = createState(result, refresh);
  return {
    state,
    dependencies: {
      repository: createRepository(state),
      adapter: createAdapter(state),
      now: () => '2026-12-01T05:00:00.000Z',
    } satisfies DelegatedAuthorizationDependencies,
  };
};
/*** Assert a rejected lifecycle promise without treating a failure as success. */
const expectFailureAsync = async (result: Promise<unknown>, message: string): Promise<void> => {
  try {
    await result;
    throw new Error('Expected lifecycle failure.');
  } catch (error) {
    if (!(error instanceof Error)) throw error;
    expect(error.message).toContain(message);
  }
};

it('connects only a host-verified bound result without exposing credentials', async () => {
  const fixture = createFixture();
  const challenge = await startConnectAsync(fixture.dependencies, input);
  const result = await completeConnectAsync(fixture.dependencies, {
    attemptId: challenge.attemptId,
    payload: 'host-verified-callback',
  });
  expect(JSON.stringify(result)).not.toContain('token');
  expect(result).toMatchObject({
    connection: { authorizationRef: 'opaque-authorization-ref', provider: 'instagram-login' },
  });
});
it('rejects a cross-actor callback result before it is persisted', async () => {
  const fixture = createFixture(completed({ actorId: 'actor-2' }));
  const challenge = await startConnectAsync(fixture.dependencies, input);
  await expectFailureAsync(
    completeConnectAsync(fixture.dependencies, {
      attemptId: challenge.attemptId,
      payload: 'callback',
    }),
    'does not match',
  );
  expect(fixture.state.connection).toBeNull();
});
it('cancels once and retries with a new reconnect attempt', async () => {
  const fixture = createFixture();
  const challenge = await startConnectAsync(fixture.dependencies, input);
  expect(await cancelConnectAsync(fixture.dependencies, challenge.attemptId)).toEqual({
    status: 'cancelled',
  });
  await expectFailureAsync(
    cancelConnectAsync(fixture.dependencies, challenge.attemptId),
    'cannot be cancelled',
  );
  expect(await retryConnectAsync(fixture.dependencies, input)).toMatchObject({
    attemptId: 'attempt-2',
  });
  expect(fixture.state.cancels).toBe(1);
});
it('fails closed for duplicate completion, invalid scopes, foreign targets, and stale refreshes', async () => {
  const fixture = createFixture();
  await expectFailureAsync(
    startConnectAsync(fixture.dependencies, { ...input, requestedScopes: [] }),
    'incomplete',
  );
  const challenge = await startConnectAsync(fixture.dependencies, input);
  await completeConnectAsync(fixture.dependencies, {
    attemptId: challenge.attemptId,
    payload: 'callback',
  });
  await expectFailureAsync(
    completeConnectAsync(fixture.dependencies, {
      attemptId: challenge.attemptId,
      payload: 'callback',
    }),
    'already completed',
  );
  const foreign = createFixture(
    completed({ targets: [{ ...target, provider: 'facebook-login' }] }),
  );
  const foreignChallenge = await startConnectAsync(foreign.dependencies, input);
  await expectFailureAsync(
    completeConnectAsync(foreign.dependencies, {
      attemptId: foreignChallenge.attemptId,
      payload: 'callback',
    }),
    'does not match',
  );
  fixture.state.connection = {
    ...completed(),
    provider: input.provider,
    status: 'connected',
    revision: 'revision-1',
  };
  const staleDependencies = {
    ...fixture.dependencies,
    repository: {
      ...fixture.dependencies.repository,
      saveConnectionAsync: () => Promise.resolve(null),
    },
  } satisfies DelegatedAuthorizationDependencies;
  await expectFailureAsync(
    refreshConnectionAsync(staleDependencies, input.connectionId),
    'stale refresh',
  );
});
it('marks an expired or revoked host grant as requiring a fresh reconnect', async () => {
  const fixture = createFixture(completed(), false);
  fixture.state.connection = {
    ...completed(),
    provider: input.provider,
    status: 'connected',
    revision: 'revision-1',
  };
  expect(await refreshConnectionAsync(fixture.dependencies, input.connectionId)).toEqual({
    status: 'reconnect-required',
  });
});
