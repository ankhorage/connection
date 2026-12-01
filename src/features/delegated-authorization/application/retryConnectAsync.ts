import type {
  DelegatedAuthorizationChallenge,
  DelegatedAuthorizationDependencies,
  StartConnectInput,
} from '../../../types/delegatedAuthorization.js';
import { startConnectAsync } from './startConnectAsync.js';

/*** Create a new reconnect attempt after a cancellation, expiry, or recoverable authorization failure. */
export const retryConnectAsync = async (
  dependencies: DelegatedAuthorizationDependencies,
  input: StartConnectInput,
): Promise<DelegatedAuthorizationChallenge> =>
  startConnectAsync(dependencies, { ...input, purpose: 'reconnect' });
