import { describe, expect, it } from 'bun:test';

import { reconcileRevocationAsync } from '../../../index.js';

const operation = {
  effectId: 'effect-1',
  tenantId: 'tenant-1',
  projectId: 'project-1',
  environmentId: 'production',
  actorId: 'actor-1',
  provider: 'linkedin',
  authorizationId: 'authorization-1',
  connectionId: 'connection-1',
  accountId: 'account-1',
  targetId: 'target-1',
};

interface TestRecord {
  readonly operation: typeof operation;
  readonly state: 'revocation-pending' | 'remote-revoked' | 'credential-removed' | 'revoked';
  readonly remoteEvidenceId?: string;
  readonly terminalReceiptId?: string;
}

interface FixtureOptions {
  readonly record?: TestRecord;
  readonly evidence?: { readonly evidenceId: string; readonly operation: typeof operation } | null;
  readonly revokeResult?: 'revoked' | 'ambiguous';
  readonly removalFailure?: Error;
}

interface FixtureState {
  record: TestRecord | null;
  readonly calls: { revoke: number; remove: number };
}

/*** Build a fake boundary set that preserves the durable record between reconciliation calls. */
const createDependencies = (options?: FixtureOptions) => {
  const state: FixtureState = {
    record: options?.record ?? null,
    calls: { revoke: 0, remove: 0 },
  };

  return {
    dependencies: {
      repository: createRepository(state),
      provider: createProvider(state, options),
      credentials: createCredentials(state, options),
    } satisfies Parameters<typeof reconcileRevocationAsync>[0],
    calls: state.calls,
    getRecord: () => state.record,
  };
};

/*** Model the trusted record store, including atomic intent creation for duplicate calls. */
const createRepository = (
  state: FixtureState,
): Parameters<typeof reconcileRevocationAsync>[0]['repository'] => ({
  loadAsync: () => Promise.resolve(state.record),
  recordIntentAsync: (requested) => {
    state.record = { operation: requested, state: 'revocation-pending' };
    return Promise.resolve(state.record);
  },
  saveAsync: (saved) => {
    state.record = saved;
    return Promise.resolve(saved);
  },
});

/*** Model a provider that returns only trusted evidence or an explicitly ambiguous outcome. */
const createProvider = (
  state: FixtureState,
  options?: FixtureOptions,
): Parameters<typeof reconcileRevocationAsync>[0]['provider'] => ({
  findVerifiedEvidenceAsync: () => Promise.resolve(options?.evidence ?? null),
  revokeAsync: () => {
    state.calls.revoke += 1;
    return Promise.resolve(
      options?.revokeResult === 'ambiguous'
        ? { kind: 'ambiguous' as const }
        : {
            kind: 'revoked' as const,
            evidence: { evidenceId: 'provider-evidence-1', operation },
          },
    );
  },
});

/*** Model a trusted exact-credential boundary without exposing secret material to the test. */
const createCredentials = (
  state: FixtureState,
  options?: FixtureOptions,
): Parameters<typeof reconcileRevocationAsync>[0]['credentials'] => ({
  removeExactCredentialAsync: () => {
    state.calls.remove += 1;
    return options?.removalFailure === undefined
      ? Promise.resolve('removed' as const)
      : Promise.reject(options.removalFailure);
  },
});

describe('trusted revocation reconciliation', () => {
  it('records a verified remote revoke before removing only the exact bound credential', async () => {
    const fixture = createDependencies();

    expect(await reconcileRevocationAsync(fixture.dependencies, operation)).toEqual({
      status: 'revoked',
      receipt: operation,
    });
    expect(fixture.calls).toEqual({ revoke: 1, remove: 1 });
    expect(fixture.getRecord()).toEqual({
      operation,
      state: 'revoked',
      remoteEvidenceId: 'provider-evidence-1',
      terminalReceiptId: operation.effectId,
    });
  });
});

