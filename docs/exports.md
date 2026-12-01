# Public API

## AuthorizationHealth

Kind: `unknown`
Module: `src/types/lifecycle.ts`
Source: `src/types/lifecycle.ts:16:1`

Fail-closed authorization health result without credential material.

## AuthorizationHealthSnapshot

Kind: `type`
Module: `src/types/lifecycle.ts`
Source: `src/types/lifecycle.ts:4:1`

Credential-free host confirmation for one exact external authorization and selected target.

### Members

| Name            | Kind     | Type                          | Required | Description |
| --------------- | -------- | ----------------------------- | -------- | ----------- |
| accountId       | property | `string`                      | yes      |             |
| actorId         | property | `string`                      | yes      |             |
| authorizationId | property | `string`                      | yes      |             |
| confirmed       | property | `boolean`                     | yes      |             |
| connectionId    | property | `string`                      | yes      |             |
| environmentId   | property | `string`                      | yes      |             |
| grantedScopes   | property | `readonly string[]`           | yes      |             |
| projectId       | property | `string`                      | yes      |             |
| provider        | property | `string`                      | yes      |             |
| providerStatus  | property | `AuthorizationProviderStatus` | yes      |             |
| targetId        | property | `string`                      | yes      |             |
| tenantId        | property | `string`                      | yes      |             |

## AuthorizationProviderStatus

Kind: `unknown`
Module: `src/types/lifecycle.ts`
Source: `src/types/lifecycle.ts:12:1`

Host-confirmed provider state that can make an authorization unusable.

## AuthorizedConnectionRef

Kind: `type`
Module: `src/types/target.ts`
Source: `src/types/target.ts:4:1`

An opaque, credential-free connection binding owned by one tenant, project, environment, and actor.

### Members

| Name          | Kind     | Type     | Required | Description |
| ------------- | -------- | -------- | -------- | ----------- |
| accountId     | property | `string` | yes      |             |
| actorId       | property | `string` | yes      |             |
| connectionId  | property | `string` | yes      |             |
| environmentId | property | `string` | yes      |             |
| projectId     | property | `string` | yes      |             |
| provider      | property | `string` | yes      |             |
| tenantId      | property | `string` | yes      |             |

## AuthorizedTargetDescriptor

Kind: `type`
Module: `src/types/target.ts`
Source: `src/types/target.ts:26:1`

Credential-free target metadata returned by a trusted host after provider discovery.

### Members

| Name             | Kind     | Type                                                      | Required | Description |
| ---------------- | -------- | --------------------------------------------------------- | -------- | ----------- |
| accountId        | property | `string`                                                  | yes      |             |
| actorId          | property | `string`                                                  | yes      |             |
| capabilities     | property | `readonly TargetCapabilityHint[]`                         | yes      |             |
| connectionId     | property | `string`                                                  | yes      |             |
| connectionStatus | property | `"connected" \| "disconnected" \| "expired" \| "revoked"` | yes      |             |
| environmentId    | property | `string`                                                  | yes      |             |
| projectId        | property | `string`                                                  | yes      |             |
| provider         | property | `string`                                                  | yes      |             |
| roles            | property | `readonly string[]`                                       | yes      |             |
| scopes           | property | `readonly string[]`                                       | yes      |             |
| targetId         | property | `string`                                                  | yes      |             |
| tenantId         | property | `string`                                                  | yes      |             |

## AuthorizedTargetRef

Kind: `type`
Module: `src/types/target.ts`
Source: `src/types/target.ts:15:1`

A stable provider target selected beneath one authorized account connection.

### Members

| Name          | Kind     | Type     | Required | Description |
| ------------- | -------- | -------- | -------- | ----------- |
| accountId     | property | `string` | yes      |             |
| actorId       | property | `string` | yes      |             |
| connectionId  | property | `string` | yes      |             |
| environmentId | property | `string` | yes      |             |
| projectId     | property | `string` | yes      |             |
| provider      | property | `string` | yes      |             |
| targetId      | property | `string` | yes      |             |
| tenantId      | property | `string` | yes      |             |

