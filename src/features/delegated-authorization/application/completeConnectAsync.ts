import type {
  CompletedDelegatedAuthorization,
  ConnectionSnapshot,
  DelegatedAuthorizationCallback,
  DelegatedAuthorizationDependencies,
  ManagedConnection,
} from '../../../types/delegatedAuthorization.js';

/*** Atomically consume a bound attempt and persist only the trusted adapter's opaque authorization result. */
export const completeConnectAsync = async (
  dependencies: DelegatedAuthorizationDependencies,
  callback: DelegatedAuthorizationCallback,
): Promise<ConnectionSnapshot | { readonly status: 'cancelled' }> => {
  const attempt = await dependencies.repository.consumeAttemptAsync(
    callback.attemptId,
    dependencies.now(),
  );
  if (attempt?.status !== 'consumed') {
    throw new Error('The authorization attempt is expired, cancelled, or already completed.');
  }

  const result = await dependencies.adapter.completeAsync(attempt, callback);
  if ('kind' in result) return { status: 'cancelled' };

  assertCompletedBinding(attempt, result);
  const existing = await dependencies.repository.loadConnectionAsync(attempt.connectionId);
  const connection = toManagedConnection(result);
  const saved = await dependencies.repository.saveConnectionAsync(
    connection,
    existing?.revision ?? null,
  );
  if (saved === null) {
    throw new Error('A stale authorization completion cannot overwrite the current connection.');
  }

  return { connection: saved };
};

/*** Accept only a host result bound to every original initiating dimension and its requested scopes. */
const assertCompletedBinding = (
  attempt: {
    readonly tenantId: string;
    readonly projectId: string;
    readonly environmentId: string;
    readonly actorId: string;
    readonly connectionId: string;
    readonly provider: string;
    readonly requestedScopes: readonly string[];
  },
  result: CompletedDelegatedAuthorization,
): void => {
  if (
    result.tenantId !== attempt.tenantId ||
    result.projectId !== attempt.projectId ||
    result.environmentId !== attempt.environmentId ||
    result.actorId !== attempt.actorId ||
    result.connectionId !== attempt.connectionId ||
    result.provider !== attempt.provider ||
    result.authorizationId.trim().length === 0 ||
    result.authorizationRef.trim().length === 0 ||
    result.accountId.trim().length === 0 ||
    result.authorizationRevision.trim().length === 0 ||
    !attempt.requestedScopes.every((scope) => result.grantedScopes.includes(scope)) ||
    result.targets.some(
      (target) =>
        target.tenantId !== attempt.tenantId ||
        target.projectId !== attempt.projectId ||
        target.environmentId !== attempt.environmentId ||
        target.actorId !== attempt.actorId ||
        target.connectionId !== attempt.connectionId ||
        target.provider !== attempt.provider ||
        target.accountId !== result.accountId,
    )
  ) {
    throw new Error('The trusted authorization result does not match the initiating context.');
  }
};

/*** Project the adapter result into Connection-owned durable state without exposing a credential. */
const toManagedConnection = (result: CompletedDelegatedAuthorization): ManagedConnection => ({
  tenantId: result.tenantId,
  projectId: result.projectId,
  environmentId: result.environmentId,
  actorId: result.actorId,
  connectionId: result.connectionId,
  provider: result.provider,
  authorizationId: result.authorizationId,
  authorizationRef: result.authorizationRef,
  accountId: result.accountId,
  grantedScopes: result.grantedScopes,
  status: 'connected',
  revision: result.authorizationRevision,
  targets: result.targets,
});
