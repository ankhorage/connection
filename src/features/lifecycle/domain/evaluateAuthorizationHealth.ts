import type { AuthorizationHealth, AuthorizationHealthSnapshot } from '../../../types/lifecycle.js';

/*** Classify a host-confirmed external authorization without exposing credentials or restoring removed grants. */
export const evaluateAuthorizationHealth = (
  authorization: AuthorizationHealthSnapshot,
  requiredScopes: readonly string[],
): AuthorizationHealth => {
  if (!hasCompleteBinding(authorization)) {
    return { status: 'reconnect-required' };
  }

  if (authorization.providerStatus === 'unavailable') {
    return { status: 'provider-unavailable' };
  }

  if (authorization.providerStatus === 'revoked') {
    return { status: 'revoked' };
  }

  if (authorization.providerStatus === 'expired') {
    return { status: 'expired' };
  }

  if (authorization.providerStatus === 'reconnect-required') {
    return { status: 'reconnect-required' };
  }

  if (!authorization.confirmed) {
    return { status: 'reconnect-required' };
  }

  const missingScopes = requiredScopes.filter(
    (scope) => !authorization.grantedScopes.includes(scope),
  );

  if (missingScopes.length > 0) {
    return { status: 'missing-scope', missingScopes };
  }

  return { status: 'active' };
};

/*** Require every immutable ownership dimension before treating a host snapshot as usable. */
const hasCompleteBinding = (authorization: AuthorizationHealthSnapshot): boolean =>
  [
    authorization.tenantId,
    authorization.projectId,
    authorization.environmentId,
    authorization.actorId,
    authorization.provider,
    authorization.authorizationId,
    authorization.connectionId,
    authorization.accountId,
    authorization.targetId,
  ].every((value) => value.trim().length > 0);
