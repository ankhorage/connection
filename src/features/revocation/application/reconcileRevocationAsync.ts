/*** Reconcile one exact revocation operation through trusted persistence, provider, and credential boundaries. */
export const reconcileRevocationAsync = async (
  dependencies: RevocationDependencies,
  operation: RevocationOperation,
): Promise<RevocationResult> => {
  assertCompleteOperation(operation);
  const record = await loadOrRecordIntentAsync(dependencies.repository, operation);
  assertExactOperation(record.operation, operation);

  if (record.state === 'revoked') {
    return toVerifiedReceipt(record);
  }

  const remoteRecord =
    record.state === 'revocation-pending'
      ? await recordRemoteRevocationAsync(dependencies, record)
      : record;

  if (remoteRecord === null) {
    return { status: 'revocation-pending' };
  }

  assertVerifiedRemoteRecord(remoteRecord);

  const credentialRemovedRecord =
    remoteRecord.state === 'remote-revoked'
      ? await removeCredentialAsync(dependencies, remoteRecord)
      : remoteRecord;

  return toVerifiedReceipt(
    await dependencies.repository.saveAsync({
      ...credentialRemovedRecord,
      state: 'revoked',
      terminalReceiptId: credentialRemovedRecord.operation.effectId,
    }),
  );
};

interface RevocationOperation {
  readonly effectId: string;
  readonly tenantId: string;
  readonly projectId: string;
  readonly environment: string;
  readonly actorId: string;
  readonly provider: string;
  readonly authorizationId: string;
  readonly connectionId: string;
  readonly accountId: string;
  readonly targetId: string;
}

interface RevocationRecord {
  readonly operation: RevocationOperation;
  readonly state: 'revocation-pending' | 'remote-revoked' | 'credential-removed' | 'revoked';
  readonly remoteEvidenceId?: string;
  readonly terminalReceiptId?: string;
}

type RevocationResult =
  | { readonly status: 'revocation-pending' }
  | { readonly status: 'revoked'; readonly receipt: VerifiedRevocationReceipt };

interface VerifiedRevocationReceipt {
  readonly effectId: string;
  readonly tenantId: string;
  readonly projectId: string;
  readonly environment: string;
  readonly actorId: string;
  readonly provider: string;
  readonly authorizationId: string;
  readonly connectionId: string;
  readonly accountId: string;
  readonly targetId: string;
}

interface RevocationDependencies {
  readonly repository: RevocationRepositoryPort;
  readonly provider: TrustedProviderRevocationPort;
  readonly credentials: TrustedCredentialRemovalPort;
}

interface RevocationRepositoryPort {
  readonly loadAsync: (effectId: string) => Promise<RevocationRecord | null>;
  readonly recordIntentAsync: (operation: RevocationOperation) => Promise<RevocationRecord>;
  readonly saveAsync: (record: RevocationRecord) => Promise<RevocationRecord>;
}

interface TrustedProviderRevocationPort {
  readonly findVerifiedEvidenceAsync: (
    operation: RevocationOperation,
  ) => Promise<{ readonly evidenceId: string } | null>;
  readonly revokeAsync: (
    operation: RevocationOperation,
  ) => Promise<
    { readonly kind: 'revoked'; readonly evidenceId: string } | { readonly kind: 'ambiguous' }
  >;
}

interface TrustedCredentialRemovalPort {
  readonly removeExactCredentialAsync: (
    operation: RevocationOperation,
  ) => Promise<'removed' | 'not-found'>;
}

/*** Load a durable operation before creating an intent so duplicate requests share one trusted record. */
const loadOrRecordIntentAsync = async (
  repository: RevocationRepositoryPort,
  operation: RevocationOperation,
): Promise<RevocationRecord> =>
  (await repository.loadAsync(operation.effectId)) ?? repository.recordIntentAsync(operation);

