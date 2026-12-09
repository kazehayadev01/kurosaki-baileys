import test from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";

register("./helpers/newsletter-hooks.mjs", import.meta.url);
globalThis.__nlQueries = [];

const { makeNewsletterSocket } = await import("../lib/Socket/newsletter.js");
const { QueryIds, XWAPaths } = await import("../lib/Types/Newsletter.js");
const { extractNewsletterMessageMeta } = await import("../lib/Utils/decode-wa-message.js");
const { prepareChannelMessageContent } = await import("../lib/Utils/channel-messages.js");

const JID = "120363000000000000@newsletter";
const mexReply = (path, data) => () => ({
  tag: "iq",
  attrs: {},
  content: [
    { tag: "result", attrs: {}, content: Buffer.from(JSON.stringify({ data: { [path]: data } })) },
  ],
});
const sock = makeNewsletterSocket({ logger: undefined });
const lastVars = () => {
  const q = globalThis.__nlQueries.at(-1);
  const child = q.content[0];
  return { queryId: child.attrs.query_id, ...JSON.parse(child.content.toString()) };
};
const reset = () => { globalThis.__nlQueries = []; };

test("method channel lama tetap ada", () => {
  for (const m of ["newsletterCreate","newsletterFollow","newsletterMute","newsletterSubscribers","newsletterFetchMessages","newsletterReactMessage","newsletterChangeOwner","newsletterDemote","newsletterDelete","cekIDSaluran","newsletterMultipleFollow","newsletterFetchAllSubscribe"]) {
    assert.equal(typeof sock[m], "function", m);
  }
});

test("method baru dari elaina tersedia", () => {
  for (const m of ["newsletterCreateAdminInvite","newsletterAcceptAdminInvite","newsletterRevokeAdminInvite","newsletterPendingAdminInvites","newsletterPinMessages","newsletterUnpinMessages","newsletterSendPollVote","newsletterPollVoters","newsletterQuestionResponses","newsletterQuestionResponseState","newsletterDirectoryList","newsletterDirectorySearch","newsletterDirectoryCategories","newsletterRecommended","newsletterSimilar","newsletterFollowers","newsletterInsights","newsletterLabelAiContent","newsletterLabelPaidPartnership","newsletterEnforcements","newsletterReports","newsletterAppealReport","newsletterCanPostStatus","newsletterAdminInfo","newsletterFetchChannelMessages","newsletterFetchMessageUpdates","newsletterUpdateReactions","newsletterUpdateUserSetting"]) {
    assert.equal(typeof sock[m], "function", m);
  }
});

test("pin pesan memakai query id dan server id numerik", async () => {
  reset();
  globalThis.__nlReply = mexReply(XWAPaths.xwa2_newsletter_pin_messages, { ok: true });
  await sock.newsletterPinMessages(JID, [101, "102"]);
  const q = lastVars();
  assert.equal(q.queryId, QueryIds.PIN_MESSAGES);
  assert.equal(q.variables.newsletter_id, JID);
  assert.deepEqual(q.variables.input.message_ids.map(String), ["101", "102"]);
});

test("undangan admin: create/revoke/accept", async () => {
  reset();
  globalThis.__nlReply = mexReply(XWAPaths.xwa2_newsletter_admin_invite_create, { id: JID });
  await sock.newsletterCreateAdminInvite(JID, "6281234567890@s.whatsapp.net");
  assert.equal(lastVars().queryId, QueryIds.CREATE_ADMIN_INVITE);
  assert.equal(lastVars().variables.user_id, "6281234567890@s.whatsapp.net");
  globalThis.__nlReply = mexReply(XWAPaths.xwa2_newsletter_admin_invite_revoke, { id: JID });
  await sock.newsletterRevokeAdminInvite(JID, "6281234567890@s.whatsapp.net");
  assert.equal(lastVars().queryId, QueryIds.REVOKE_ADMIN_INVITE);
  globalThis.__nlReply = mexReply(XWAPaths.xwa2_newsletter_admin_invite_accept, { id: JID });
  await sock.newsletterAcceptAdminInvite(JID);
  assert.equal(lastVars().queryId, QueryIds.ACCEPT_ADMIN_INVITE);
});

test("direktori: list, search, kategori", async () => {
  globalThis.__nlReply = mexReply(XWAPaths.xwa2_newsletters_directory_list, { result: [] });
  await sock.newsletterDirectoryList({ countryCodes: ["ID"], limit: 5 });
  let q = lastVars();
  assert.equal(q.queryId, QueryIds.DIRECTORY_LIST);
  assert.deepEqual(q.variables.input.filters.country_codes, ["ID"]);
  assert.equal(q.variables.input.limit, 5);
  globalThis.__nlReply = mexReply(XWAPaths.xwa2_newsletters_directory_search, { result: [] });
  await sock.newsletterDirectorySearch("berita");
  q = lastVars();
  assert.equal(q.queryId, QueryIds.DIRECTORY_SEARCH);
  assert.equal(q.variables.input.search_text, "berita");
});

