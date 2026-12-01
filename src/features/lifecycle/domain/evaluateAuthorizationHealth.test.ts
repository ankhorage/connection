import { describe, expect, it } from 'bun:test';

import { evaluateAuthorizationHealth } from './evaluateAuthorizationHealth.js';

const activeAuthorization = {
  tenantId: 'tenant-1',
  projectId: 'project-1',
  environmentId: 'production',
  actorId: 'actor-1',
  provider: 'linkedin',
  authorizationId: 'authorization-1',
  connectionId: 'connection-1',
  accountId: 'account-1',
  targetId: 'target-1',
  confirmed: true,
  providerStatus: 'active' as const,
  grantedScopes: ['post:write'],
};

describe('authorization health', () => {
  it.each([
    ['active', activeAuthorization, [], { status: 'active' }],
    [
      'expired',
      { ...activeAuthorization, providerStatus: 'expired' as const },
      [],
      { status: 'expired' },
    ],
    [
      'revoked',
      { ...activeAuthorization, providerStatus: 'revoked' as const },
      [],
      { status: 'revoked' },
    ],
    [
      'provider unavailable',
      { ...activeAuthorization, providerStatus: 'unavailable' as const },
      [],
      { status: 'provider-unavailable' },
    ],
    [
      'unconfirmed',
      { ...activeAuthorization, confirmed: false },
      [],
      { status: 'reconnect-required' },
    ],
    [
      'missing binding',
      { ...activeAuthorization, targetId: '  ' },
      [],
      { status: 'reconnect-required' },
    ],
    [
      'missing scopes',
      activeAuthorization,
      ['post:write', 'comment:write'],
      { status: 'missing-scope', missingScopes: ['comment:write'] },
    ],
  ] as const)(
    'returns %s without exposing credentials',
    (_name, authorization, scopes, expected) => {
      expect(evaluateAuthorizationHealth(authorization, scopes)).toEqual(expected);
    },
  );
});