## cancelConnectAsync

Kind: `value`
Module: `src/features/delegated-authorization/application/cancelConnectAsync.ts`
Source: `src/features/delegated-authorization/application/cancelConnectAsync.ts:4:14`

Cancel one still-pending attempt and ask the trusted host to retire its protocol state.

### Signatures

- `(dependencies: DelegatedAuthorizationDependencies, attemptId: string) => Promise<{ readonly status: "cancelled"; }>`
  - attemptId: `string`
  - dependencies: `DelegatedAuthorizationDependencies`
  - returns: `Promise<{ readonly status: "cancelled"; }>`

## completeConnectAsync

Kind: `value`
Module: `src/features/delegated-authorization/application/completeConnectAsync.ts`
Source: `src/features/delegated-authorization/application/completeConnectAsync.ts:10:14`

Atomically consume a bound attempt and persist only the trusted adapter's opaque authorization result.

### Signatures

- `(dependencies: DelegatedAuthorizationDependencies, callback: DelegatedAuthorizationCallback) => Promise<ConnectionSnapshot | { readonly status: "cancelled"; }>`
  - callback: `DelegatedAuthorizationCallback`
  - dependencies: `DelegatedAuthorizationDependencies`
  - returns: `Promise<ConnectionSnapshot | { readonly status: "cancelled"; }>`

## CompletedDelegatedAuthorization

Kind: `type`
Module: `src/types/delegatedAuthorization.ts`
Source: `src/types/delegatedAuthorization.ts:40:1`

Credential-free result from a host adapter after callback verification and secret persistence.

### Members

| Name                  | Kind     | Type                                    | Required | Description |
| --------------------- | -------- | --------------------------------------- | -------- | ----------- |
| accountId             | property | `string`                                | yes      |             |
| actorId               | property | `string`                                | yes      |             |
| authorizationId       | property | `string`                                | yes      |             |
| authorizationRef      | property | `string`                                | yes      |             |
| authorizationRevision | property | `string`                                | yes      |             |
| connectionId          | property | `string`                                | yes      |             |
| environmentId         | property | `string`                                | yes      |             |
| grantedScopes         | property | `readonly string[]`                     | yes      |             |
| projectId             | property | `string`                                | yes      |             |
| provider              | property | `DelegatedAuthorizationProvider`        | yes      |             |
| requestedScopes       | property | `readonly string[]`                     | yes      |             |
| targets               | property | `readonly AuthorizedTargetDescriptor[]` | yes      |             |
| tenantId              | property | `string`                                | yes      |             |

## ConnectionAccessDecision

Kind: `unknown`
Module: `src/types/connection.ts`
Source: `src/types/connection.ts:19:1`

A fail-closed eligibility result; it does not itself authorize a provider API call.

## ConnectionDescriptor

Kind: `type`
Module: `src/types/connection.ts`
Source: `src/types/connection.ts:2:1`

A credential-free view of an account linked through an external authorization owner.

### Members

| Name             | Kind     | Type                                                      | Required | Description |
| ---------------- | -------- | --------------------------------------------------------- | -------- | ----------- |
| accountId        | property | `string`                                                  | yes      |             |
| authorizationRef | property | `string`                                                  | yes      |             |
| id               | property | `string`                                                  | yes      |             |
| provider         | property | `string`                                                  | yes      |             |
| scopes           | property | `readonly string[]`                                       | yes      |             |
| status           | property | `"connected" \| "disconnected" \| "expired" \| "revoked"` | yes      |             |

## ConnectionRepositoryPort

Kind: `type`
Module: `src/types/connection.ts`
Source: `src/types/connection.ts:33:1`

Host-owned, read-only persistence boundary; credentials stay outside this package.

### Members

| Name      | Kind     | Type                                                              | Required | Description |
| --------- | -------- | ----------------------------------------------------------------- | -------- | ----------- |
| loadAsync | property | `(connectionId: string) => Promise<ConnectionDescriptor \| null>` | yes      |             |

