import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { createCallManager, adaptSocket, CallStatus } from '../lib/CallManager/index.js';

const quietLogger = { level: 'silent', child() { return this; }, debug() {}, info() {}, warn() {}, error() {} };

const makeFakeSocket = () => {
  const queries = [];
  const sock = {
    ws: Object.assign(new EventEmitter(), { isOpen: true }),
    ev: new EventEmitter(),
    logger: quietLogger,
    authState: {
      creds: { me: { id: '6281234567890:1@s.whatsapp.net', lid: '111:1@lid' }, account: {} },
      keys: { get: async () => ({}), set: async () => {} },
    },
    signalRepository: {
      lidMapping: { getLIDForPN: async () => null, getPNForLID: async () => null, storeLIDPNMappings: async () => {} },
      encryptMessage: async () => ({}), decryptMessage: async () => ({}), migrateSession: async () => {},
    },
    query: async (node) => { queries.push(node); return { tag: 'iq', attrs: {}, content: [] }; },
    sendNode: async () => {}, generateMessageTag: () => 'tag', onUnexpectedError: () => {},
    getUSyncDevices: async () => [], assertSessions: async () => true,
    groupMetadata: async () => ({ participants: [] }), sendMessage: async () => ({}),
  };
  return { sock, queries };
};

test('adaptSocket menambah anggota yang kurang tanpa mengubah socket asli', async () => {
  const { sock, queries } = makeFakeSocket();
  const host = adaptSocket(sock);
  assert.equal(host.getStatus(), 'open');
  assert.equal(host.serverProps.lidTrustedTokenIssueToLid, false);
  await host.issuePrivacyTokens(['6281@s.whatsapp.net'], 1700000000);
  assert.equal(queries[0].attrs.xmlns, 'privacy');
  assert.equal(queries[0].content[0].content[0].attrs.type, 'trusted_contact');
  assert.equal(sock.getStatus, undefined);
  assert.equal(sock.serverProps, undefined);
});

test('adaptSocket menolak argumen yang bukan socket', () => {
  assert.throws(() => adaptSocket({}), TypeError);
});

test('createCallManager memuat engine WASM dan melepas listener saat destroy', async () => {
  const { sock } = makeFakeSocket();
  const calls = createCallManager(sock);
  await calls.ready;
  assert.equal(sock.ws.listenerCount('CB:call'), 1);
  assert.deepEqual(Object.values(CallStatus), ['offering', 'ringing', 'waiting', 'connecting', 'active', 'ended']);
  calls.destroy();
  assert.equal(sock.ws.listenerCount('CB:call'), 0);
});
