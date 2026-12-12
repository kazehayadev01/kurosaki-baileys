/* Penghubung ke internal kurosaki-baileys (diadaptasi dari baileys-main). */
import { Boom } from '@hapi/boom';
export const assertMeId = (creds) => {
    const id = creds?.me?.id;
    if (!id) {
        throw new Boom('Cannot proceed: socket is not authenticated yet (creds.me.id is missing)', { statusCode: 401 });
    }
    return id;
};
export { DEF_TAG_PREFIX } from '../../Defaults/index.js';
export { encodeSignedDeviceIdentity } from '../../Utils/validate-connection.js';
export { issueTcTokenIfNeeded, readTcToken } from './tc-token.js';
export { decodeBinaryNode } from '../../WABinary/decode.js';
export { encodeBinaryNode } from '../../WABinary/encode.js';
export { isHostedLidUser, isHostedPnUser, isLidUser, isPnUser, jidDecode, jidEncode, jidNormalizedUser, transferDevice } from '../../WABinary/jid-utils.js';