## ConnectionRequirement

Kind: `type`
Module: `src/types/connection.ts`
Source: `src/types/connection.ts:13:1`

Requirements for using an existing external connection.

### Members

| Name     | Kind     | Type                | Required | Description |
| -------- | -------- | ------------------- | -------- | ----------- |
| provider | property | `string`            | yes      |             |
| scopes   | property | `readonly string[]` | yes      |             |

## ConnectionSnapshot

Kind: `type`
Module: `src/types/delegatedAuthorization.ts`
Source: `src/types/delegatedAuthorization.ts:66:1`

Completed connection snapshot returned without plaintext credentials.

### Members

| Name       | Kind     | Type                | Required | Description |
| ---------- | -------- | ------------------- | -------- | ----------- |
| connection | property | `ManagedConnection` | yes      |             |

## ConnectionTargetDiscoveryPort

Kind: `type`
Module: `src/types/target.ts`
Source: `src/types/target.ts:74:1`

Host-owned provider discovery and current-target resolution boundary; credentials stay external.

### Members

| Name                           | Kind     | Type                                                                                      | Required | Description |
| ------------------------------ | -------- | ----------------------------------------------------------------------------------------- | -------- | ----------- |
| discoverAuthorizedTargetsAsync | property | `(connection: AuthorizedConnectionRef) => Promise<readonly AuthorizedTargetDescriptor[]>` | yes      |             |
| resolveAuthorizedTargetAsync   | property | `(target: AuthorizedTargetRef) => Promise<AuthorizedTargetDescriptor \| null>`            | yes      |             |

## DelegatedAuthorizationAttempt

Kind: `type`
Module: `src/types/delegatedAuthorization.ts`
Source: `src/types/delegatedAuthorization.ts:19:1`

Durable Connection-owned authorization attempt; it contains no callback secret or credential.

### Members

| Name            | Kind     | Type                                                  | Required | Description |
| --------------- | -------- | ----------------------------------------------------- | -------- | ----------- |
| actorId         | property | `string`                                              | yes      |             |
| attemptId       | property | `string`                                              | yes      |             |
| connectionId    | property | `string`                                              | yes      |             |
| environmentId   | property | `string`                                              | yes      |             |
| expiresAt       | property | `string`                                              | yes      |             |
| projectId       | property | `string`                                              | yes      |             |
| provider        | property | `DelegatedAuthorizationProvider`                      | yes      |             |
| purpose         | property | `"connect" \| "reconnect"`                            | yes      |             |
| requestedScopes | property | `readonly string[]`                                   | yes      |             |
| status          | property | `"cancelled" \| "expired" \| "pending" \| "consumed"` | yes      |             |
| tenantId        | property | `string`                                              | yes      |             |

## DelegatedAuthorizationBinding

Kind: `type`
Module: `src/types/delegatedAuthorization.ts`
Source: `src/types/delegatedAuthorization.ts:8:1`

Immutable initiating context for an external delegated authorization.

### Members

| Name            | Kind     | Type                             | Required | Description |
| --------------- | -------- | -------------------------------- | -------- | ----------- |
| actorId         | property | `string`                         | yes      |             |
| connectionId    | property | `string`                         | yes      |             |
| environmentId   | property | `string`                         | yes      |             |
| projectId       | property | `string`                         | yes      |             |
| provider        | property | `DelegatedAuthorizationProvider` | yes      |             |
| requestedScopes | property | `readonly string[]`              | yes      |             |
| tenantId        | property | `string`                         | yes      |             |

## DelegatedAuthorizationCallback

Kind: `type`
Module: `src/types/delegatedAuthorization.ts`
Source: `src/types/delegatedAuthorization.ts:34:1`

Opaque callback transport received by the trusted host after its protocol verification.

### Members

| Name      | Kind     | Type     | Required | Description |
| --------- | -------- | -------- | -------- | ----------- |
| attemptId | property | `string` | yes      |             |
| payload   | property | `string` | yes      |             |

## DelegatedAuthorizationChallenge

