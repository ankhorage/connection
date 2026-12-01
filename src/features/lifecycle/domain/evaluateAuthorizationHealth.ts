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

interface AuthorizationHealthSnapshot {
  readonly tenantId: string;
  readonly projectId: string;
  readonly environment: string;
  readonly actorId: string;
  readonly provider: string;
  readonly authorizationId: string;
  readonly connectionId: string;
  readonly accountId: string;
  readonly targetId: string;
  readonly confirmed: boolean;
  readonly providerStatus: 'active' | 'expired' | 'revoked' | 'reconnect-required' | 'unavailable';
  readonly grantedScopes: readonly string[];
}

type AuthorizationHealth =
  | {
      readonly status:
        'active' | 'expired' | 'revoked' | 'reconnect-required' | 'provider-unavailable';
    }
  | { readonly status: 'missing-scope'; readonly missingScopes: readonly string[] };

/*** Require every immutable ownership dimension before treating a host snapshot as usable. */
const hasCompleteBinding = (authorization: AuthorizationHealthSnapshot): boolean =>
  [
    authorization.tenantId,
    authorization.projectId,
    authorization.environment,
    authorization.actorId,
    authorization.provider,
    authorization.authorizationId,
    authorization.connectionId,
    authorization.accountId,
    authorization.targetId,
  ].every((value) => value.trim().length > 0);
