import type {
  RevocationDependencies,
  RevocationOperation,
  RevocationResult,
} from '../../../types/revocation.js';
import { reconcileRevocationAsync } from '../../revocation/application/reconcileRevocationAsync.js';

/*** Disconnect an exact authorized target through the established durable revocation lifecycle. */
export const disconnectConnectionAsync = async (
  dependencies: RevocationDependencies,
  operation: RevocationOperation,
): Promise<RevocationResult> => reconcileRevocationAsync(dependencies, operation);