Kind: `type`
Module: `src/types/delegatedAuthorization.ts`
Source: `src/types/delegatedAuthorization.ts:27:1`

Safe host challenge that may be returned to the initiating client.

### Members

| Name             | Kind     | Type     | Required | Description |
| ---------------- | -------- | -------- | -------- | ----------- |
| attemptId        | property | `string` | yes      |             |
| authorizationUrl | property | `string` | yes      |             |
| expiresAt        | property | `string` | yes      |             |

## DelegatedAuthorizationDependencies

Kind: `type`
Module: `src/types/delegatedAuthorization.ts`
Source: `src/types/delegatedAuthorization.ts:111:1`

Explicit dependencies for Connection-owned delegated authorization orchestration.

### Members

| Name       | Kind     | Type                                   | Required | Description |
| ---------- | -------- | -------------------------------------- | -------- | ----------- |
| adapter    | property | `TrustedDelegatedAuthorizationAdapter` | yes      |             |
| now        | property | `() => string`                         | yes      |             |
| repository | property | `DelegatedAuthorizationRepositoryPort` | yes      |             |

## DelegatedAuthorizationProvider

Kind: `unknown`
Module: `src/types/delegatedAuthorization.ts`
Source: `src/types/delegatedAuthorization.ts:4:1`

Distinct delegated authorization identities supported by Connection.

## DelegatedAuthorizationRepositoryPort

Kind: `type`
Module: `src/types/delegatedAuthorization.ts`
Source: `src/types/delegatedAuthorization.ts:92:1`

Durable Connection state boundary; consuming an attempt and replacing a connection must be atomic.

### Members

| Name                | Kind     | Type                                                                                                      | Required | Description |
| ------------------- | -------- | --------------------------------------------------------------------------------------------------------- | -------- | ----------- |
| cancelAttemptAsync  | property | `(attemptId: string, now: string) => Promise<DelegatedAuthorizationAttempt \| null>`                      | yes      |             |
| consumeAttemptAsync | property | `(attemptId: string, now: string) => Promise<DelegatedAuthorizationAttempt \| null>`                      | yes      |             |
| createAttemptAsync  | property | `(input: StartConnectInput) => Promise<DelegatedAuthorizationAttempt>`                                    | yes      |             |
| loadAttemptAsync    | property | `(attemptId: string) => Promise<DelegatedAuthorizationAttempt \| null>`                                   | yes      |             |
| loadConnectionAsync | property | `(connectionId: string) => Promise<ManagedConnection \| null>`                                            | yes      |             |
| saveConnectionAsync | property | `(connection: ManagedConnection, expectedRevision: string \| null) => Promise<ManagedConnection \| null>` | yes      |             |

## disconnectConnectionAsync

Kind: `value`
Module: `src/features/delegated-authorization/application/disconnectConnectionAsync.ts`
Source: `src/features/delegated-authorization/application/disconnectConnectionAsync.ts:9:14`

Disconnect an exact authorized target through the established durable revocation lifecycle.

### Signatures

- `(dependencies: RevocationDependencies, operation: RevocationOperation) => Promise<RevocationResult>`
  - dependencies: `RevocationDependencies`
  - operation: `RevocationOperation`
  - returns: `Promise<RevocationResult>`

## discoverAuthorizedTargetsAsync

Kind: `value`
Module: `src/features/targets/application/discoverAuthorizedTargetsAsync.ts`
Source: `src/features/targets/application/discoverAuthorizedTargetsAsync.ts:10:14`

Discover provider targets and return one fail-closed eligibility decision for each host result.

### Signatures

- `(port: ConnectionTargetDiscoveryPort, requirement: TargetDiscoveryRequirement) => Promise<readonly TargetEligibilityDecision[]>`
  - port: `ConnectionTargetDiscoveryPort`
  - requirement: `TargetDiscoveryRequirement`
  - returns: `Promise<readonly TargetEligibilityDecision[]>`

## evaluateAuthorizationHealth

