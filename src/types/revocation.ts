import type { AuthorizedTargetRef } from './target.js';

/*** Immutable, exact identity for one durable delegated-authorization revocation effect. */
export interface RevocationOperation extends AuthorizedTargetRef {
  readonly effectId: string;
  readonly authorizationId: string;
}

/*** Durable trusted state for an exact revocation operation. */
export interface RevocationRecord {
  readonly operation: RevocationOperation;
  readonly state: 'revocation-pending' | 'remote-revoked' | 'credential-removed' | 'revoked';
  readonly remoteEvidenceId?: string;
  readonly terminalReceiptId?: string;
}

/*** Authoritative provider evidence bound to the exact durable operation it confirms. */
export interface VerifiedProviderRevocationEvidence {
  readonly evidenceId: string;
  readonly operation: RevocationOperation;
}

/*** Connection-verified terminal receipt; callers cannot use it to remove a credential. */
export interface VerifiedRevocationReceipt extends AuthorizedTargetRef {
  readonly effectId: string;
  readonly authorizationId: string;
}

/*** A safe revocation outcome; ambiguous provider work remains pending. */
export type RevocationResult =
  | { readonly status: 'revocation-pending' }
  | { readonly status: 'revoked'; readonly receipt: VerifiedRevocationReceipt };

/*** Durable record boundary for one exact revocation operation. */
export interface RevocationRepositoryPort {
  readonly loadAsync: (effectId: string) => Promise<RevocationRecord | null>;
  readonly recordIntentAsync: (operation: RevocationOperation) => Promise<RevocationRecord>;
  readonly saveAsync: (record: RevocationRecord) => Promise<RevocationRecord>;
}

/*** Trusted host boundary for provider revocation and authoritative recovery evidence. */
export interface TrustedProviderRevocationPort {
  readonly findVerifiedEvidenceAsync: (
    operation: RevocationOperation,
  ) => Promise<VerifiedProviderRevocationEvidence | null>;
  readonly revokeAsync: (
    operation: RevocationOperation,
  ) => Promise<
    | { readonly kind: 'revoked'; readonly evidence: VerifiedProviderRevocationEvidence }
    | { readonly kind: 'ambiguous' }
  >;
}

/*** Trusted secret boundary that can remove only the credential selected by an exact operation. */
export interface TrustedCredentialRemovalPort {
  readonly removeExactCredentialAsync: (
    operation: RevocationOperation,
  ) => Promise<'removed' | 'not-found'>;
}

/*** Explicit trusted dependencies required for durable revocation reconciliation. */
export interface RevocationDependencies {
  readonly repository: RevocationRepositoryPort;
  readonly provider: TrustedProviderRevocationPort;
  readonly credentials: TrustedCredentialRemovalPort;
}
