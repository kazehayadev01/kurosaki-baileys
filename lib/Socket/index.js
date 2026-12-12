import { DEFAULT_CONNECTION_CONFIG } from "../Defaults/index.js";
import { makeCommunitiesSocket } from "./communities.js";
import { VoipClient } from "../VoIP/index.js";
import { createCallManager } from "../CallManager/index.js";
import { prepareChannelMessageContent } from "../Utils/channel-messages.js";
import {
  makeNewsletterStatusSender,
  makeNewsletterStatusReactionSender,
  makeNewsletterStatusRevokeSender,
  makeNewsletterStatusFetcher,
  makeNewsletterStatusUpdatesFetcher,
} from "../Utils/newsletter-status.js";
export { Dugong } from "./dugong.js";
const makeWASocket = (config) => {
  const newConfig = {
    ...DEFAULT_CONNECTION_CONFIG,
    ...config,
  };
  const sock = makeCommunitiesSocket(newConfig);
  // question / questionReply / questionResponse / newsletterAdminInvite / newsletterFollowerInvite
  const sendMessage = sock.sendMessage.bind(sock);
  sock.sendMessage = (jid, content, options = {}) =>
    sendMessage(jid, prepareChannelMessageContent(content), options);
  // status saluran (dari @levvsync/baileys 0.0.5, LevviSync, MIT)
  sock.sendNewsletterStatus = makeNewsletterStatusSender(sock, newConfig);
  sock.sendNewsletterStatusReaction = makeNewsletterStatusReactionSender(sock);
  sock.revokeNewsletterStatus = makeNewsletterStatusRevokeSender(sock);
  sock.getNewsletterStatuses = makeNewsletterStatusFetcher(sock);
  sock.getNewsletterStatusUpdates = makeNewsletterStatusUpdatesFetcher(sock);
  // sock.voip: one VoipClient per socket. A reconnect creates a new socket, and
  // with it a fresh, correctly bound client, so no manual re-binding is needed.
  let voip = null;
  Object.defineProperty(sock, "voip", {
    configurable: true,
    enumerable: false,
    get() {
      if (!voip) voip = new VoipClient({ socket: sock });
      return voip;
    },
  });
  // sock.calls: CallManager (engine whatsapp-rust/WASM, port dari baileys-main). Dibuat malas
  // saat pertama diakses. Pakai salah satu dari sock.voip atau sock.calls per socket, bukan keduanya.
  let calls = null;
  Object.defineProperty(sock, "calls", {
    configurable: true,
    enumerable: false,
    get() {
      if (!calls) calls = createCallManager(sock);
      return calls;
    },
  });
  return sock;
};
export default makeWASocket;
//# sourceMappingURL=index.js.map