Kind: `value`
Module: `src/features/lifecycle/domain/evaluateAuthorizationHealth.ts`
Source: `src/features/lifecycle/domain/evaluateAuthorizationHealth.ts:4:14`

Classify a host-confirmed external authorization without exposing credentials or restoring removed grants.

### Signatures

- `(authorization: AuthorizationHealthSnapshot, requiredScopes: readonly string[]) => AuthorizationHealth`
  - authorization: `AuthorizationHealthSnapshot`
  - requiredScopes: `readonly string[]`
  - returns: `AuthorizationHealth`

## evaluateConnectionAccess

Kind: `value`
Module: `src/features/access/domain/evaluateConnectionAccess.ts`
Source: `src/features/access/domain/evaluateConnectionAccess.ts:8:14`

Evaluate an existing connection without fetching or exposing credentials.

### Signatures

- `(connection: ConnectionDescriptor | null, requirement: ConnectionRequirement) => ConnectionAccessDecision`
  - connection: `ConnectionDescriptor | null`
  - requirement: `ConnectionRequirement`
  - returns: `ConnectionAccessDecision`

## evaluateTargetEligibility

Kind: `value`
Module: `src/features/targets/domain/evaluateTargetEligibility.ts`
Source: `src/features/targets/domain/evaluateTargetEligibility.ts:9:14`

Evaluate a discovered target against its exact tenant, project, environment, actor, provider, account, and operation binding.

### Signatures

- `(target: AuthorizedTargetDescriptor | null, requirement: TargetEligibilityRequirement) => TargetEligibilityDecision`
  - requirement: `TargetEligibilityRequirement`
  - target: `AuthorizedTargetDescriptor | null`
  - returns: `TargetEligibilityDecision`

## ManagedConnection

Kind: `type`
Module: `src/types/delegatedAuthorization.ts`
Source: `src/types/delegatedAuthorization.ts:50:1`

Credential-free durable state for one connected external account.

### Members

| Name             | Kind     | Type                                                    | Required | Description |
| ---------------- | -------- | ------------------------------------------------------- | -------- | ----------- |
| accountId        | property | `string`                                                | yes      |             |
| actorId          | property | `string`                                                | yes      |             |
| authorizationId  | property | `string`                                                | yes      |             |
| authorizationRef | property | `string`                                                | yes      |             |
| connectionId     | property | `string`                                                | yes      |             |
| environmentId    | property | `string`                                                | yes      |             |
| grantedScopes    | property | `readonly string[]`                                     | yes      |             |
| projectId        | property | `string`                                                | yes      |             |
| provider         | property | `DelegatedAuthorizationProvider`                        | yes      |             |
| revision         | property | `string`                                                | yes      |             |
| status           | property | `"reconnect-required" \| "connected" \| "disconnected"` | yes      |             |
| targets          | property | `readonly AuthorizedTargetDescriptor[]`                 | yes      |             |
| tenantId         | property | `string`                                                | yes      |             |

## reconcileRevocationAsync

Kind: `value`
Module: `src/features/revocation/application/reconcileRevocationAsync.ts`
Source: `src/features/revocation/application/reconcileRevocationAsync.ts:10:14`

Reconcile one exact revocation operation through trusted persistence, provider, and credential boundaries.

### Signatures

- `(dependencies: RevocationDependencies, operation: RevocationOperation) => Promise<RevocationResult>`
  - dependencies: `RevocationDependencies`
  - operation: `RevocationOperation`
  - returns: `Promise<RevocationResult>`

## refreshConnectionAsync

Kind: `value`
Module: `src/features/delegated-authorization/application/refreshConnectionAsync.ts`
Source: `src/features/delegated-authorization/application/refreshConnectionAsync.ts:7:14`

Refresh through the trusted adapter and reject a stale credential update with revision compare-and-swap.

### Signatures

- `(dependencies: DelegatedAuthorizationDependencies, connectionId: string) => Promise<ConnectionSnapshot | { readonly status: "reconnect-required"; }>`
  - connectionId: `string`
  - dependencies: `DelegatedAuthorizationDependencies`
  - returns: `Promise<ConnectionSnapshot | { readonly status: "reconnect-required"; }>`

