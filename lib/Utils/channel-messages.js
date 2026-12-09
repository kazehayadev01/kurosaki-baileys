/*
 * Builder pesan khusus channel (newsletter): tanya-jawab dan undangan admin/follower.
 * Diport dari elaina-baileys (Utils/modern-messages.js) dan disesuaikan dengan
 * jalur `rawMessage` milik kurosaki-baileys.
 *
 * Pemakaian lewat sock.sendMessage (otomatis dibungkus di Socket/index.js):
 *   sock.sendMessage(jid, { question: { text: 'Tanya apa?' } })
 *   sock.sendMessage(jid, { questionReply: { text: 'Jawab', serverQuestionId: 123 } })
 *   sock.sendMessage(jid, { questionResponse: { key, text: 'Jawaban' } })
 *   sock.sendMessage(jid, { newsletterAdminInvite: { newsletterJid, newsletterName } })
 *   sock.sendMessage(jid, { newsletterFollowerInvite: { newsletterJid, newsletterName } })
 */
import { proto } from "../../WAProto/index.js";

const requireObject = (value, name) => {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new TypeError(`${name} must be an object`);
  }
  return value;
};
const requireKey = (value, name = "key") => {
  requireObject(value, name);
  if (!value.id) {
    throw new TypeError(`${name}.id is required`);
  }
  return value;
};

export const makeQuestionMessage = (input) => {
  const data = requireObject(input, "question");
  if (typeof data.text !== "string" || !data.text.length) {
    throw new TypeError("question.text is required");
  }
  return {
    questionMessage: proto.Message.FutureProofMessage.create({
      message: {
        extendedTextMessage: proto.Message.ExtendedTextMessage.create({
          text: data.text,
          contextInfo: { ...(data.contextInfo || {}), isQuestion: true },
        }),
      },
    }),
  };
};

export const makeQuestionResponseMessage = (input) => {
  const data = requireObject(input, "questionResponse");
  requireKey(data.key, "questionResponse.key");
  return {
    questionResponseMessage: proto.Message.QuestionResponseMessage.create({
      key: data.key,
      text: data.text ?? "",
    }),
  };
};

export const makeQuestionReplyMessage = (input) => {
  const data = requireObject(input, "questionReply");
  if (typeof data.text !== "string" || !data.text.length) {
    throw new TypeError("questionReply.text is required");
  }
  if (data.serverQuestionId === undefined || data.serverQuestionId === null) {
    throw new TypeError("questionReply.serverQuestionId is required");
  }
  const quoted = { serverQuestionId: Number(data.serverQuestionId) };
  if (data.quotedQuestion) quoted.quotedQuestion = data.quotedQuestion;
  if (data.quotedResponse) quoted.quotedResponse = data.quotedResponse;
  return {
    questionReplyMessage: proto.Message.FutureProofMessage.create({
      message: {
        extendedTextMessage: proto.Message.ExtendedTextMessage.create({
          text: data.text,
          contextInfo: {
            ...(data.contextInfo || {}),
            questionReplyQuotedMessage: quoted,
          },
        }),
      },
    }),
  };
};

export const makeNewsletterAdminInviteMessage = (input) => {
  const data = requireObject(input, "newsletterAdminInvite");
  if (!data.newsletterJid) {
    throw new TypeError("newsletterAdminInvite.newsletterJid is required");
  }
  return {
    newsletterAdminInviteMessage:
      proto.Message.NewsletterAdminInviteMessage.create({
        newsletterJid: data.newsletterJid,
        newsletterName: data.newsletterName,
        jpegThumbnail: data.jpegThumbnail,
        caption: data.caption,
        inviteExpiration: data.inviteExpiration,
        contextInfo: data.contextInfo,
      }),
  };
};

export const makeNewsletterFollowerInviteMessage = (input) => {
  const data = requireObject(input, "newsletterFollowerInvite");
  if (!data.newsletterJid) {
    throw new TypeError("newsletterFollowerInvite.newsletterJid is required");
  }
  return {
    newsletterFollowerInviteMessageV2:
      proto.Message.NewsletterFollowerInviteMessage.create({
        newsletterJid: data.newsletterJid,
        newsletterName: data.newsletterName,
        jpegThumbnail: data.jpegThumbnail,
        caption: data.caption,
        contextInfo: data.contextInfo,
      }),
  };
};

const channelBuilders = [
  ["question", makeQuestionMessage],
  ["questionReply", makeQuestionReplyMessage],
  ["questionResponse", makeQuestionResponseMessage],
  ["newsletterAdminInvite", makeNewsletterAdminInviteMessage],
  ["newsletterFollowerInvite", makeNewsletterFollowerInviteMessage],
];

// Ubah konten tingkat tinggi menjadi { rawMessage } agar dilewatkan apa adanya
// oleh generateWAMessageContent. Konten lain dikembalikan tanpa perubahan.
export const prepareChannelMessageContent = (content) => {
  if (!content || typeof content !== "object" || Array.isArray(content)) {
    return content;
  }
  for (const [key, builder] of channelBuilders) {
    if (content[key] !== undefined && content[key] !== null) {
      return { rawMessage: builder(content[key]) };
    }
  }
  return content;
};
