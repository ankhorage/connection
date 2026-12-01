import type { DelegatedAuthorizationDependencies } from '../../../types/delegatedAuthorization.js';

/*** Cancel one still-pending attempt and ask the trusted host to retire its protocol state. */
export const cancelConnectAsync = async (
  dependencies: DelegatedAuthorizationDependencies,
  attemptId: string,
): Promise<{ readonly status: 'cancelled' }> => {
  const attempt = await dependencies.repository.cancelAttemptAsync(attemptId, dependencies.now());
  if (attempt?.status !== 'cancelled') {
    throw new Error('The authorization attempt cannot be cancelled.');
  }
  await dependencies.adapter.cancelAsync(attempt);
  return { status: 'cancelled' };
};