## resolveAuthorizedTargetAsync

Kind: `value`
Module: `src/features/targets/application/resolveAuthorizedTargetAsync.ts`
Source: `src/features/targets/application/resolveAuthorizedTargetAsync.ts:9:14`

Re-resolve a selected target through the trusted host before an external effect is attempted.

### Signatures

- `(port: ConnectionTargetDiscoveryPort, requirement: TargetEligibilityRequirement) => Promise<TargetEligibilityDecision>`
  - port: `ConnectionTargetDiscoveryPort`
  - requirement: `TargetEligibilityRequirement`
  - returns: `Promise<TargetEligibilityDecision>`

## resolveConnectionAccessAsync

Kind: `value`
Module: `src/features/access/application/resolveConnectionAccessAsync.ts`
Source: `src/features/access/application/resolveConnectionAccessAsync.ts:9:14`

Resolve connection metadata through a host port and evaluate requested access.

### Signatures

- `(repository: ConnectionRepositoryPort, connectionId: string, requirement: ConnectionRequirement) => Promise<ConnectionAccessDecision>`
  - connectionId: `string`
  - repository: `ConnectionRepositoryPort`
  - requirement: `ConnectionRequirement`
  - returns: `Promise<ConnectionAccessDecision>`

## retryConnectAsync

Kind: `value`
Module: `src/features/delegated-authorization/application/retryConnectAsync.ts`
Source: `src/features/delegated-authorization/application/retryConnectAsync.ts:9:14`

Create a new reconnect attempt after a cancellation, expiry, or recoverable authorization failure.

### Signatures

- `(dependencies: DelegatedAuthorizationDependencies, input: StartConnectInput) => Promise<DelegatedAuthorizationChallenge>`
  - dependencies: `DelegatedAuthorizationDependencies`
  - input: `StartConnectInput`
  - returns: `Promise<DelegatedAuthorizationChallenge>`

## RevocationDependencies

Kind: `type`
Module: `src/types/revocation.ts`
Source: `src/types/revocation.ts:62:1`

Explicit trusted dependencies required for durable revocation reconciliation.

### Members

| Name        | Kind     | Type                            | Required | Description |
| ----------- | -------- | ------------------------------- | -------- | ----------- |
| credentials | property | `TrustedCredentialRemovalPort`  | yes      |             |
| provider    | property | `TrustedProviderRevocationPort` | yes      |             |
| repository  | property | `RevocationRepositoryPort`      | yes      |             |

## RevocationOperation

Kind: `type`
Module: `src/types/revocation.ts`
Source: `src/types/revocation.ts:4:1`

Immutable, exact identity for one durable delegated-authorization revocation effect.

### Members

| Name            | Kind     | Type     | Required | Description |
| --------------- | -------- | -------- | -------- | ----------- |
| accountId       | property | `string` | yes      |             |
| actorId         | property | `string` | yes      |             |
| authorizationId | property | `string` | yes      |             |
| connectionId    | property | `string` | yes      |             |
| effectId        | property | `string` | yes      |             |
| environmentId   | property | `string` | yes      |             |
| projectId       | property | `string` | yes      |             |
| provider        | property | `string` | yes      |             |
| targetId        | property | `string` | yes      |             |
| tenantId        | property | `string` | yes      |             |

## RevocationRecord

Kind: `type`
Module: `src/types/revocation.ts`
Source: `src/types/revocation.ts:10:1`

Durable trusted state for an exact revocation operation.

### Members

| Name              | Kind     | Type                                                                            | Required | Description |
| ----------------- | -------- | ------------------------------------------------------------------------------- | -------- | ----------- |
| operation         | property | `RevocationOperation`                                                           | yes      |             |
| remoteEvidenceId  | property | `string \| undefined`                                                           | no       |             |
| state             | property | `"revoked" \| "revocation-pending" \| "remote-revoked" \| "credential-removed"` | yes      |             |
| terminalReceiptId | property | `string \| undefined`                                                           | no       |             |