test("rekomendasi, mirip, followers, insights", async () => {
  globalThis.__nlReply = mexReply(XWAPaths.xwa2_newsletters_recommended, []);
  await sock.newsletterRecommended({ countryCodes: ["ID"] });
  assert.equal(lastVars().queryId, QueryIds.RECOMMENDED);
  globalThis.__nlReply = mexReply(XWAPaths.xwa2_newsletters_similar, []);
  await sock.newsletterSimilar(JID);
  assert.equal(lastVars().queryId, QueryIds.SIMILAR);
  globalThis.__nlReply = mexReply(XWAPaths.xwa2_newsletter_followers, { followers: { edges: [] } });
  await sock.newsletterFollowers(JID, { count: 10 });
  assert.equal(lastVars().queryId, QueryIds.FOLLOWERS);
  assert.equal(lastVars().variables.input.count, 10);
  globalThis.__nlReply = mexReply(XWAPaths.xwa2_newsletter_admin_insights, {});
  await sock.newsletterInsights(JID);
  assert.deepEqual(lastVars().variables.input.metrics, ["NET_FOLLOWS", "UNFOLLOWS"]);
});

test("label AI dan kemitraan berbayar", async () => {
  globalThis.__nlReply = mexReply(XWAPaths.xwa2_newsletter_label_ai_content, { ok: 1 });
  await sock.newsletterLabelAiContent(JID, 55);
  assert.equal(lastVars().queryId, QueryIds.LABEL_AI_CONTENT);
  assert.equal(lastVars().variables.server_id, "55");
  assert.equal(lastVars().variables.message_type, "MESSAGE");
  globalThis.__nlReply = mexReply(XWAPaths.xwa2_newsletter_label_paid_partnership, { ok: 1 });
  await sock.newsletterLabelPaidPartnership(JID, 55);
  assert.equal(lastVars().queryId, QueryIds.PAID_PARTNERSHIP_LABEL);
});

test("newsletterCanPostStatus membaca capability", async () => {
  globalThis.__nlReply = mexReply(XWAPaths.xwa2_newsletter_admin_capabilities, { capabilities: ["CHANNEL_STATUS_PRODUCER"] });
  const res = await sock.newsletterCanPostStatus(JID);
  assert.equal(res.canPost, true);
  assert.equal(res.canPostMusic, false);
});

test("newsletterUpdateReactions memvalidasi nilai dan tidak ditimpa settings:null", async () => {
  globalThis.__nlReply = mexReply("xwa2_newsletter_update", { id: JID });
  await sock.newsletterUpdateReactions(JID, "basic");
  assert.deepEqual(lastVars().variables.updates.settings, { reaction_codes: { value: "BASIC" } });
  await assert.rejects(() => sock.newsletterUpdateReactions(JID, "salah"), /reaction setting/);
});

test("newsletterMetadata lama tetap kompatibel, opsi baru opsional", async () => {
  globalThis.__nlReply = mexReply(XWAPaths.xwa2_newsletter_metadata, { id: JID });
  await sock.newsletterMetadata("invite", "abc");
  let v = lastVars().variables;
  assert.equal(v.input.type, "INVITE");
  assert.equal("fetch_pinned_messages" in v, false);
  await sock.newsletterMetadata("jid", JID, { fetchPinnedMessages: true });
  v = lastVars().variables;
  assert.equal(v.fetch_pinned_messages, true);
});

test("poll vote channel mengirim hash sha256 opsi", async () => {
  reset();
  globalThis.__nlReply = {};
  const { id } = await sock.newsletterSendPollVote(JID, 77, "Ya");
  const q = globalThis.__nlQueries[0];
  assert.equal(q.attrs.type, "poll");
  assert.equal(q.attrs.server_id, "77");
  assert.equal(q.content[1].tag, "votes");
  assert.equal(q.content[1].content[0].content.length, 32);
  assert.ok(id);
});

test("fetch channel messages gaya baru mendekode node pesan", async () => {
  globalThis.__nlReply = () => ({ tag: "iq", attrs: {}, content: [{ tag: "messages", attrs: { jid: JID }, content: [] }] });
  const res = await sock.newsletterFetchChannelMessages("jid", JID, 5);
  assert.deepEqual(res, []);
  const q = globalThis.__nlQueries.at(-1);
  assert.equal(q.content[0].tag, "messages");
  assert.equal(q.content[0].attrs.count, "5");
});

test("extractNewsletterMessageMeta membaca admin profile, label AI, waktu edit", () => {
  const meta = extractNewsletterMessageMeta({
    tag: "message",
    attrs: {},
    content: [
      {
        tag: "meta",
        attrs: { msg_edit_t: "1700000000", original_msg_t: "1699999999" },
        content: [
          { tag: "admin_profile", attrs: { id: "9" }, content: [{ tag: "name", attrs: {}, content: "Admin A" }] },
          { tag: "ai_content", attrs: {} },
          { tag: "paid_partnership", attrs: {} },
        ],
      },
    ],
  });
  assert.equal(meta.adminProfile.name, "Admin A");
  assert.equal(meta.aiContent, true);
  assert.equal(meta.paidPartnership, true);
  assert.equal(meta.editTimestamp, 1700000000);
  assert.equal(extractNewsletterMessageMeta({ tag: "message", attrs: {}, content: [] }), undefined);
});

test("prepareChannelMessageContent membangun pesan khusus channel", () => {
  const q = prepareChannelMessageContent({ question: { text: "Kapan rilis?" } });
  assert.ok(q.rawMessage.questionMessage);
  const inv = prepareChannelMessageContent({ newsletterAdminInvite: { newsletterJid: JID, newsletterName: "Ch" } });
  assert.ok(inv.rawMessage.newsletterAdminInviteMessage);
  const fol = prepareChannelMessageContent({ newsletterFollowerInvite: { newsletterJid: JID } });
  assert.ok(fol.rawMessage.newsletterFollowerInviteMessageV2);
  assert.throws(() => prepareChannelMessageContent({ question: {} }), /question.text/);
  const plain = { text: "hai" };
  assert.equal(prepareChannelMessageContent(plain), plain);
});
