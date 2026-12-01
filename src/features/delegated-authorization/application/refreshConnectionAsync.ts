import type {
  ConnectionSnapshot,
  DelegatedAuthorizationDependencies,
} from '../../../types/delegatedAuthorization.js';

/*** Refresh through the trusted adapter and reject a stale credential update with revision compare-and-swap. */
export const refreshConnectionAsync = async (
  dependencies: DelegatedAuthorizationDependencies,
  connectionId: string,
): Promise<ConnectionSnapshot | { readonly status: 'reconnect-required' }> => {
  const connection = await dependencies.repository.loadConnectionAsync(connectionId);
  if (connection === null || connection.status === 'disconnected') {
    throw new Error('The connection is unavailable for refresh.');
  }

  const result = await dependencies.adapter.refreshAsync(connection);
  const replacement =
    result.kind === 'reconnect-required'
      ? { ...connection, status: 'reconnect-required' as const }
      : {
          ...connection,
          authorizationRef: result.authorizationRef,
          grantedScopes: result.grantedScopes,
          status: 'connected' as const,
          revision: result.authorizationRevision,
        };
  const saved = await dependencies.repository.saveConnectionAsync(replacement, connection.revision);
  if (saved === null) {
    throw new Error('A stale refresh cannot overwrite the current connection.');
  }

  return result.kind === 'reconnect-required'
    ? { status: 'reconnect-required' }
    : { connection: saved };
};