## RevocationRepositoryPort

Kind: `type`
Module: `src/types/revocation.ts`
Source: `src/types/revocation.ts:35:1`

Durable record boundary for one exact revocation operation.

### Members

| Name              | Kind     | Type                                                            | Required | Description |
| ----------------- | -------- | --------------------------------------------------------------- | -------- | ----------- |
| loadAsync         | property | `(effectId: string) => Promise<RevocationRecord \| null>`       | yes      |             |
| recordIntentAsync | property | `(operation: RevocationOperation) => Promise<RevocationRecord>` | yes      |             |
| saveAsync         | property | `(record: RevocationRecord) => Promise<RevocationRecord>`       | yes      |             |

## RevocationResult

Kind: `unknown`
Module: `src/types/revocation.ts`
Source: `src/types/revocation.ts:30:1`

A safe revocation outcome; ambiguous provider work remains pending.

## startConnectAsync

Kind: `value`
Module: `src/features/delegated-authorization/application/startConnectAsync.ts`
Source: `src/features/delegated-authorization/application/startConnectAsync.ts:8:14`

Persist a bound authorization attempt before asking the trusted host to begin protocol work.

### Signatures

- `(dependencies: DelegatedAuthorizationDependencies, input: StartConnectInput) => Promise<DelegatedAuthorizationChallenge>`
  - dependencies: `DelegatedAuthorizationDependencies`
  - input: `StartConnectInput`
  - returns: `Promise<DelegatedAuthorizationChallenge>`

## StartConnectInput

Kind: `type`
Module: `src/types/delegatedAuthorization.ts`
Source: `src/types/delegatedAuthorization.ts:61:1`

Explicit user request to begin a new Connect or Reconnect attempt.

### Members

| Name            | Kind     | Type                                    | Required | Description |
| --------------- | -------- | --------------------------------------- | -------- | ----------- |
| actorId         | property | `string`                                | yes      |             |
| connectionId    | property | `string`                                | yes      |             |
| environmentId   | property | `string`                                | yes      |             |
| projectId       | property | `string`                                | yes      |             |
| provider        | property | `DelegatedAuthorizationProvider`        | yes      |             |
| purpose         | property | `"connect" \| "reconnect" \| undefined` | no       |             |
| requestedScopes | property | `readonly string[]`                     | yes      |             |
| tenantId        | property | `string`                                | yes      |             |

## TargetCapabilityHint

Kind: `type`
Module: `src/types/target.ts`
Source: `src/types/target.ts:20:1`

A provider-confirmed or unresolved capability indication for one target operation.

### Members

| Name      | Kind     | Type                                          | Required | Description |
| --------- | -------- | --------------------------------------------- | -------- | ----------- |
| operation | property | `string`                                      | yes      |             |
| status    | property | `"confirmed" \| "ineligible" \| "unverified"` | yes      |             |

## TargetDiscoveryRequirement

Kind: `type`
Module: `src/types/target.ts`
Source: `src/types/target.ts:42:1`

Requirements used to discover target eligibility without selecting a target in advance.

### Members

| Name       | Kind     | Type                      | Required | Description |
| ---------- | -------- | ------------------------- | -------- | ----------- |
| connection | property | `AuthorizedConnectionRef` | yes      |             |
| operation  | property | `string`                  | yes      |             |
| roles      | property | `readonly string[]`       | yes      |             |
| scopes     | property | `readonly string[]`       | yes      |             |

## TargetEligibilityDecision

Kind: `unknown`
Module: `src/types/target.ts`
Source: `src/types/target.ts:50:1`

A fail-closed target decision; a grant still requires host-side revalidation before effects.

## TargetEligibilityRequirement

Kind: `type`
Module: `src/types/target.ts`
Source: `src/types/target.ts:34:1`

Required connection binding, operation, roles, and scopes for target eligibility.

### Members

