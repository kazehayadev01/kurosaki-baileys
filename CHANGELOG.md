<div align="center">

# 📜 Changelog

All notable changes to **kurosaki-baileys** are documented here.
Format based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) · versioning follows [SemVer](https://semver.org/).

[![npm](https://img.shields.io/npm/v/kurosaki-baileys?color=CB3837&logo=npm&logoColor=white&style=flat-square)](https://www.npmjs.com/package/kurosaki-baileys)
[![README](https://img.shields.io/badge/docs-README-blue?style=flat-square)](README.md)

</div>

---

## Releases

| Version | Highlights |
| ------- | ---------- |
| [1.0.8](#108) | `sock.calls` (CallManager): engine VoIP `whatsapp-rust` (WASM) dari baileys-main, call link, roster grup, hand raise, reaction, missed-call event, terima audio/video |
| [1.0.7](#107) | `readRichMessage`, bot signature verifier, Meta AI section builders, signature-preserving `AIRich`, footer sections, embedded screens, HTML app helpers and typings, ported from elaina-baileys |
| [1.0.6](#106) | VoIP engine replaced with a new one: playlist, video, screen share, group calls |
| [1.0.5](#105) | Channel/newsletter management, quiz polls, Q&A and invite messages |
| [1.0.4](#104) | WAProto updated to WhatsApp `2.3000.1057193885` |
| [1.0.3](#103) | Fixes ported from `@itsliaaa/baileys` 0.5.x (AI sticker, media host, newsletter upload, ws close detail) |
| [1.0.2](#102) | RoseDB auth, multi-session, security guards, Stealth Guard, helper & caller |
| [1.0.0](#100) | Initial release, WAProto `2.3000.1056643362` |

---

## [1.0.8] - 2026-12-12

Port CallManager dari `baileys-main`. Engine lama `sock.voip` tidak diubah dan tetap berjalan.

### Added
- `lib/CallManager/`: engine VoIP `whatsapp-rust` (WASM, asal `baileys-voip` 0.1.1). Diakses lewat `sock.calls` atau `createCallManager(sock)`.
- Panggilan 1:1 dan grup: `place`, `placeGroupCall` (termasuk `linkFallback`), `createCallLink`, `previewCallLink`, `joinCallLink`.
- Event manager: `incoming`, `missed`, `endedElsewhere`, `groupCallNotice`. Info tambahan: `call.stats()`, `calls.active`, `calls.ringing`, `call.setMuted(bool)`.
- Roster panggilan grup, hand raise, reaction, terima audio/video dan Opus.
- `lib/CallManager/compat.js`: facade socket yang menambah `getStatus`, `serverProps`, dan `issuePrivacyTokens` tanpa mengubah socket asli.
- Atribusi dan lisensi di `lib/CallManager/NOTICE.md`.

### Notes
- Pakai salah satu per socket: `sock.voip` **atau** `sock.calls`. Keduanya mendengarkan stanza `call` dan mengirim ack, jadi dipakai bersamaan bisa bentrok.

---

## [1.0.7] - 2026-12-11

Ported from `elaina-baileys` in several stages (rich reader, signature-preserving `AIRich`, footer/embedded screens, HTML app helpers, typings). Existing kurosaki builders and `AIRich.newLayout` are untouched.

### Added
- `lib/Modded/rich-reader.js`: `readRichMessage` (interactive, AI rich, Bloks and A2UI), `decodeAIRich`, `decodeBloksWidget`, `collectTypenames`, `readEmbeddedTabs`, `readEmbeddedSections`, `BLOKS_A2UI_TYPE`, `BLOKS_A2UI_REPLY_ACTION`.
- `lib/Modded/bot-signature.js` (+ `.d.ts`): `verifyBotSignature`, `constructSignaturePayload`, `isParsableCertificateChain`, `loadBotSignatureRoot` and the Meta WA root certificate. Verification only.
- `lib/Modded/metaai.js`: Meta AI rich response section builders (map, sports, video, planner, bloom card, multiple response, addon action, ...), `readSignedRichResponse`, `verifyRichResponseSignature`, `forwardRichResponse`, `AddonActionType`.
- `AIRich#isSignaturePreserved`. `loadFrom()` remembers the raw unified-response bytes, the `verificationMetadata` and `botResponseId` when the loaded message carries a parseable certificate chain. `build()` re-sends those original bytes and proof only if the sections it would send are identical to the loaded ones; any change falls back to the normal rebuild. The result has `aiVerification: 'preserved' | 'placeholder'`.
- `lib/Modded/extras.js`: `FooterActionType`, `footerActionSection`, `embeddedScreen`, `embeddedTab`, `embeddedTabbedContent`, `EMBEDDED_SCREEN_*` typenames and presentation enum, `AI_RICH_RESPONSE_KEYS`.
- `AIRich#addFooterSection`, `clearFooterSections`, `addEmbeddedScreen`, `setResponseMeta`, `setBotMetadata`. `build()` writes `footer_sections`, `embedded_screens` and the response meta only when set.
- `lib/Utils/html-app.js`: `checkHtmlApp` (lint for the WebView: remote subresources, HTTP calls, storage APIs, unguarded timers, missing height, byte budget), `wireBytes`, `HTML_APP_BYTE_BUDGET`, `HTML_APP_BYTE_LIMIT`, `HTML_APP_MESSAGE_CEILING`.
- `lib/Modded/html-app.js`: `htmlSection`, `sendHtmlApp` (`guard: true | 'warn' | false`, `height` or `autoHeight`, `scrollButtons`), `sendHtmlDocument`, `prepareFileArtifact`, `sendHtmlArtifact`, `fileSection`, `fileLinkSection`, `botMediaMetadata`, `botSourcesMetadata`, `SourceProvider`, `htmlMedia`, `dataUri`, `lockHeight`, `autoHeight`, `scrollControls`, `HTML_APP_BRIDGE`, `HTML_MIME_TYPE`, `AI_RICH_HTML_PRIMITIVE(_CLASS)`.
- `.d.ts` for `lib/Modded/{rich-reader,extras,html-app,metaai}.js` and `lib/Utils/html-app.js`, wired into `lib/index.d.ts` and `lib/Utils/index.d.ts` (`bot-signature.d.ts` is now exported there too).
- Tests in `test/metaai-richreader.test.js`.

### Changed
- `AIRich#loadFrom` also loads `footer_sections` and `embedded_screens`, so a rebuilt message no longer drops them.
- The signature-preservation check compares sections, footer sections, embedded screens and response meta; changing any of them rebuilds the payload.

### Fixed
- `loadFrom()` accepts `unifiedResponse.data` as `Buffer`/`Uint8Array` (decoded proto), not only base64 strings.

### Notes
- `multipleResponseSection` writes its array under `responses` (elaina's layout field); kurosaki's `newLayout` would use `primitives`, so the remap lives inside `metaai.js`.
- `sendHtmlApp` / `sendHtmlArtifact` default to `bypassDownload: false` (elaina's default), unlike `AIRich#send` which defaults to `true`.
- Default behaviour for builders created from scratch is unchanged, including the placeholder `generateVerificationMetadata()`. Preserved proofs are only copied from a received message; nothing is signed or forged here.
- Not ported: `AIRich.normalizeSection` / `SECTION_TYPENAME` statics and the `AI_RICH_NODES` list. `AIRich` / `message_builder.js` has no typings in kurosaki (predates this release).
- Typings were checked against the JS export lists but not compiled with `tsc` here. Run `npm run build` once.

---

## [1.0.6] - 2026-12-09

### Changed
- `lib/VoIP/` now runs a new VoIP engine (`wasm-engine`, `signaling`, `relay-transport`, `worker-bootstrap`, feeders). `lib/Utils/caller/` (`BaileysCaller`) is untouched.
- `lib/assets/wasm/` refreshed (same WhatsApp Web build, checksums in its README).
- Public API stays backward compatible: `new VoipClient({ sock })`, `connectWithSocket`, `connect`, `call(target | { to })`, `audio` / `loop`, `endCall`, `mute`, `getSocket`, `getActiveCall`, `isInitialized`, `autoRejectIncoming`, LID targets, auto-cleanup on `connection.update` close.

### Added
- Playlist audio (`playlist`, `enqueue`, `play`, `skip`, `queued`, `nowPlaying`), video calls and screen share, group calls (`callGroup`, `joinGroupCall`), `acceptCall`, `resetCallState`, `attach`, `makeVoipClient`, `VideoFeeder`, `AudioFeeder` exports.
- `SignalingBridge.destroy()` and an idempotent `init()` so reconnects no longer stack `keys.set` wrappers or listeners; `resolvePn()` for LID targets.
- `test/voip.test.js` (new).

---

## [1.0.5]

Channel/newsletter features added. Existing kurosaki methods and their signatures are unchanged.

### ✨ Added
- **Admins and invites**: `newsletterCreateAdminInvite`, `newsletterRevokeAdminInvite`, `newsletterAcceptAdminInvite`, `newsletterPendingAdminInvites`, `newsletterAdminInfo`, `newsletterAdminCapabilities`, `newsletterCanPostStatus`.
- **Pin, polls, Q&A**: `newsletterPinMessages`, `newsletterUnpinMessages`, `newsletterSendPollVote`, `newsletterPollVoters`, `newsletterReactionSenders`, `newsletterQuestionResponses`, `newsletterQuestionResponseState`. Quiz polls (`poll.pollType = 1` with `correctAnswer`, channel only).
- **Directory**: `newsletterDirectoryList`, `newsletterDirectorySearch`, `newsletterDirectoryCategories`, `newsletterRecommended`, `newsletterSimilar`.
- **Stats**: `newsletterFollowers`, `newsletterSubscribed`, `newsletterInsights`, `newsletterMyAddOns`, `newsletterStatusMyAddOns`, `newsletterFetchMessageUpdates`, `newsletterFetchChannelMessages`.
- **AI label and moderation**: `newsletterLabelAiContent`, `newsletterLabelPaidPartnership`, `newsletterEnforcements`, `newsletterReports`, `newsletterAppealReport`.
- **Settings**: `newsletterUpdateReactions`, `newsletterUpdateUserSetting`, and `executeWMexQuery` exposed on the socket.
- **Message builders** (`Utils/channel-messages`): `sendMessage` accepts `question`, `questionReply`, `questionResponse`, `newsletterAdminInvite`, `newsletterFollowerInvite`.
- **Incoming channel messages** carry `newsletterMeta` (admin profile, AI label, paid partnership, edit time) and `key.isNewsletterSender`.
- New `QueryIds` / `XWAPaths` entries and typings for all of the above (`NewsletterChannelExtras`).

### 🔄 Changed
- `newsletterMetadata(type, key, options?)` accepts optional `fetchPinnedMessages`, `fetchStatusMetadata`, `fetchWamoSub`, `viewRole`; old calls behave the same.
- `newsletterUpdate` no longer forces `settings: null` over a caller-provided `settings`.
- Messages sent to a channel now include `additionalNodes` (poll/quiz `meta`, `questiontype`); before, these were dropped for `@newsletter`.

### 🧪 Tests
- `test/newsletter-channel.test.js` (mocked socket, no network).

### ⏭️ Left as is
- Existing query ids/paths (`FOLLOW`, `UNFOLLOW`, `CREATE`, `METADATA`, ...) were not replaced with newer values; only ids kurosaki did not have were added.

---

## [1.0.4]

### 🔄 Changed
- **WAProto** regenerated from WhatsApp `2.3000.1057193885` (`required` fields converted to `optional` for proto3).

---

## [1.0.3]

Selected fixes ported from [`@itsliaaa/baileys`](https://github.com/itsliaaa/baileys) 0.5.x (MIT, © Lia Wynn). Only changes that fit kurosaki's own code were ported; the Rust/WASM signal transport, the dependency refactor and the WAProto build were left out (kurosaki's WAProto `1056643362` is newer).

### 🩹 Fixed
- **AI sticker**: `stickerMessage` with `isAiSticker` now sends the `genai_sticker` media type.
- **Media download**: a `url` on the placeholder host `a.whatsapp.net` is ignored and the valid `directPath` is used instead. `getUrlFromDirectPath(directPath, host)` accepts an optional host.
- **Newsletter media upload**: adds `server_thumb_gen=1`, and `server_transcode=1` for `video`, `gif` and `ptv`.
- **Connection errors**: "Connection Terminated" now includes the WebSocket close code and reason, e.g. `(ws close 1006)`.

### ⏭️ Not ported
- `Transport/` and `Addon/` (Rust/WASM signal, `@itsliaaa/starforge`): kurosaki keeps `libsignal`.
- `use-sqlite-auth-state`, `companion-reg-client-utils`, `rich-message-utils`: kurosaki already has equivalents.

---

## [1.0.2]

Merged features from `@blckrose/baileys` 2.0.11 without overwriting existing kurosaki code.

### ✨ Added
- **RoseDB auth state**: `useRoseDBAuthState` stores credentials encrypted in RoseDB, with encrypted backup/restore, key rotation, pruning, compaction and integrity checks.
- **Multi-session**: `createRoseDBStore` and `createMultiSessionManager` run several sessions from one store.
- **Security guards**: `ConnectionSecurityGuard`, `MessageSecurityGuard`, `ResourceQuotaGuard`, plus `redactCredentials`, `formatSafeError`, `validatePairingCode`, `isValidJidFormat`, `withPanicRecovery` and `runSecurityDiagnostics`.
- **Stealth Guard**: `attachStealthGuard`, `createSocketStealth`, `stealthInspect`, `setStealthMode` and related helpers.
- **Helper**: `makeHelper`, `A2UI`, `sendA2UIWidget`, `StickerPack` (`Utils/helper`).
- **Caller**: `BaileysCaller` and `createSocketCaller` (`Utils/caller`).
- **USync**: `USyncUsernameProtocol`.
- `rosedb` added to `dependencies`.

### 🔧 Changed
- `Utils/caller` reuses the WASM files in `lib/assets/wasm`, so the 9.8 MB binary is not duplicated. Default resource paths in `wasm-engine.js` and `worker-bootstrap.js` were adjusted for this.
- README restyled: new header, "What's New" table, rebuilt table of contents and a dedicated RoseDB / Security section.

### ⏭️ Not ported
- blckrose `mbuilder` (4.7): kurosaki already ships `Modded/message_builder` (4.8-alpha).
- blckrose `VoipClient` / `ActiveCall` / `CallState`: kurosaki keeps its own from `VoIP/`.
- Core `Socket/`, `Types/` and `Utils/` files: the kurosaki versions are more complete.

### ⚠️ Notes
- `makeHelper(sock)` replaces several socket methods (`sendMessage`, `sendButtons`, `sendList`, `sendAlbum`, `sendAIRich`, `sendStatusMentions`, ...). Only call it if you want that behaviour.

---

## [1.0.0]

First release.

### ✨ Added
- WAProto updated to WhatsApp Web `2.3000.1056643362` (source: wppconnect-team/wa-proto). `WAProto.proto`, `index.js` and `index.d.ts` were regenerated.

### 🔧 Changed
- The proto package uses the `proto` namespace and `required` fields became `optional`.
- Default fallback WhatsApp Web version aligned to build `1056643362`.
- `fetchLatestBaileysVersion` uses the bundled version when the upstream repo version is older. Stale versions caused 405 errors and failed pairing codes.

### 🩹 Kept
- `LIDMigrationMapping` and `LIDMigrationMappingSyncPayload` are preserved (used by `process-message`) even though they no longer exist in the latest proto.

[1.0.6]: https://github.com/kazehayadev01/kurosaki-baileys/releases/tag/v1.0.6
[1.0.5]: https://github.com/kazehayadev01/kurosaki-baileys/releases/tag/v1.0.5
[1.0.4]: https://github.com/kazehayadev01/kurosaki-baileys/releases/tag/v1.0.4
[1.0.3]: https://github.com/kazehayadev01/kurosaki-baileys/releases/tag/v1.0.3
[1.0.2]: https://github.com/kazehayadev01/kurosaki-baileys/releases/tag/v1.0.2
[1.0.0]: https://github.com/kazehayadev01/kurosaki-baileys/releases/tag/v1.0.0
