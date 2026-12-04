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
| [1.0.4](#104) | WAProto updated to WhatsApp `2.3000.1057193885` |
| [1.0.3](#103) | Fixes ported from `@itsliaaa/baileys` 0.5.x (AI sticker, media host, newsletter upload, ws close detail) |
| [1.0.2](#102) | RoseDB auth, multi-session, security guards, Stealth Guard, helper & caller |
| [1.0.0](#100) | Initial release, WAProto `2.3000.1056643362` |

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

[1.0.3]: https://github.com/kazehayadev01/kurosaki-baileys/releases/tag/v1.0.3
[1.0.2]: https://github.com/kazehayadev01/kurosaki-baileys/releases/tag/v1.0.2
[1.0.0]: https://github.com/kazehayadev01/kurosaki-baileys/releases/tag/v1.0.0
