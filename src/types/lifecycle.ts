import type { AuthorizedTargetRef } from './target.js';

/*** Credential-free host confirmation for one exact external authorization and selected target. */
export interface AuthorizationHealthSnapshot extends AuthorizedTargetRef {
  readonly authorizationId: string;
  readonly confirmed: boolean;
  readonly providerStatus: AuthorizationProviderStatus;
  readonly grantedScopes: readonly string[];
}

/*** Host-confirmed provider state that can make an authorization unusable. */
export type AuthorizationProviderStatus =
  'active' | 'expired' | 'revoked' | 'reconnect-required' | 'unavailable';

/*** Fail-closed authorization health result without credential material. */
export type AuthorizationHealth =
  | {
      readonly status:
        'active' | 'expired' | 'revoked' | 'reconnect-required' | 'provider-unavailable';
    }
  | { readonly status: 'missing-scope'; readonly missingScopes: readonly string[] };