| Name      | Kind     | Type                  | Required | Description |
| --------- | -------- | --------------------- | -------- | ----------- |
| operation | property | `string`              | yes      |             |
| roles     | property | `readonly string[]`   | yes      |             |
| scopes    | property | `readonly string[]`   | yes      |             |
| target    | property | `AuthorizedTargetRef` | yes      |             |

## TrustedCredentialRemovalPort

Kind: `type`
Module: `src/types/revocation.ts`
Source: `src/types/revocation.ts:55:1`

Trusted secret boundary that can remove only the credential selected by an exact operation.

### Members

| Name                       | Kind     | Type                                                                    | Required | Description |
| -------------------------- | -------- | ----------------------------------------------------------------------- | -------- | ----------- |
| removeExactCredentialAsync | property | `(operation: RevocationOperation) => Promise<"removed" \| "not-found">` | yes      |             |

## TrustedDelegatedAuthorizationAdapter

Kind: `type`
Module: `src/types/delegatedAuthorization.ts`
Source: `src/types/delegatedAuthorization.ts:71:1`

Trusted host boundary for protocol work, callback validation, refresh, and secret persistence.

### Members

| Name          | Kind     | Type                                                                                                                                                                                                                                            | Required | Description |
| ------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ----------- |
| cancelAsync   | property | `(attempt: DelegatedAuthorizationAttempt) => Promise<void>`                                                                                                                                                                                     | yes      |             |
| completeAsync | property | `(attempt: DelegatedAuthorizationAttempt, callback: DelegatedAuthorizationCallback) => Promise<CompletedDelegatedAuthorization \| { readonly kind: "cancelled"; }>`                                                                             | yes      |             |
| refreshAsync  | property | `(connection: ManagedConnection) => Promise<{ readonly kind: "refreshed"; readonly authorizationRef: string; readonly grantedScopes: readonly string[]; readonly authorizationRevision: string; } \| { readonly kind: "reconnect-required"; }>` | yes      |             |
| startAsync    | property | `(attempt: DelegatedAuthorizationAttempt) => Promise<DelegatedAuthorizationChallenge>`                                                                                                                                                          | yes      |             |

## TrustedProviderRevocationPort

Kind: `type`
Module: `src/types/revocation.ts`
Source: `src/types/revocation.ts:42:1`

Trusted host boundary for provider revocation and authoritative recovery evidence.

### Members

| Name                      | Kind     | Type                                                                                                                                                                   | Required | Description |
| ------------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ----------- |
| findVerifiedEvidenceAsync | property | `(operation: RevocationOperation) => Promise<VerifiedProviderRevocationEvidence \| null>`                                                                              | yes      |             |
| revokeAsync               | property | `(operation: RevocationOperation) => Promise<{ readonly kind: "revoked"; readonly evidence: VerifiedProviderRevocationEvidence; } \| { readonly kind: "ambiguous"; }>` | yes      |             |

## VerifiedProviderRevocationEvidence

Kind: `type`
Module: `src/types/revocation.ts`
Source: `src/types/revocation.ts:18:1`

Authoritative provider evidence bound to the exact durable operation it confirms.

### Members

| Name       | Kind     | Type                  | Required | Description |
| ---------- | -------- | --------------------- | -------- | ----------- |
| evidenceId | property | `string`              | yes      |             |
| operation  | property | `RevocationOperation` | yes      |             |

## VerifiedRevocationReceipt

Kind: `type`
Module: `src/types/revocation.ts`
Source: `src/types/revocation.ts:24:1`

Connection-verified terminal receipt; callers cannot use it to remove a credential.

### Members

| Name            | Kind     | Type     | Required | Description |
| --------------- | -------- | -------- | -------- | ----------- |
| accountId       | property | `string` | yes      |             |
| actorId         | property | `string` | yes      |             |
| authorizationId | property | `string` | yes      |             |
| connectionId    | property | `string` | yes      |             |
| effectId        | property | `string` | yes      |             |
| environmentId   | property | `string` | yes      |             |
| projectId       | property | `string` | yes      |             |
| provider        | property | `string` | yes      |             |
| targetId        | property | `string` | yes      |             |
| tenantId        | property | `string` | yes      |             |
