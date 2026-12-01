import type { AuthorizedConnectionRef, AuthorizedTargetDescriptor } from './target.js';

/*** Distinct delegated authorization identities supported by Connection. */
export type DelegatedAuthorizationProvider =
  'facebook-login' | 'instagram-login' | 'linkedin' | 'pinterest';

/*** Immutable initiating context for an external delegated authorization. */
export interface DelegatedAuthorizationBinding {
  readonly tenantId: string;
  readonly projectId: string;
  readonly environmentId: string;
  readonly actorId: string;
  readonly connectionId: string;
  readonly provider: DelegatedAuthorizationProvider;
  readonly requestedScopes: readonly string[];
}

/*** Durable Connection-owned authorization attempt; it contains no callback secret or credential. */
export interface DelegatedAuthorizationAttempt extends DelegatedAuthorizationBinding {
  readonly attemptId: string;
  readonly purpose: 'connect' | 'reconnect';
  readonly status: 'pending' | 'cancelled' | 'consumed' | 'expired';
  readonly expiresAt: string;
}

/*** Safe host challenge that may be returned to the initiating client. */
export interface DelegatedAuthorizationChallenge {
  readonly attemptId: string;
  readonly authorizationUrl: string;
  readonly expiresAt: string;
}

/*** Opaque callback transport received by the trusted host after its protocol verification. */
export interface DelegatedAuthorizationCallback {
  readonly attemptId: string;
  readonly payload: string;
}

/*** Credential-free result from a host adapter after callback verification and secret persistence. */
export interface CompletedDelegatedAuthorization extends DelegatedAuthorizationBinding {
  readonly authorizationId: string;
  readonly authorizationRef: string;
  readonly accountId: string;
  readonly grantedScopes: readonly string[];
  readonly targets: readonly AuthorizedTargetDescriptor[];
  readonly authorizationRevision: string;
}

/*** Credential-free durable state for one connected external account. */
export interface ManagedConnection extends AuthorizedConnectionRef {
  readonly provider: DelegatedAuthorizationProvider;
  readonly authorizationId: string;
  readonly authorizationRef: string;
  readonly grantedScopes: readonly string[];
  readonly status: 'connected' | 'reconnect-required' | 'disconnected';
  readonly revision: string;
  readonly targets: readonly AuthorizedTargetDescriptor[];
}

/*** Explicit user request to begin a new Connect or Reconnect attempt. */
export interface StartConnectInput extends DelegatedAuthorizationBinding {
  readonly purpose?: 'connect' | 'reconnect';
}

/*** Completed connection snapshot returned without plaintext credentials. */
export interface ConnectionSnapshot {
  readonly connection: ManagedConnection;
}

/*** Trusted host boundary for protocol work, callback validation, refresh, and secret persistence. */
export interface TrustedDelegatedAuthorizationAdapter {
  readonly startAsync: (
    attempt: DelegatedAuthorizationAttempt,
  ) => Promise<DelegatedAuthorizationChallenge>;
  readonly completeAsync: (
    attempt: DelegatedAuthorizationAttempt,
    callback: DelegatedAuthorizationCallback,
  ) => Promise<CompletedDelegatedAuthorization | { readonly kind: 'cancelled' }>;
  readonly cancelAsync: (attempt: DelegatedAuthorizationAttempt) => Promise<void>;
  readonly refreshAsync: (connection: ManagedConnection) => Promise<
    | {
        readonly kind: 'refreshed';
        readonly authorizationRef: string;
        readonly grantedScopes: readonly string[];
        readonly authorizationRevision: string;
      }
    | { readonly kind: 'reconnect-required' }
  >;
}

/*** Durable Connection state boundary; consuming an attempt and replacing a connection must be atomic. */
export interface DelegatedAuthorizationRepositoryPort {
  readonly createAttemptAsync: (input: StartConnectInput) => Promise<DelegatedAuthorizationAttempt>;
  readonly loadAttemptAsync: (attemptId: string) => Promise<DelegatedAuthorizationAttempt | null>;
  readonly consumeAttemptAsync: (
    attemptId: string,
    now: string,
  ) => Promise<DelegatedAuthorizationAttempt | null>;
  readonly cancelAttemptAsync: (
    attemptId: string,
    now: string,
  ) => Promise<DelegatedAuthorizationAttempt | null>;
  readonly loadConnectionAsync: (connectionId: string) => Promise<ManagedConnection | null>;
  readonly saveConnectionAsync: (
    connection: ManagedConnection,
    expectedRevision: string | null,
  ) => Promise<ManagedConnection | null>;
}

/*** Explicit dependencies for Connection-owned delegated authorization orchestration. */
export interface DelegatedAuthorizationDependencies {
  readonly repository: DelegatedAuthorizationRepositoryPort;
  readonly adapter: TrustedDelegatedAuthorizationAdapter;
  readonly now: () => string;
}