/*** Persist authoritative provider evidence before a credential boundary can be crossed. */
const recordRemoteRevocationAsync = async (
  dependencies: RevocationDependencies,
  record: RevocationRecord,
): Promise<RevocationRecord | null> => {
  const existingEvidence = await dependencies.provider.findVerifiedEvidenceAsync(record.operation);

  if (existingEvidence !== null) {
    assertEvidenceId(existingEvidence.evidenceId);
    return dependencies.repository.saveAsync({
      ...record,
      state: 'remote-revoked',
      remoteEvidenceId: existingEvidence.evidenceId,
    });
  }

  const result = await dependencies.provider.revokeAsync(record.operation);

  if (result.kind === 'ambiguous') {
    return null;
  }

  assertEvidenceId(result.evidenceId);

  return dependencies.repository.saveAsync({
    ...record,
    state: 'remote-revoked',
    remoteEvidenceId: result.evidenceId,
  });
};

/*** Remove only the credential selected by the persisted operation after remote evidence is durable. */
const removeCredentialAsync = async (
  dependencies: RevocationDependencies,
  record: RevocationRecord,
): Promise<RevocationRecord> => {
  await dependencies.credentials.removeExactCredentialAsync(record.operation);

  return dependencies.repository.saveAsync({
    ...record,
    state: 'credential-removed',
  });
};

/*** Fail closed unless the persisted operation matches every immutable caller-independent binding. */
const assertExactOperation = (
  persisted: RevocationOperation,
  requested: RevocationOperation,
): void => {
  if (
    persisted.effectId !== requested.effectId ||
    persisted.tenantId !== requested.tenantId ||
    persisted.projectId !== requested.projectId ||
    persisted.environment !== requested.environment ||
    persisted.actorId !== requested.actorId ||
    persisted.provider !== requested.provider ||
    persisted.authorizationId !== requested.authorizationId ||
    persisted.connectionId !== requested.connectionId ||
    persisted.accountId !== requested.accountId ||
    persisted.targetId !== requested.targetId
  ) {
    throw new Error('The persisted revocation operation does not match the requested binding.');
  }
};

/*** Reject blank identity dimensions so matching empty fields cannot select a credential. */
const assertCompleteOperation = (operation: RevocationOperation): void => {
  if (
    [
      operation.effectId,
      operation.tenantId,
      operation.projectId,
      operation.environment,
      operation.actorId,
      operation.provider,
      operation.authorizationId,
      operation.connectionId,
      operation.accountId,
      operation.targetId,
    ].some((value) => value.trim().length === 0)
  ) {
    throw new Error('The revocation operation has an incomplete binding.');
  }
};

/*** Reject incomplete or forged persisted evidence before any local secret lifecycle transition. */
const assertVerifiedRemoteRecord = (record: RevocationRecord): void => {
  if (
    (record.state !== 'remote-revoked' && record.state !== 'credential-removed') ||
    record.remoteEvidenceId === undefined
  ) {
    throw new Error('The revocation record lacks verified remote evidence.');
  }

  assertEvidenceId(record.remoteEvidenceId);
};

/*** Require a nonblank trusted provider evidence reference before recording remote revocation. */
const assertEvidenceId = (evidenceId: string): void => {
  if (evidenceId.trim().length === 0) {
    throw new Error('The provider evidence reference is invalid.');
  }
};

/*** Expose a receipt only after the trusted record has reached its terminal state. */
const toVerifiedReceipt = (
  record: RevocationRecord,
): Extract<RevocationResult, { readonly status: 'revoked' }> => {
  if (record.state !== 'revoked' || record.terminalReceiptId !== record.operation.effectId) {
    throw new Error('The revocation record is not terminal.');
  }

  if (record.remoteEvidenceId === undefined) {
    throw new Error('The terminal revocation record lacks verified remote evidence.');
  }

  assertEvidenceId(record.remoteEvidenceId);

  const {
    effectId,
    tenantId,
    projectId,
    environment,
    actorId,
    provider,
    authorizationId,
    connectionId,
    accountId,
    targetId,
  } = record.operation;

  return {
    status: 'revoked',
    receipt: {
      effectId,
      tenantId,
      projectId,
      environment,
      actorId,
      provider,
      authorizationId,
      connectionId,
      accountId,
      targetId,
    },
  };
};
