# Public API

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