describe('revocation binding validation', () => {
  it('rejects incomplete operation identities before any durable or provider action', async () => {
    const fixture = createDependencies();

    await expectRevocationFailureAsync(
      reconcileRevocationAsync(fixture.dependencies, { ...operation, tenantId: ' ' }),
      'incomplete binding',
    );
    expect(fixture.calls).toEqual({ revoke: 0, remove: 0 });
    expect(fixture.getRecord()).toBeNull();
  });

  it('rejects every caller binding that does not match the durable operation', async () => {
    const fixture = createDependencies({
      record: { operation, state: 'revocation-pending' },
    });

    for (const requested of [
      { ...operation, effectId: 'other-effect' },
      { ...operation, tenantId: 'other-tenant' },
      { ...operation, projectId: 'other-project' },
      { ...operation, environmentId: 'staging' },
      { ...operation, actorId: 'other-actor' },
      { ...operation, provider: 'facebook' },
      { ...operation, authorizationId: 'other-authorization' },
      { ...operation, connectionId: 'other-connection' },
      { ...operation, accountId: 'other-account' },
      { ...operation, targetId: 'other-target' },
    ]) {
      await expectRevocationFailureAsync(
        reconcileRevocationAsync(fixture.dependencies, requested),
        'does not match',
      );
    }
    expect(fixture.calls).toEqual({ revoke: 0, remove: 0 });
  });
});

describe('revocation recovery', () => {
  it('fails closed when the provider result is ambiguous', async () => {
    const fixture = createDependencies({ revokeResult: 'ambiguous' });

    expect(await reconcileRevocationAsync(fixture.dependencies, operation)).toEqual({
      status: 'revocation-pending',
    });
    expect(fixture.calls).toEqual({ revoke: 1, remove: 0 });
  });
});

describe('remote-revocation recovery', () => {
  it('recovers a remote-success crash window from trusted provider evidence without replaying revoke', async () => {
    const fixture = createDependencies({
      record: { operation, state: 'revocation-pending' },
      evidence: { evidenceId: 'provider-evidence-1', operation },
    });

    expect(await reconcileRevocationAsync(fixture.dependencies, operation)).toMatchObject({
      status: 'revoked',
    });
    expect(fixture.calls).toEqual({ revoke: 0, remove: 1 });
  });
});

describe('provider evidence provenance', () => {
  it('rejects evidence bound to another exact operation before credential deletion', async () => {
    const fixture = createDependencies({
      record: { operation, state: 'revocation-pending' },
      evidence: {
        evidenceId: 'provider-evidence-1',
        operation: { ...operation, targetId: 'another-target' },
      },
    });

    await expectRevocationFailureAsync(
      reconcileRevocationAsync(fixture.dependencies, operation),
      'does not match',
    );
    expect(fixture.calls).toEqual({ revoke: 0, remove: 0 });
  });
});

describe('credential-removal recovery', () => {
  it('recovers a local-removal crash window without replaying provider revoke or credential removal', async () => {
    const fixture = createDependencies({
      record: {
        operation,
        state: 'credential-removed',
        remoteEvidenceId: 'provider-evidence-1',
      },
    });

    expect(await reconcileRevocationAsync(fixture.dependencies, operation)).toMatchObject({
      status: 'revoked',
    });
    expect(fixture.calls).toEqual({ revoke: 0, remove: 0 });
  });
});

describe('terminal revocation replay', () => {
  it('does not issue additional side effects for a terminal duplicate', async () => {
    const fixture = createDependencies({
      record: {
        operation,
        state: 'revoked',
        remoteEvidenceId: 'provider-evidence-1',
        terminalReceiptId: operation.effectId,
      },
    });

    expect(await reconcileRevocationAsync(fixture.dependencies, operation)).toMatchObject({
      status: 'revoked',
    });
    expect(fixture.calls).toEqual({ revoke: 0, remove: 0 });
  });
});

describe('credential removal failures', () => {
  it('rejects a persisted remote state without verified evidence before credential deletion', async () => {
    const fixture = createDependencies({
      record: { operation, state: 'remote-revoked' },
    });

    await expectRevocationFailureAsync(
      reconcileRevocationAsync(fixture.dependencies, operation),
      'lacks verified remote evidence',
    );
    expect(fixture.calls).toEqual({ revoke: 0, remove: 0 });
  });

  it('leaves the durable remote-revoked state intact when credential removal fails', async () => {
    const fixture = createDependencies({ removalFailure: new Error('secret store unavailable') });

    await expectRevocationFailureAsync(
      reconcileRevocationAsync(fixture.dependencies, operation),
      'secret store unavailable',
    );
    expect(fixture.getRecord()).toEqual({
      operation,
      state: 'remote-revoked',
      remoteEvidenceId: 'provider-evidence-1',
    });
  });
});

/*** Assert an asynchronous failure without treating a caller-supplied receipt as success evidence. */
const expectRevocationFailureAsync = async (
  result: Promise<unknown>,
  message: string,
): Promise<void> => {
  try {
    await result;
    throw new Error('Expected revocation to fail.');
  } catch (error) {
    if (!(error instanceof Error)) throw error;
    expect(error.message).toContain(message);
  }
};
