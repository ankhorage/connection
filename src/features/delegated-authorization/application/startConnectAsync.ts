import type {
  DelegatedAuthorizationChallenge,
  DelegatedAuthorizationDependencies,
  StartConnectInput,
} from '../../../types/delegatedAuthorization.js';

/*** Persist a bound authorization attempt before asking the trusted host to begin protocol work. */
export const startConnectAsync = async (
  dependencies: DelegatedAuthorizationDependencies,
  input: StartConnectInput,
): Promise<DelegatedAuthorizationChallenge> => {
  assertStartInput(input);
  const attempt = await dependencies.repository.createAttemptAsync(input);
  assertPendingAttempt(attempt);
  assertStartBinding(attempt, input);

  const challenge = await dependencies.adapter.startAsync(attempt);
  if (challenge.attemptId !== attempt.attemptId || challenge.expiresAt !== attempt.expiresAt) {
    throw new Error('The trusted authorization challenge does not match the durable attempt.');
  }

  return challenge;
};

/*** Reject incomplete and ambiguous public connection requests before durable state is created. */
const assertStartInput = (input: StartConnectInput): void => {
  if (
    [
      input.tenantId,
      input.projectId,
      input.environmentId,
      input.actorId,
      input.connectionId,
      input.provider,
      ...input.requestedScopes,
    ].some((value) => value.trim().length === 0) ||
    input.requestedScopes.length === 0
  ) {
    throw new Error('The connection request has an incomplete binding or scope set.');
  }
};

/*** Require a fresh durable attempt rather than allowing a host to start an expired or consumed one. */
const assertPendingAttempt = (attempt: { readonly status: string }): void => {
  if (attempt.status !== 'pending') {
    throw new Error('The authorization attempt is not pending.');
  }
};

/*** Verify that persistence cannot substitute a different initiating context. */
const assertStartBinding = (attempt: StartConnectInput, input: StartConnectInput): void => {
  if (
    attempt.tenantId !== input.tenantId ||
    attempt.projectId !== input.projectId ||
    attempt.environmentId !== input.environmentId ||
    attempt.actorId !== input.actorId ||
    attempt.connectionId !== input.connectionId ||
    attempt.provider !== input.provider ||
    attempt.requestedScopes.join('\u0000') !== input.requestedScopes.join('\u0000')
  ) {
    throw new Error('The persisted authorization attempt does not match the initiating context.');
  }
};
