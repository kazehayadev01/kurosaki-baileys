/**
 * Lapisan penyesuaian: socket kurosaki belum punya beberapa anggota yang dipakai
 * modul CallManager (getStatus, serverProps, issuePrivacyTokens). Fungsi ini
 * membuat "facade" yang mewarisi socket asli (properti tetap live) lalu
 * menambahkan anggota yang kurang. Socket asli tidak diubah.
 */
import { S_WHATSAPP_NET, jidNormalizedUser } from '../WABinary/jid-utils.js';
import { unixTimestampSeconds } from '../Utils/generics.js';

export function adaptSocket(sock) {
    if (!sock?.ws || !sock?.ev || !sock?.authState) {
        throw new TypeError('createCallManager: argumen harus socket hasil makeWASocket()');
    }
    const host = Object.create(sock);
    const define = (name, value) => {
        if (typeof sock[name] === 'undefined') {
            Object.defineProperty(host, name, { value, configurable: true, enumerable: false, writable: true });
        }
    };
    define('getStatus', () => (sock.ws.isOpen ? 'open' : 'close'));
    define('serverProps', { lidTrustedTokenIssueToLid: false, privacyTokenOn1to1: false, profilePicPrivacyToken: false });
    define('issuePrivacyTokens', async (jids, timestamp) => {
        const t = (timestamp ?? unixTimestampSeconds()).toString();
        return sock.query({
            tag: 'iq',
            attrs: { to: S_WHATSAPP_NET, type: 'set', xmlns: 'privacy' },
            content: [
                {
                    tag: 'tokens',
                    attrs: {},
                    content: jids.map(jid => ({
                        tag: 'token',
                        attrs: { jid: jidNormalizedUser(jid), t, type: 'trusted_contact' }
                    }))
                }
            ]
        });
    });
    return host;
}
