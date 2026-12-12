/**
 * CallManager: VoIP berbasis whatsapp-rust (WASM), diport dari baileys-main
 * (asal: baileys-voip 0.1.1 oleh WhiskeySockets, MIT) dan disesuaikan untuk kurosaki-baileys.
 * Berdampingan dengan lib/VoIP (VoipClient). Pakai salah satu per socket, jangan keduanya sekaligus.
 */
import { createCallManager as createRawCallManager } from './dist/manager.js';
import { adaptSocket } from './compat.js';

export * from './dist/index.js';
export { adaptSocket } from './compat.js';

/** Buat CallManager untuk socket kurosaki (socket otomatis disesuaikan). */
export const createCallManager = (sock, options) => createRawCallManager(adaptSocket(sock), options);
