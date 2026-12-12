<div align="center">

<img src="https://u.pone.rs/urucmonq.jpg" alt="kurosaki-baileys banner" width="100%" />

# ⚡ kurosaki-baileys

**Modded Baileys v7 — interactive messages, AI rich responses, albums, VoIP & more**

[![npm version](https://img.shields.io/npm/v/kurosaki-baileys?color=CB3837&logo=npm&logoColor=white&style=for-the-badge)](https://www.npmjs.com/package/kurosaki-baileys)
[![npm downloads](https://img.shields.io/npm/dm/kurosaki-baileys?color=CB3837&logo=npm&logoColor=white&style=for-the-badge)](https://www.npmjs.com/package/kurosaki-baileys)
[![License](https://img.shields.io/badge/license-MIT-blue?style=for-the-badge)](LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D20.0.0-339933?logo=node.js&logoColor=white&style=for-the-badge)](https://nodejs.org)
[![ESM](https://img.shields.io/badge/ESM-only-F7DF1E?logo=javascript&logoColor=black&style=for-the-badge)](#-requirements)

[**Features**](#-features) ·
[**Install**](#-installation) ·
[**Quick Start**](#️-quick-start) ·
[**API**](#-socket-api-reference) ·
[**Changelog**](CHANGELOG.md) ·
[**Credits**](#-credits)

</div>

---

A modded build of [WhiskeySockets/Baileys](https://github.com/WhiskeySockets/Baileys) with native support for interactive messages, album messages, unified rich responses, newsletter helpers, status mentions, VoIP, encrypted auth storage and extra business/community utilities.

This is a **distribution/build repo**: it ships the compiled runtime in `lib/` and protobuf artifacts in `WAProto/`, and is meant to be used from npm or vendored inside the **Cloud-MD** ecosystem.

---

## 🆕 What's New

| Version | Highlights |
| ------- | ---------- |
| **1.0.8** | `sock.calls` (CallManager): VoIP engine `whatsapp-rust` (WASM) dari baileys-main, berdampingan dengan `sock.voip`. Call link, roster panggilan grup, hand raise, reaction, event missed call, terima audio/video, Opus → [details](#voip-callmanager-sockcalls-port-dari-baileys-main) |
| **1.0.7** | `readRichMessage`, bot signature verifier and Meta AI section builders ported from elaina-baileys; footer sections, embedded screens and HTML app helpers included |
| **1.0.6** | New VoIP engine: playlist audio, video calls, screen share, group calls (`callGroup`, `joinGroupCall`), `acceptCall`; API stays backward compatible |
| **1.0.5** | Channel/newsletter management, quiz polls, Q&A and invite messages |
| **1.0.4** | WAProto updated to WhatsApp `2.3000.1057193885` |
| **1.0.3** | Fixes: AI sticker, media host, newsletter upload, ws close detail |
| **1.0.2** | RoseDB encrypted auth, multi-session manager, security guards, Stealth Guard, `makeHelper`, `BaileysCaller`, `USyncUsernameProtocol` → [details](#-rosedb-multi-session--security) |
| **1.0.0** | Initial release. WAProto from WhatsApp Web `2.3000.1056643362`; bundled WA version is preferred over a stale upstream one (fixes 405 / pairing failures) |

Full history in [CHANGELOG.md](CHANGELOG.md).

---

## 📑 Table of Contents

- [✨ Features](#-features)
- [✅ Requirements](#-requirements)
- [📁 What’s Inside This Repo](#-whats-inside-this-repo)
- [📦 Installation](#-installation)
  - [From NPM](#from-npm)
  - [Using Alias (Recommended for Cloud-MD Bots)](#using-alias-recommended-for-cloud-md-bots)
- [🛠️ Quick Start](#️-quick-start)
  - [1. Project Setup](#1-project-setup)
  - [2. Install Dependencies](#2-install-dependencies)
  - [3. Create `index.js`](#3-create-indexjs)
  - [4. Run](#4-run)
  - [5. Pairing Code Example](#5-pairing-code-example)
  - [6. Sending a Targeted ("Whisper") Group Message](#6-sending-a-targeted-whisper-group-message)
  - [6.1 Per-Recipient Content Overrides](#61-per-recipient-content-overrides)
  - [7. Filtering Recipient Devices](#7-filtering-recipient-devices)
  - [8. Private Relay (Device Targeting)](#8-private-relay-device-targeting)
  - [9. MCP Server (opt-in)](#9-mcp-server-opt-in)
- [🔐 RoseDB, Multi-Session \& Security](#-rosedb-multi-session--security)
  - [RoseDB Auth State](#rosedb-auth-state)
  - [Multi-Session Manager](#multi-session-manager)
  - [Security Guards](#security-guards)
  - [Stealth Guard](#stealth-guard)
  - [Helper \& Caller](#helper--caller)
- [🏗️ Architecture](#️-architecture)
  - [Socket Layer Chain](#socket-layer-chain)
  - [Key Modules](#key-modules)
  - [Build Repo Layout](#build-repo-layout)
  - [Connection Flow](#connection-flow)
- [📡 Socket API Reference](#-socket-api-reference)
  - [Connection \& Authentication](#connection--authentication)
  - [VoIP (Voice Calls)](#voip-voice-calls)
  - [Menjaga Session Tetap Ringan](#menjaga-session-tetap-ringan)
  - [Message Sending](#message-sending)
  - [Interactive Messages](#interactive-messages)
  - [Album Messages](#album-messages)
  - [AI Rich Response Messages](#ai-rich-response-messages)
  - [Code Block V2 (Unified Response)](#code-block-v2-unified-response)
  - [Link Message (Inline Embeds)](#link-message-inline-embeds)
  - [Other Message Types](#other-message-types)
  - [Step Planner (sendMetaStep)](#step-planner-sendmetastep)
  - [Channel Status (sendNewsletterStatus)](#channel-status-sendnewsletterstatus)
  - [More Message Types](#more-message-types)
  - [Newsletter Methods](#newsletter-methods)
  - [Group Methods](#group-methods)
  - [Community Methods](#community-methods)
  - [Business Methods](#business-methods)
  - [Chat \& Profile Methods](#chat--profile-methods)
  - [Privacy Settings](#privacy-settings)
- [📡 Event Reference](#-event-reference)
- [🔧 Utility Exports](#-utility-exports)
- [🏗️ Building This Package](#️-building-this-package)
  - [Running Tests](#running-tests)
- [🔀 Differences from Official Baileys](#-differences-from-official-baileys)
- [🤝 Contributing](#-contributing)
- [🙏 Credits](#-credits)
- [📄 License](#-license)

---

## ✨ Features

| Feature                     | Description                                                                            | Status |
| --------------------------- | -------------------------------------------------------------------------------------- | ------ |
| **VoIP Voice Calls**        | Native VoIP engine (WASM/WebRTC) via `VoipClient`, single shared socket                | ✅     |
| **Interactive Messages**    | Native flow buttons, list/select menus, button wrappers, carousel support via `Dugong` | ✅     |
| **Album Messages**          | Multi-image/video album relay with count metadata and grouped delivery                 | ✅     |
| **Rich Response Helpers**   | `sendTable`, `sendList`, `sendCodeBlock`, `sendRichMessage`, `sendUnifiedResponse`     | ✅     |
| **Unified Response V2**     | `sendTableV2`, `sendCodeBlockV2`, `sendLinkV2` with Meta-AI-style unified sections     | ✅     |
| **Link Messages**           | Rich inline links with citations, proofs, and forwarded bot context                    | ✅     |
| **Latex Rendering Hooks**   | `sendLatex`, `sendLatexImage`, `sendLatexInlineImage` helper APIs                      | ✅     |
| **Payment Messages**        | Request payment messages with note/sticker support                                     | ✅     |
| **Product / Catalog**       | Business product messages, catalog fetch/create/update/delete, cover photo helpers     | ✅     |
| **Event / Poll Result**     | Event message builders and poll result snapshots                                       | ✅     |
| **Newsletter Extras**       | URL resolve, metadata fetch, create/update, bulk follow, admin utilities, live updates | ✅     |
| **Communities & Groups**    | Community CRUD, linked groups, invite workflows, join approval, labels                 | ✅     |
| **Status Mention**          | `sendStatusMention()` / `sendStatusMentions()` helper to mention users/groups in status flows | ✅     |
| **Audio Sticker**           | `sendStickerAudio()` experimental sticker with audio (needs `ffmpeg`)                  | ✅     |
| **LID & Session Handling**  | LID↔PN mapping, session migration, retry/session recreation helpers                    | ✅     |
| **Private Relay**           | `sendPrivateRelay()` sends a raw message to selected devices only                      | ✅     |
| **Image Poll / Location Buttons** | `photoPoll` and `buttonLocation` content in `sendMessage()`                      | ✅     |
| **In-Memory Store**         | `makeInMemoryStore()` for chats, contacts, messages, labels                             | ✅     |
| **RoseDB Auth State**       | Encrypted auth storage with backup, key rotation, pruning and integrity checks         | ✅     |
| **Multi-Session Manager**   | `createMultiSessionManager()` runs many sessions from one RoseDB store                 | ✅     |
| **Security Guards**         | Reconnect/pairing limits, message validation, memory quota, panic recovery             | ✅     |
| **Stealth Guard**           | Per-chat detection of undecryptable-message bursts                                     | ✅     |
| **Caller / Helper**         | `createSocketCaller()` voice calls and `makeHelper()` extra send helpers               | ✅     |
| **Build Output Ready**      | Published runtime in `lib/` and protobuf artifacts in `WAProto/`                       | ✅     |
| **TypeScript Declarations** | Included `.d.ts` files for exported APIs and socket methods                            | ✅     |

---

## ✅ Requirements

- **Node.js** `>= 20.0.0`
- **ESM project** (`"type": "module"` in your `package.json`)
- A persistent auth store implementation for production use
- Optional helpers depending on your use case:
  - `pino` for logging
  - `rosedb` for `useRoseDBAuthState` / multi-session (included in `dependencies`)
  - `qrcode-terminal` if you want to render QR codes in the terminal yourself
  - `sharp`, `jimp`, `audio-decode`, `link-preview-js` for optional media/rich utilities

> [!IMPORTANT]
> `kurosaki-baileys` is **ESM-only**. CommonJS projects will need migration or dynamic import wrappers.

---

## 📁 What’s Inside This Repo

This package is not the TypeScript source workspace. It contains the compiled distributable files you actually publish/use.

| Path                | Purpose                                                |
| ------------------- | ------------------------------------------------------ |
| `lib/`              | Main compiled runtime, types, socket layers, utilities |
| `lib/assets/wasm/`  | WASM + loader files shared by `VoIP/` and `Utils/caller/` |
| `WAProto/`          | Generated protobuf runtime and typings                 |
| `test/`             | Node built-in test runner smoke tests                  |
| `package.json`      | Package metadata, dependencies, build script           |
| `CHANGELOG.md`      | Release history                                        |

If you are documenting or integrating this project, treat `lib/index.js` and `lib/index.d.ts` as the primary public surface.

---

## 📦 Installation

### From NPM

```bash
npm install kurosaki-baileys
```

Recommended companion packages for examples in this README:

```bash
npm install pino qrcode-terminal
```

### Using Alias (Recommended for Cloud-MD Bots)

Add to `package.json`:

```json
{
  "dependencies": {
    "cloud": "npm:kurosaki-baileys@latest"
  }
}
```

Then run:

```bash
npm install
```

> [!TIP]
> Using the alias `cloud` allows you to `import cloud from 'cloud'` without changing existing code.

> [!NOTE]
> Peer dependencies such as `sharp`, `jimp`, `audio-decode`, and `link-preview-js` are optional. Install only what your bot features need.

---

## 🛠️ Quick Start

### 1. Project Setup

```bash
mkdir my-bot && cd my-bot
npm init -y
```

Ensure `package.json` has `"type": "module"`:

```json
{
  "name": "my-bot",
  "type": "module",
  "dependencies": {
    "cloud": "npm:kurosaki-baileys@latest"
  }
}
```

> [!IMPORTANT]
> **Required**: `"type": "module"` — kurosaki-baileys is ESM-only. Without this, imports will fail.

### 2. Install Dependencies

```bash
npm install kurosaki-baileys pino qrcode-terminal
```

### 3. Create `index.js`

```js
import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason,
  Browsers,
} from "kurosaki-baileys";
import pino from "pino";
import qrcode from "qrcode-terminal";

const logger = pino({ level: "silent" });

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState("./session");

  const sock = makeWASocket({
    auth: state,
    logger,
    browser: Browsers.ubuntu("Chrome"),
    syncFullHistory: false,
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", ({ connection, lastDisconnect, qr }) => {
    if (qr) {
      qrcode.generate(qr, { small: true });
    }

    if (connection === "close") {
      const shouldReconnect =
        lastDisconnect?.error?.output?.statusCode !==
        DisconnectReason.loggedOut;
      if (shouldReconnect) startBot();
    }
    if (connection === "open") console.log("Connected!");
  });

  sock.ev.on("messages.upsert", async ({ messages }) => {
    const msg = messages[0];
    if (!msg?.message || msg.key.fromMe) return;

    const text =
      msg.message.conversation || msg.message.extendedTextMessage?.text || "";

    if (text === ".ping") {
      await sock.sendMessage(msg.key.remoteJid, { text: "Pong!" });
    }
  });
}

startBot();
```

### 4. Run

```bash
node index.js
```

Scan the QR code, wait until the socket reaches `connection: "open"`, then send `.ping` to test.

### 5. Pairing Code Example

If you prefer pairing code over QR:

```js
import { fetchLatestWaWebVersion } from "kurosaki-baileys";

// WhatsApp rotates its web build number frequently. Fetching it live avoids
// "Couldn't link device — An error occurred" caused by a stale bundled default.
const { version } = await fetchLatestWaWebVersion({});

const sock = makeWASocket({
  auth: state,
  logger,
  version,
  browser: Browsers.windows("Chrome"),
});

sock.ev.on("connection.update", async ({ connection }) => {
  if (connection === "connecting") {
    const code = await sock.requestPairingCode("6281234567890");
    console.log("Pairing code:", code);
  }
});
```

You can also provide your own custom pairing code:

```js
const code = await sock.requestPairingCode("6281234567890", "A1B2C3D4");
console.log("Custom pairing code:", code);
```

Custom pairing codes must be exactly `8` characters.

> [!WARNING]
> `printQRInTerminal` still exists in the type surface for compatibility, but it is **deprecated** in the current build. Prefer handling the `qr` value from `connection.update` yourself.

### 6. Sending a Targeted ("Whisper") Group Message

send a group message that's only encrypted/delivered to a subset of members, instead of the whole group.

```js
await sock.sendMessage(groupJid, { text: "Hey, just you two" }, {
  specificRecipient: ["628123456789@s.whatsapp.net", "628987654321@s.whatsapp.net"],
});
```

- Has no effect on 1:1 chats — the destination jid is already the sole recipient.
- If the target is `status@broadcast`, it's treated as an extra viewer list and the stanza gets an `audience: "only"` attribute.

### 6.1 Per-Recipient Content Overrides

`sendMessage()` also accepts `recipientOverrides`: an array of `{ jid, message }` pairs for sending different content to specific people, alongside a normal (group or 1:1) send. Note `message` here is a raw `WAMessageContent` object (e.g. `{ conversation: "..." }`), not the friendly `sendMessage()` shorthand (e.g. `{ text: "..." }`) — it's passed straight through to `relayMessage()`.

```js
await sock.sendMessage(groupJid, { text: "Hi everyone!" }, {
  recipientOverrides: [
    {
      jid: userJid,
      message: { conversation: "🔒 This text only shown on specific user" },
    },
  ],
});
```

- The main `content` still goes out to `jid` exactly as normal — this option never changes that send.
- Each `jid` in `recipientOverrides` instead receives its own separate, personal message built from its own `message`.
- WhatsApp group messages are encrypted once for the whole group (sender-key), so there's no protocol-level way to give individual members different content *inside* one group broadcast — that's why overrides are delivered as separate personal messages rather than folded into the group send.

> [!CAUTION]
> **Experimental Features:** `recipientOverrides` and `specificRecipient` are still experimental and strongly discouraged for continuous or frequent use. These features may cause session instability or potentially break/corrupt the Baileys session, especially when used excessively.
>
> Please use these features only when necessary and at your own risk. If these features are found to cause widespread or significant issues, they may be removed or withdrawn in a future release.

> [!NOTE]
> Currently only available on `sendMessage()`. The other helpers in [📨 Sending Messages](#sending-messages) (`sendTable`, `sendList`, `sendCodeBlock`, `sendLink`, `sendRichMessage`, etc.) don't accept `recipientOverrides` yet.

---

### 7. Filtering Recipient Devices

decide per device whether it should receive the message.

```js
await sock.sendMessage(jid, { text: "Hello" }, {
  // return false to skip that device
  recipientFilter: (deviceJid, { user, isMe }) => !isMe,
});
```

- `deviceJid` is the individual device JID; `isMe` is `true` for your own other devices.
- Works for 1:1, group and status sends. If omitted, nothing changes.

---

### 8. Private Relay (Device Targeting)

send a raw `proto.IMessage` to only some devices. Returns the message id.

```js
// every device except device 2 of 628xxx
await sock.sendPrivateRelay("628xxx@s.whatsapp.net", { conversation: "Hello" }, {
  mode: "exclude",        // "exclude" (default) | "include"
  target: ["628xxx:2"],   // number, PN JID, LID JID, optional ":device"
});

// only the recipient's main phone
await sock.sendPrivateRelay(jid, message, { mode: "include", target: ["628xxx"], deviceMode: "primary" });

// group: the target member does not receive this message
await sock.sendPrivateRelay("1203...@g.us", message, { target: ["628yyy"] });
```

| Option            | Default     | Description                                                     |
| ----------------- | ----------- | --------------------------------------------------------------- |
| `mode`            | `"exclude"` | `include` = only targets, `exclude` = everyone except targets   |
| `target`          | `[]`        | Numbers / JIDs. PN ↔ LID aliases are matched too                |
| `deviceMode`      | `"all"`     | `all`, `primary` (device 0), `secondary` (companion devices)     |
| `targetMe`        | —           | `true` / `false` forces your own devices in or out              |
| `hideDecryptFail` | `true`      | Adds `decrypt-fail="hide"`                                      |
| `ai`              | `false`     | Adds `<bot biz_bot="1"/>`                                       |
| `statusJidList`   | —           | Required for `status@broadcast`                                 |

- Polls and events get their `<meta>` node automatically; buttons, lists, products, orders and `payment_key_info` get a `<biz>` node.
- In groups a fresh sender key is used, then that group's `sender-key-memory` is cleared, so the next normal group message re-sends the sender key to every member.

---

### 9. MCP Server (opt-in)

Expose the socket to MCP clients. Read-only by default, never touches auth state.

```js
import makeWASocket, { makeMcpServer } from 'kurosaki-baileys'

const sock = makeWASocket({ /* ... */ })
const mcp = makeMcpServer(sock, {
  bufferMessages: 50,            // 0 (default) = do not keep incoming messages
  allowSend: false,              // true enables whatsapp_send_text
  // allowedJids: ['628123456789'], maxSendsPerMinute: 10
})
await mcp.serveHttp({ token: process.env.MCP_TOKEN, port: 3333 }) // 127.0.0.1, POST /mcp, Bearer token
```

Tools: `whatsapp_status`, `whatsapp_check_numbers`, `whatsapp_list_groups`, `whatsapp_group_info`, `whatsapp_profile_picture`, `whatsapp_recent_messages`, `whatsapp_send_text` (needs `allowSend: true`). `serveStdio()` is for a separate process only.

## 🔐 RoseDB, Multi-Session & Security

New in **v1.0.2** (ported from `@blckrose/baileys`). Everything below is exported from the package root.

| Module | Exports | Purpose |
| ------ | ------- | ------- |
| **RoseDB auth** | `useRoseDBAuthState` | Encrypted auth state stored in [RoseDB](https://www.npmjs.com/package/rosedb), with backup, key rotation, pruning and integrity checks |
| **Multi-session** | `createRoseDBStore`, `createMultiSessionManager` | Run many WhatsApp sessions from one store, with auto-reconnect |
| **Security guards** | `ConnectionSecurityGuard`, `MessageSecurityGuard`, `ResourceQuotaGuard` | Reconnect/pairing throttling, message validation, memory quotas |
| **Safety helpers** | `redactCredentials`, `formatSafeError`, `withPanicRecovery`, `runSecurityDiagnostics` | Log-safe errors and crash recovery |
| **Stealth Guard** | `attachStealthGuard`, `createSocketStealth`, `stealthInspect`, `setStealthMode` | Detects bursts of undecryptable messages per chat |
| **Helper** | `makeHelper`, `A2UI`, `sendA2UIWidget`, `StickerPack` | Extra send helpers attached to a socket |
| **Caller** | `BaileysCaller`, `createSocketCaller` | Voice calls on an existing socket (shares the WASM assets with `VoIP/`) |

> [!NOTE]
> RoseDB features need the `rosedb` package. It is already listed in `dependencies`.

### RoseDB Auth State

```js
import makeWASocket, { useRoseDBAuthState } from 'kurosaki-baileys'

const { state, saveCreds, security, stats } = await useRoseDBAuthState({
  sessionId: 'main',
  dbPath: './auth/main.rose',
  encryptionKey: process.env.AUTH_KEY // string or Buffer
})

const sock = makeWASocket({ auth: state })
sock.ev.on('creds.update', saveCreds)

console.log(await stats())               // { totalKeys, preKeys, sessions, ... }
await security.createEncryptedBackup('./auth/main.backup')
await security.verifyIntegrity()
```

| Option | Description |
| ------ | ----------- |
| `sessionId` | **Required.** Unique name for this session |
| `encryptionKey` | **Required.** Key used to encrypt stored credentials |
| `dbPath` / `db` | Database file path, or an existing RoseDB instance |
| `backupIntervalMs`, `backupDir` | Automatic encrypted backups |
| `autoPrune`, `maxPreKeys` | Keep the pre-key count under control |
| `autoCompact`, `compactThresholdBytes` | Compact the database when it grows |
| `lockFilePath` | Prevents two processes from opening the same session |

The returned `security` object has `createEncryptedBackup`, `restoreEncryptedBackup`, `rotateEncryptionKey`, `verifyIntegrity`, `verifyFingerprint`, `prune`, `compact`, `checkpoint`, `stats`, `clearSession`, `close` and `getLockStatus`.

### Multi-Session Manager

```js
import { createRoseDBStore, createMultiSessionManager } from 'kurosaki-baileys'

const store = await createRoseDBStore({
  dbPath: './auth/all.rose',
  defaultEncryptionKey: process.env.AUTH_KEY
})

const manager = createMultiSessionManager({ store, maxSessions: 5, autoReconnect: true })

const client = await manager.spawn('bot-1', {
  onConnectionUpdate: (update, c) => console.log(c.sessionId, update.connection)
})

manager.list()                 // ['bot-1']
await manager.logout('bot-1')  // log out and wipe credentials
await manager.destroyAll()     // disconnect everything
```

### Security Guards

```js
import {
  ConnectionSecurityGuard, MessageSecurityGuard, ResourceQuotaGuard,
  formatSafeError, withPanicRecovery
} from 'kurosaki-baileys'

const conn = new ConnectionSecurityGuard()
const { allowed, delayMs } = conn.nextReconnectDelay()   // exponential backoff with limits
conn.canRequestPairing('628123456789')                    // pairing rate limit

const msgs = new MessageSecurityGuard({ maxMessageBytes: 5_000_000 })
msgs.guardEvent('messages.upsert', { eventId: msg.key.id, message: msg })

new ResourceQuotaGuard({ maxRssBytes: 1.5e9 }).checkQuota()

await withPanicRecovery(() => riskyTask(), (err) => console.error(formatSafeError(err)))
```

### Stealth Guard

```js
import { attachStealthGuard, createSocketStealth, MODE_ON } from 'kurosaki-baileys'

attachStealthGuard(sock)                 // start watching this socket

const stealth = createSocketStealth(sock)
stealth.setMode('1203630xxxx@g.us', MODE_ON)
```

### Helper & Caller

```js
import { makeHelper, createSocketCaller } from 'kurosaki-baileys'

makeHelper(sock)                         // attaches extra send helpers to `sock`

const caller = createSocketCaller(sock)
await caller.init()
const call = await caller.call('628123456789')
await call.waitForEnd()
```

> [!WARNING]
> `makeHelper(sock)` replaces several socket methods with its own versions (`sendMessage`, `sendButtons`, `sendList`, `sendAlbum`, `sendAIRich`, `sendStatusMentions`, ...). kurosaki already ships native versions of these, so only call `makeHelper` if you want the blckrose behaviour.

---

## 🏗️ Architecture

### Socket Layer Chain

Each socket layer extends the previous via composition, adding functionality from bottom to top:

```
makeSocket          → WebSocket + Noise protocol + pre-key management
  makeChatsSocket   → App state sync + chat modifications + profile
    makeGroupsSocket → Group CRUD + participant management
      makeMessagesSendSocket → Message sending + rich messages + relay
        makeMessagesRecvSocket → Message receiving + decryption + notifications
          makeBusinessSocket   → Product catalog + business profile
            makeCommunitiesSocket → Community CRUD + sub-groups
              makeNewsletterSocket → Newsletter follow/unfollow/metadata
                makeWASocket      ← TOP LEVEL EXPORT
```

### Key Modules

| Module       | Path            | Description                                                      |
| ------------ | --------------- | ---------------------------------------------------------------- |
| **Socket**   | `lib/Socket/`   | Connection, messaging, groups, newsletter, business, communities |
| **Signal**   | `lib/Signal/`   | Signal protocol: 1:1 encryption, group SenderKey, LID mapping    |
| **WABinary** | `lib/WABinary/` | Binary node encoding/decoding, JID utilities                     |
| **Utils**    | `lib/Utils/`    | Crypto, auth state, noise handler, rich messages, media          |
| **WAProto**  | `WAProto/`      | Compiled protobuf encode/decode                                  |
| **WAUSync**  | `lib/WAUSync/`  | User sync protocol (contact, device, LID)                        |
| **WAM**      | `lib/WAM/`      | WhatsApp analytics binary encoding                               |
| **Types**    | `lib/Types/`    | Full TypeScript type definitions                                 |

### Build Repo Layout

This repository does **not** currently expose a `src/` directory in the checked-in package tree.

That means:

- Documentation should reference **`lib/` as the public implementation**
- API discovery is best done through:
  - `lib/index.js`
  - `lib/index.d.ts`
  - `lib/Socket/*.d.ts`
  - `lib/Utils/*.d.ts`
- Consumers should treat this repo as a **ready-to-install runtime artifact**, not the authoring source tree

### Connection Flow

1. WebSocket connect → Noise XX handshake (Curve25519 + AES-256-GCM)
2. QR code or Pairing Code authentication
3. `CB:success` → upload pre-keys → send passive IQ → emit `connection: 'open'`
4. Store own LID↔PN mapping, migrate own session
5. Buffer events → process offline notifications → flush → `receivedPendingNotifications: true`

---

## 📡 Socket API Reference

### Connection & Authentication

```js
const sock = makeWASocket({
  auth: state, // AuthenticationState from useMultiFileAuthState
  logger, // pino logger instance
  browser: Browsers.ubuntu("Chrome"), // Browser identity
  version: [2, 3000, 1035194821], // WA version
  connectTimeoutMs: 20_000, // Connection timeout
  defaultQueryTimeoutMs: 60_000, // Query timeout
  retryRequestDelayMs: 250, // Retry delay
  maxMsgRetryCount: 5, // Max message retry count
  enableRecentMessageCache: true, // Enable message retry manager
  enableAutoSessionRecreation: true,
  syncFullHistory: false, // Sync full chat history
  shouldIgnoreJid: (jid) => false, // Filter specific JIDs
  qrTimeout: 60_000,
  generateHighQualityLinkPreview: false,
});
```

**Pairing Code Authentication:**

```js
const sock = makeWASocket({
  auth: state,
  logger,
  browser: Browsers.windows("Chrome"),
});

sock.ev.on("connection.update", async ({ connection, qr, isNewLogin }) => {
  if (qr) {
    // QR code available (fallback)
  }
});

// Request pairing code
const code = await sock.requestPairingCode("6281234567890");
console.log("Pairing code:", code); // e.g. "A1B2-C3D4"
```

**Authentication State:**

```js
import { useMultiFileAuthState } from "kurosaki-baileys";

const { state, saveCreds } = await useMultiFileAuthState("./session");
// state.creds → credentials (me, platform, noise keys, etc.)
// state.keys → SignalKeyStore (pre-keys, sessions, identity keys, etc.)
// saveCreds() → persist credentials to disk
```

**Custom Data Store / Memory Store Pattern:**

```js
import {
  BufferJSON,
  initAuthCreds,
  makeCacheableSignalKeyStore,
} from "kurosaki-baileys";

const credsStore = new Map();
const keyStoreData = new Map();

const creds = credsStore.get("creds") || initAuthCreds();

const keys = makeCacheableSignalKeyStore({
  get: async (type, ids) => {
    const data = {};
    for (const id of ids) {
      data[id] = keyStoreData.get(`${type}:${id}`);
    }
    return data;
  },
  set: async (data) => {
    for (const category in data) {
      for (const id in data[category]) {
        const value = data[category][id];
        const key = `${category}:${id}`;
        if (value == null) keyStoreData.delete(key);
        else keyStoreData.set(key, value);
      }
    }
  },
});

const state = { creds, keys };

const saveCreds = async () => {
  credsStore.set(
    "creds",
    JSON.parse(
      JSON.stringify(state.creds, BufferJSON.replacer),
      BufferJSON.reviver,
    ),
  );
};
```

This package does **not** currently ship a built-in `makeInMemoryStore()` helper.

Use these patterns instead:

- `useMultiFileAuthState()` for bot/local usage
- `initAuthCreds()` + custom `SignalKeyStore` for DB/Redis/in-memory persistence
- `makeCacheableSignalKeyStore()` when you want faster repeated key access with caching

> [!WARNING]
> `useMultiFileAuthState()` is convenient for bots and local testing, but the package itself warns against using it as your long-term production persistence layer. For production, write your own SQL/NoSQL-backed auth store.

**SQLite auth state (optional, needs `better-sqlite3`):**

```js
import {
  useSingleFileSQLiteAuthState,
  useMultiFileSQLiteAuthState,
} from "kurosaki-baileys";

const { state, saveCreds, close } = await useSingleFileSQLiteAuthState("./session/auth.db");
```

- `useSingleFileSQLiteAuthState()` keeps everything in one database (WAL, one transaction per `keys.set` batch). Call `close()` on shutdown to checkpoint and close the file.
- `useMultiFileSQLiteAuthState()` keeps one small database per key and uses a low per-connection cache.

**Useful companion helpers:**

```js
import {
  Browsers,
  DisconnectReason,
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore,
} from "kurosaki-baileys";

const { version, isLatest } = await fetchLatestBaileysVersion();
console.log(version, isLatest);
```

---

### VoIP (Voice Calls)

Modul VoIP kini terintegrasi langsung di `kurosaki-baileys` menggunakan `VoipClient` dan memanfaatkan *shared socket* (tanpa double pairing). Aset WebAssembly sudah built-in.

**Inisiasi VoIP Client:**

```js
import { VoipClient, CallState } from "kurosaki-baileys";

// Cara termudah: tiap socket punya klien VoIP sendiri (sock.voip).
// Setelah reconnect Baileys membuat socket BARU, jadi pakai sock.voip dari socket terbaru
// dan tidak perlu mengikat ulang secara manual. Lakukan SETELAH connection === "open".
const voip = sock.voip;
await voip.connect();
console.log("VoIP engine aktif!");

// Cara manual (kalau perlu menyimpan klien global):
// global.voipClient ??= new VoipClient();
// await global.voipClient.connectWithSocket(sock); // ulangi dengan sock baru tiap reconnect
```

**Melakukan Panggilan:**

```js
try {
  // `to` boleh nomor (digit), JID @s.whatsapp.net, atau LID @lid
  const call = await voip.call("6281234567890", {
    durationMs: 60000,        // timeout dalam ms (default 120000)
    audio: "./voice.mp3",     // "silence" (default) | path file | URL | Buffer | "lavfi:<filter>"
    loop: false,              // ulang audio sampai panggilan selesai (butuh ffmpeg)
  });
  // Bentuk objek juga bisa: voipClient.call({ to: "6281234567890", audio, loop })

  call.on("ringing", () => console.log("Berdering..."));
  call.on("connected", () => console.log("Terhubung!"));
  call.on("ended", (reason) => console.log("Panggilan berakhir:", reason));

  await call.waitForEnd();
} catch (e) {
  console.error("Gagal menelpon:", e);
}

voip.endCall();     // tutup panggilan aktif
voip.mute(true);    // mute / unmute
```

Setelah panggilan selesai, `call()` bisa dipakai lagi tanpa `disconnect()`.
Kalau socket ditutup (`connection === "close"`), VoIP otomatis dibersihkan (engine, worker, relay).
Setelah reconnect, gunakan `sock.voip` dari socket baru, atau panggil lagi `connectWithSocket(newSock)`. Kalau klien lama masih terikat ke socket yang sudah tutup, `call()` sekarang memberi error yang jelas, tidak lagi diam-diam gagal.

**Auto-reject panggilan masuk:**

```js
global.voipClient = new VoipClient({ autoRejectIncoming: true });
await global.voipClient.connectWithSocket(sock);
```

**Fitur VoIP lanjutan (engine dari `elaina-baileys`):**

```js
// Playlist audio: antre beberapa track, ganti, lewati
const call = await voipClient.call("6281234567890", {
  playlist: ["./a.mp3", "./b.mp3"],   // track berurutan (file | URL | "lavfi:<graph>" | "silence")
  endWhenQueueEmpty: true,            // tutup panggilan saat playlist habis (default true)
  idleGraceMs: 0,
  audioStartDelayMs: 1800,            // jeda sebelum audio mulai setelah tersambung
});
call.enqueue("./c.mp3");  call.play("./now.mp3");  call.skip();
call.queued();  call.nowPlaying();
call.on("track", (t) => {}); call.on("trackend", (t) => {}); call.on("idle", () => {});

// Video call & screen share (butuh ffmpeg)
const vcall = await voipClient.call("6281234567890", {
  video: true, videoSource: "./clip.mp4", // atau videoPlaylist: [...]
  // screenShare: true,                   // otomatis mengaktifkan video
});
vcall.playVideo("./other.mp4"); vcall.startScreenShare(); vcall.stopScreenShare();

// Panggilan grup
await voipClient.callGroup("1203630xxxxxxxx@g.us", { participants: [/* opsional */] });
await voipClient.joinGroupCall({ callId, callCreatorJid, groupJid });
voipClient.acceptCall();     // terima panggilan masuk
voipClient.resetCallState(); // paksa bersih jika state macet
```

Opsi tambahan `VoipClient`: `ffmpegPath`, `logger` / `debug`, `storageDir`.
Helper: `makeVoipClient(sock, config)` (buat + connect sekaligus), `attach(newSock)` (rebind tanpa membangun ulang engine).
Aset WASM (`lib/assets/wasm/`) identik dengan WhatsApp Web, checksum ada di `lib/assets/wasm/README.md`.

Atau manual lewat event:

```js
sock.ev.on("call", async ([call]) => {
  if (call.status === "offer") await sock.rejectCall(call.id, call.from);
  // call.reason / call.durationSec terisi saat status terminate
});
```

---

### VoIP CallManager (`sock.calls`, port dari baileys-main)

Engine kedua yang berdampingan dengan `sock.voip`: `whatsapp-rust` yang dikompilasi ke WebAssembly (asal `baileys-voip` 0.1.1 oleh WhiskeySockets, MIT, lewat baileys-main). Kode ada di `lib/CallManager/`. API-nya meniru `@discordjs/voice`: panggilan adalah koneksi, audio/video masuk lewat player dan resource.

> **Pilih salah satu per socket:** pakai `sock.voip` **atau** `sock.calls`. Keduanya mendengarkan stanza `call` dan mengirim ack, jadi dipakai bersamaan bisa bentrok.

Kebutuhan: `npm i node-datachannel` (relay media). FFmpeg di `PATH` (atau `FFMPEG_PATH`) untuk selain PCM mentah, dan FFmpeg dengan libx264 untuk video.

```js
import { createCallManager, createAudioPlayer, createAudioResource, entersState, CallStatus } from "kurosaki-baileys";

const calls = sock.calls;               // atau createCallManager(sock)
const player = createAudioPlayer();

// Terima panggilan masuk (jangan lupa try/catch: listener tidak di-await)
calls.on("incoming", async (offer) => {
  let call;
  try {
    call = await offer.accept();        // offer.reject() untuk menolak
    await entersState(call, CallStatus.Active, 30_000);
  } catch (e) { await call?.hangup(); return; }
  call.subscribe(player);
  player.play(createAudioResource("./welcome.mp3"));
  call.receiver.subscribe(call.peer).pipe(tujuanWritable); // s16le, mono, 16 kHz
});

// Telepon keluar
const call = await calls.place("6281234567890@s.whatsapp.net", { video: false });
await entersState(call, CallStatus.Active, 45_000);
call.subscribe(player);
call.hangup();
```

**Panggilan grup**

```js
const g = await calls.placeGroupCall("1203630xxxxxxxx@g.us");                   // dering semua anggota
const adhoc = await calls.placeGroupCall(["111@lid", "222@lid"], { video: true });
g.on("participantJoin", (p) => {}); g.on("participantLeave", (p) => {});
g.invite(jid); g.ring(jid); g.raiseHand(); g.react("👍"); g.startScreenShare();

// Fallback: kalau server menolak dengan error 427, dibuat link panggilan dan dikirim ke grup
await calls.placeGroupCall(groupJid, { linkFallback: true });
```

**Link panggilan**

```js
const link = await calls.createCallLink("video");         // { token, media, url }
const info = await calls.previewCallLink(link.url);
const joined = await calls.joinCallLink(link.url, { video: true });
// admin (waiting room): call.on("waitingRoom", ...), call.admit(jid), call.deny(jid), call.setApprovalRequired(true)
```

**Video** (H.264 Constrained Baseline): `createVideoPlayer()` + `createVideoResource("./clip.mp4", { width: 640, height: 360, fps: 15 })`, rekam video lawan bicara dengan `call.receiver.video(jid).pipe(createVideoFileWriter("out.mp4"))`. Telepon suara bisa dinaikkan ke video: `call.startVideo()` dan `call.acceptVideo()`.

**Event manager:** `incoming`, `missed` (`remote`/`offline`), `endedElsewhere` (dijawab/ditolak di perangkat lain), `groupCallNotice`. Info lain: `call.stats()`, `calls.active`, `calls.ringing`, `call.setMuted(bool)`.

Format PCM di batas paket: s16le, mono, 16 kHz, frame 60 ms (`SAMPLE_RATE`, `FRAME_SAMPLES`, `FRAME_MS`). Codec: MLow bawaan WhatsApp, plus decode/encode Opus (opus1) untuk klien yang mengirim Opus. Video hanya H.264 (AV1 tidak didukung), dan screen share hanya menandai video sebagai layar, tidak menangkap layar.

Penyesuaian untuk kurosaki: `lib/CallManager/compat.js` membuat facade socket yang menambah `getStatus`, `serverProps`, dan `issuePrivacyTokens` (socket asli tidak diubah). Helper tc-token gaya rc14 ada lokal di `dist/tc-utils.js`, jadi `lib/Utils/tc-token-utils.js` tidak disentuh. Atribusi dan lisensi: `lib/CallManager/NOTICE.md`, `LICENSE`, `DESIGN.md`.

> Status: lolos tes dengan socket palsu (`node --test test/callmanager.test.js`), belum diuji ke telepon sungguhan. README upstream menyebut paketnya masih baru dan mungkin ada bagian yang kasar, jadi coba dulu di nomor cadangan.

---

### Menjaga Session Tetap Ringan

Folder auth state multi-file bisa membengkak jadi ribuan file kecil. Dua helper tersedia:

```js
import { getAuthStateStats, pruneAuthState } from "kurosaki-baileys";

// Lihat apa yang paling banyak makan tempat
console.log(await getAuthStateStats("./session"));

// Preview dulu (tidak menghapus apa pun)
console.log(await pruneAuthState("./session", { dryRun: true }));

// Bersihkan yang aman (default): sisa file *.tmp-* dari write yang terputus,
// sender-key-memory-* & device-list-* yang tidak tersentuh > 7 hari
await pruneAuthState("./session");

// Opt-in (default mati): sesi/sender-key lama dibuat ulang lewat retry
await pruneAuthState("./session", { sessionMaxAgeDays: 60, senderKeyMaxAgeDays: 60 });
```

Tidak pernah dihapus: `creds.json`, `pre-key-*`, `identity-key-*`, `app-state-sync-*`, `lid-mapping-*`.
Aman dijalankan saat bot hidup (misalnya lewat `setInterval` harian), karena hanya menyentuh file yang lama tidak ditulis.

---

### Message Sending

```js
// Text
await sock.sendMessage(jid, { text: "Hello!" });

// Text with mention
await sock.sendMessage(jid, {
  text: "Hello @628xxx!",
  mentions: ["628xxx@s.whatsapp.net"],
});

// Image
await sock.sendMessage(jid, {
  image: { url: "./photo.jpg" },
  caption: "A photo",
});

// Video
await sock.sendMessage(jid, {
  video: { url: "./video.mp4" },
  caption: "A video",
  gifPlayback: false,
});

// Audio
await sock.sendMessage(jid, {
  audio: { url: "./audio.ogg" },
  mimetype: "audio/ogg; codecs=opus",
  ptt: true, // voice note
});

// Sticker
await sock.sendMessage(jid, {
  sticker: { url: "./sticker.webp" },
});

// Sticker pack
await sock.sendMessage(
  jid,
  makeStickerPack({
    name: "Cloud Starter Pack",
    publisher: "Cloud",
    description: "Starter sticker pack",
    stickers: [
      { url: "./stickers/1.webp", emojis: ["🔥"] },
      { url: "./stickers/2.webp", emojis: ["😎"] },
    ],
    cover: { url: "./stickers/cover.webp" },
  }),
);

// Document
await sock.sendMessage(jid, {
  document: { url: "./file.pdf" },
  fileName: "document.pdf",
  mimetype: "application/pdf",
});

// Reaction
await sock.sendMessage(jid, {
  react: { key: msg.key, text: "👍" },
});

// Location
await sock.sendMessage(jid, {
  location: {
    degreesLatitude: -6.2,
    degreesLongitude: 106.8,
    name: "Jakarta",
  },
});

// Contact
await sock.sendMessage(jid, {
  contacts: {
    displayName: "Contacts",
    contacts: [
      { vcard: "BEGIN:VCARD\nVERSION:3.0\nFN:John\nTEL:+628xxx\nEND:VCARD" },
    ],
  },
});

// Poll
await sock.sendMessage(jid, {
  poll: {
    name: "Vote!",
    values: ["Option A", "Option B", "Option C"],
    selectableCount: 1,
  },
});

// Forward message
await sock.sendMessage(jid, {
  forward: msg,
  forwardingScore: 1,
  isForwarded: true,
});

// Delete message
await sock.sendMessage(jid, { delete: msg.key });

// Edit message
await sock.sendMessage(jid, {
  text: "Edited text",
  edit: msg.key,
});
```

---

### Interactive Messages

**Native Flow Buttons:**

```js
await sock.sendMessage(jid, {
  interactiveMessage: {
    title: "Welcome!",
    footer: "Powered by Cloud",
    buttons: [
      {
        name: "quick_reply",
        buttonParamsJson: JSON.stringify({
          display_text: "Menu",
          id: "menu",
        }),
      },
      {
        name: "cta_url",
        buttonParamsJson: JSON.stringify({
          display_text: "Website",
          url: "https://example.com",
        }),
      },
      {
        name: "cta_copy",
        buttonParamsJson: JSON.stringify({
          display_text: "Copy Code",
          copy_code: "CLOUD2024",
        }),
      },
    ],
    header: "Choose an option",
    image: { url: "https://example.com/banner.jpg" },
  },
});
```

**List Menu (single_select):**

```js
await sock.sendMessage(jid, {
  interactiveMessage: {
    title: "Select Category",
    footer: "Powered by Cloud",
    buttons: [
      {
        name: "single_select",
        buttonParamsJson: JSON.stringify({
          title: "Menu",
          sections: [
            {
              title: "Games",
              rows: [
                { title: "Quiz", id: ".quiz" },
                { title: "Tebak Gambar", id: ".tebakgambar" },
              ],
            },
            {
              title: "Tools",
              rows: [
                { title: "Sticker", id: ".sticker" },
                { title: "TTS", id: ".tts" },
              ],
            },
          ],
        }),
      },
    ],
    header: "Bot Menu",
  },
});
```

---

### Album Messages

```js
await sock.sendMessage(jid, {
  albumMessage: [
    { image: { url: "./photo1.jpg" }, caption: "First" },
    { image: { url: "./photo2.jpg" }, caption: "Second" },
    { video: { url: "./clip.mp4" }, caption: "Video" },
  ],
});
```

> [!NOTE]
> Albums automatically set `expectedImageCount` and `expectedVideoCount` based on array content.

---

### AI Rich Response Messages

Send messages styled like Meta AI — tables, code blocks, and rich text. All rendered via `botForwardedMessage` > `richResponseMessage`.

**Table (with heading):**

```js
await sock.sendTable(
  jid,
  "Java vs JavaScript",
  ["Feature", "Java", "JavaScript"],
  [
    ["Type", "Compiled", "Interpreted"],
    ["Typing", "Static", "Dynamic"],
    ["Main Use", "Enterprise", "Web, Full-stack"],
  ],
  quoted,
  {
    headerText: "Comparison:",
    footer: "Hope this helps!",
  },
);
```

**List (without heading):**

```js
await sock.sendList(
  jid,
  "Bot Info",
  [
    ["Name", "Cloud AI"],
    ["Version", "2.4.0"],
    ["Developer", "Kaze"],
  ],
  quoted,
  { footer: "© Cloud AI" },
);
```

**Code Block V1 (basic syntax highlighting):**

```js
await sock.sendCodeBlock(
  jid,
  `const greeting = "Hello World"
function sayHello(name) {
    return greeting + " " + name
}
sayHello("Cloud")`,
  quoted,
  {
    language: "javascript",
    title: "Example Code",
    footer: "Powered by Cloud",
  },
);
```

**Supported V1 languages:** `javascript`, `typescript`, `python`

**Table V2 (Unified Response):**

The V2 table uses the **unified response** format with `GenATableUXPrimitive` typename and base64-encoded data, matching the Meta AI rich response protocol.

**Features over V1:**

- String-based table input with flexible delimiters (`|` or `,` for columns, `;;` for rows)
- Unified response sections with `GenATableUXPrimitive` / `GenAIMarkdownTextUXPrimitive` typenames
- Dual output: `rows` (for submessages) + `unified_rows` (for sections)
- Enhanced `contextInfo` with `botMessageSharingInfo`

```js
await sock.sendTableV2(
  jid,
  [
    "Java vs JavaScript", // title
    "Feature | Java | JavaScript", // header (pipe-delimited)
    "Type | Compiled | Interpreted;;Typing | Static | Dynamic;;Main Use | Enterprise | Web, Full-stack", // rows (;; separated, | or , delimited)
  ],
  quoted,
  {
    headerText: "Comparison:",
    text: "Here is a comparison table:",
    footer: "Hope this helps!",
  },
);
```

**Input format:**

- `table[0]` — title string
- `table[1]` — header row (columns separated by `|` or `,`)
- `table[2+]` — data rows (rows separated by `;;`, columns by `|` or `,`)

**V2 Options:**

| Option       | Type     | Default | Description                                          |
| ------------ | -------- | ------- | ---------------------------------------------------- |
| `title`      | `string` | —       | Title (used if `headerText` not set)                 |
| `headerText` | `string` | —       | Text shown before the table                          |
| `text`       | `string` | —       | Markdown text section (GenAIMarkdownTextUXPrimitive) |
| `footer`     | `string` | —       | Text shown after the table                           |

---

### Code Block V2 (Unified Response)

The V2 code block uses the **unified response** format with `sections/view_model/primitive` structure and base64-encoded data, matching the Meta AI rich response protocol exactly.

**Features over V1:**

- 6 language families with keyword detection
- `/* */` block comment support
- `#` comment support for python/bash/lua
- Hex/binary/octal number literals
- Dual token output: numeric `codeBlock` + string-typed `unified_codeBlock`
- Unified response sections with `GenAICodeUXPrimitive` / `GenAIMarkdownTextUXPrimitive` typenames
- Enhanced `contextInfo` with `botMessageSharingInfo`

```js
await sock.sendCodeBlockV2(
  jid,
  `package main

import "fmt"

func main() {
    fmt.Println("Hello, World!")
}`,
  quoted,
  {
    language: "go",
    title: "Go Example",
    text: "Here is a Go code snippet:",
    footer: "Powered by Cloud",
  },
);
```

**Supported V2 languages:**

| Language Key | Aliases                  |
| ------------ | ------------------------ |
| `javascript` | `js`, `typescript`, `ts` |
| `python`     | `py`                     |
| `go`         | `golang`                 |
| `lua`        | —                        |
| `bash`       | `sh`, `shell`            |

**V2 Options:**

| Option     | Type     | Default        | Description                                          |
| ---------- | -------- | -------------- | ---------------------------------------------------- |
| `language` | `string` | `'javascript'` | Programming language for syntax highlighting         |
| `title`    | `string` | —              | Title text shown before the code block               |
| `text`     | `string` | —              | Markdown text section (GenAIMarkdownTextUXPrimitive) |
| `footer`   | `string` | —              | Footer text shown after the code block               |

**V2 Token Types:**

| Code | V1 Name   | V2 Name   | Description                                        |
| ---- | --------- | --------- | -------------------------------------------------- |
| 0    | `DEFAULT` | `DEFAULT` | Normal text, whitespace, operators                 |
| 1    | `KEYWORD` | `KEYWORD` | Language keywords (`const`, `func`, `if`, etc.)    |
| 2    | `METHOD`  | `METHOD`  | Function/method calls (identifier followed by `(`) |
| 3    | `STRING`  | `STR`     | String literals (`"..."`, `'...'`, `` `...` ``)    |
| 4    | `NUMBER`  | `NUMBER`  | Numeric values (int, float, hex, binary, octal)    |
| 5    | `COMMENT` | `COMMENT` | Comments (`//`, `/* */`, `#`)                      |

---

### Link Message (Inline Embeds)

Send rich text with inline clickable links using `{{IE_N}}display_text{{/IE_N}}` placeholders, with optional citation metadata and verification proofs.

```js
await sock.sendLink(
  jid,
  "Upload results:\n✅ Freeimage\n🔗 Klik: {{IE_0}}link disini{{/IE_0}}\n✅ Yardsansh\n🔗 Klik: {{IE_1}}link disini{{/IE_1}}",
  ["https://example.com/upload1", "https://example.com/upload2"],
  quoted,
  {
    headerText: "📁 Media Uploader V3",
    footer: "✨ Selesai!",
    botJid: "867051314767696@bot",
    forwardingScore: 3,
    citations: [
      {
        sourceTitle: "Freeimage",
        citationNumber: 1,
        faviconCdnUrl: "https://cdn.example.com/favicon.ico",
      },
      { sourceTitle: "Yardsansh", citationNumber: 2 },
    ],
    proofs: [
      {
        version: 1,
        useCase: 1,
        signature: "base64signature==",
        certificateChain: ["base64cert1", "base64cert2"],
      },
    ],
  },
);
```

**Link Options:**

| Option            | Type         | Default                 | Description                           |
| ----------------- | ------------ | ----------------------- | ------------------------------------- |
| `headerText`      | `string`     | —                       | Text shown before the link content    |
| `footer`          | `string`     | —                       | Text shown after the link content     |
| `botJid`          | `string`     | `'867051314767696@bot'` | Bot JID for forwardedAiBotMessageInfo |
| `forwardingScore` | `number`     | `3`                     | Forward score for context info        |
| `citations`       | `Citation[]` | `[]`                    | Citation metadata entries             |
| `proofs`          | `Proof[]`    | `[]`                    | Verification proof entries            |

**Citation object:**

| Field            | Type     | Description                                  |
| ---------------- | -------- | -------------------------------------------- |
| `sourceQuery`    | `string` | Source query text                            |
| `faviconCdnUrl`  | `string` | CDN URL for favicon                          |
| `citationNumber` | `number` | Citation index (auto-incremented if omitted) |
| `sourceTitle`    | `string` | Title of the source                          |

**Proof object:**

| Field              | Type       | Description              |
| ------------------ | ---------- | ------------------------ |
| `version`          | `number`   | Proof version            |
| `useCase`          | `number`   | Use case identifier      |
| `signature`        | `string`   | Base64 signature         |
| `certificateChain` | `string[]` | Base64 certificate chain |

**Link V2 (search-result style):**

```js
await sock.sendLinkV2(
  jid,
  "Search results:\n- {{IE_0}}Official docs{{/IE_0}}\n- {{IE_1}}GitHub repo{{/IE_1}}",
  [
    {
      url: "https://www.npmjs.com/package/kurosaki-baileys",
      displayName: "Official docs",
      sourceDisplayName: "npm",
      sourceSubtitle: "package registry",
    },
    {
      url: "https://github.com/kazehayadev01/kurosaki-baileys",
      displayName: "GitHub repo",
      sourceDisplayName: "github",
      sourceSubtitle: "source hosting",
    },
  ],
  quoted,
  {
    headerText: "kurosaki-baileys",
    footer: "Reference links",
    searchEngine: "MAME",
  },
);
```

---

### Other Message Types

**Payment Request:**

```js
await sock.sendMessage(jid, {
  requestPaymentMessage: {
    amount: 50000,
    currency: "IDR",
    note: "Payment for order #123",
    from: "628xxx@s.whatsapp.net",
  },
});
```

**Event:**

```js
await sock.sendMessage(jid, {
  eventMessage: {
    name: "Community Meetup",
    description: "Join us for the monthly meetup!",
    startTime: Date.now() + 86400000,
    endTime: Date.now() + 90000000,
    location: {
      name: "Jakarta",
      degreesLatitude: -6.2,
      degreesLongitude: 106.8,
    },
  },
});
```

**Poll Result:**

```js
await sock.sendMessage(jid, {
  pollResultMessage: {
    name: "Favorite Color?",
    pollVotes: [
      { optionName: "Red", optionVoteCount: 42 },
      { optionName: "Blue", optionVoteCount: 38 },
      { optionName: "Green", optionVoteCount: 25 },
    ],
  },
});
```

**Status with Mentions:**

```js
await sock.sendStatusMention({ text: "Big update coming!" }, [
  "628xxx@s.whatsapp.net",
  "groupid@g.us",
]);
```

`sendStatusMentions()` is an alias with the same arguments.

**Audio Sticker (experimental):**

```js
await sock.sendStickerAudio(jid, {
  audio: audioBuffer, // Buffer, local path or http(s) URL
  sticker: "https://example.com/image.jpg", // optional, defaults to ./media/menu.jpg
  ptt: true, // optional, default true
  maxSeconds: 300, // optional, audio longer than this is trimmed (default 300)
});
```

Requires `ffmpeg` in `PATH`. The image is converted to a 512x512 WebP (transparency is kept) and the audio to Opus. The audio message carries `seconds`, `ptt` and a 64-point `waveform`; the result includes `audio.seconds`.

**Product Message:**

```js
await sock.sendMessage(jid, {
  productMessage: {
    title: "Wireless Headphones",
    description: "High quality bluetooth headphones",
    productId: "WH-001",
    retailerId: "cloud-shop",
    url: "https://example.com/product",
    priceAmount1000: 299000,
    currencyCode: "IDR",
    thumbnail: { url: "https://example.com/product.jpg" },
    body: "Check out this product!",
    footer: "Cloud Shop",
    buttons: [
      {
        name: "quick_reply",
        buttonParamsJson: JSON.stringify({
          display_text: "Buy Now",
          id: "buy_wh001",
        }),
      },
    ],
  },
});
```

**Mixed Rich Message (custom submessages):**

```js
await sock.sendRichMessage(
  jid,
  [
    { messageType: 2, messageText: "Here is some info:" },
    {
      messageType: 4,
      tableMetadata: {
        title: "Stats",
        rows: [
          { items: ["Metric", "Value"], isHeading: true },
          { items: ["Users", "1000"] },
          { items: ["Uptime", "99.9%"] },
        ],
      },
    },
    { messageType: 2, messageText: "And some code:" },
    {
      messageType: 5,
      codeMetadata: {
        codeLanguage: "javascript",
        codeBlocks: [{ highlightType: 0, codeContent: 'console.log("OK")' }],
      },
    },
  ],
  quoted,
);
```

**SubMessage Types:**

| messageType | Name          | Payload Field          |
| ----------- | ------------- | ---------------------- |
| 0           | UNKNOWN       | —                      |
| 1           | GRID_IMAGE    | `gridImageMetadata`    |
| 2           | TEXT          | `messageText`          |
| 3           | INLINE_IMAGE  | `imageMetadata`        |
| 4           | TABLE         | `tableMetadata`        |
| 5           | CODE          | `codeMetadata`         |
| 6           | DYNAMIC       | `dynamicMetadata`      |
| 7           | MAP           | `mapMetadata`          |
| 8           | LATEX         | `latexMetadata`        |
| 9           | CONTENT_ITEMS | `contentItemsMetadata` |

---

### Step Planner (sendMetaStep)

a message with a step/progress indicator (`proto.BotProgressIndicatorMetadata`). Each step has a title, a body and a status: `PLANNED`, `EXECUTING` or `FINISHED`. The same message is edited each time a step is added.

```js
const meta = await sock.sendMetaStep(jid, { title: "Processing", body: "please wait", disabled: false });
await meta.step({ title: "Step 2", body: "almost done" });
await meta.done("done");
```

- `disabled: true` makes the step `FINISHED` right away. Default is `false` (`EXECUTING`). `status: "PLANNED"` also works.
- `meta.done(text)` marks every step `FINISHED`; `text` becomes `progressDescription`, the message text stays the last step title. `meta.done({ title, body })` adds a closing step. `meta.finish` is an alias.
- The message uses the Meta AI reply format: `richResponseMessage` wrapped in `botForwardedMessage`, with `botMetadata.progressIndicatorMetadata`, so the client shows "View details" with the steps list. Message text is the title of the last step. New steps are sent as edits, also wrapped in `botForwardedMessage`.
- `meta.step()` marks older steps `FINISHED`, then adds the new one. Use `meta.step(x, { keepPrevious: true })` to leave older statuses as they are.
- More step options: `reasoning`, `sections: [{ title, body }]`, `sources: [{ title, url }]`, `description`, `text`.
- How the receiving client shows it is up to WhatsApp. The field is meant for AI bot replies, so display on a normal account is not guaranteed.

---

### Channel Status (sendNewsletterStatus)

post a status on a WhatsApp channel (not a normal channel post). The bot must be a channel admin, and the channel must have the status feature enabled by WhatsApp; otherwise the server rejects it with `403` / `not-authorized`.

```js
const jid = "120363xxxxxxxxxx@newsletter";

// text
const st = await sock.sendNewsletterStatus(jid, { text: "Hello followers!" });
console.log(st.key.id, st.newsletterStatusServerId);

// image / video / audio
await sock.sendNewsletterStatus(jid, { image: { url: "./photo.jpg" }, caption: "News" });
await sock.sendNewsletterStatus(jid, { video: buffer, caption: "Video" });

// react to a status (server id from the send result or getNewsletterStatuses); no emoji = remove
await sock.sendNewsletterStatusReaction(jid, st.newsletterStatusServerId, "🔥");

// delete a status
await sock.revokeNewsletterStatus(jid, st.key.id);

// list statuses and updates (views, reactions)
const { statuses } = await sock.getNewsletterStatuses(jid, { count: 20 });
const updates = await sock.getNewsletterStatusUpdates(jid, { count: 20 });
```

- Supported content: text, image, video, gif, audio. Documents and stickers are rejected.
- WhatsApp Web itself only posts image and video statuses; audio and gif may be rejected by the server.
- Media is uploaded through the channel upload path automatically. The result has `newsletterStatusServerId` and `newsletterStatusAck`.
- Options: `ackTimeoutMs` (default 20000), `resolveServerId: false`, `statusAttribution: false`, `mediaId` (already-uploaded media handle).

---

### More Message Types

**Rich message (AI rich response):**

```js
await sock.sendMessage(jid, {
  richMessage: {
    title: "Answer",
    text: "See [Google](https://google.com)",
    code: { language: "javascript", code: "const a = 1" },
    footer: "kurosaki-baileys",
    // optional: edit the message after it is sent
    editrich: { delay: 2000, text: "Updated answer" },
  },
});
```

Other `richMessage` fields: `table`, `html`, `image`, `images`, `imageV2`, `video`, `productSingle`, `productMultiple`, `post`, `reels`, `hscroll`, `hscrollV2`, `footerActionV2`, `sources`, `suggestions`, `tip`, `inline_entities`, `response_id`.

**Raw message** (sent as-is):

```js
await sock.sendMessage(jid, { rawMessage: { conversation: "raw text" } });
```

**Image poll:**

```js
await sock.sendMessage(jid, {
  photoPoll: {
    name: "Pick a menu",
    selectableCount: 1,
    values: [
      { name: "Fried rice", image: { url: "./rice.jpg" } },
      { name: "Noodles", image: { url: "./noodles.jpg" } },
    ],
  },
});
```

**Buttons with a location header** (thumbnail is a URL or Buffer; needs the optional `jimp` package):

```js
await sock.sendMessage(jid, {
  buttonLocation: {
    text: "Our office",
    footer: "kurosaki",
    title: "Head office",
    address: "Example St. 1",
    thumbnail: "https://example.com/map.jpg",
    buttons: [
      { id: "route", text: "Route" },
      { id: "menu", text: "Menu", type: "single_select", params: { title: "Menu", sections: [] } },
    ],
  },
});
```

**`ai` option on `relayMessage()`:**

```js
await sock.relayMessage(jid, message, { messageId, ai: true }); // adds <bot biz_bot="1"/>
```

**In-memory store:**

```js
import { makeInMemoryStore } from "kurosaki-baileys";

const store = makeInMemoryStore({});
store.bind(sock.ev);
store.writeToFile("./store.json");
```

---

### Newsletter Methods

```js
// Resolve channel URL to metadata
const info = await sock.cekIDSaluran("https://whatsapp.com/channel/xxxxx");
console.log(info.name, info.subscribers);

// Bulk follow multiple channels
await sock.newsletterMultipleFollow("id1@newsletter id2@newsletter");

// Fetch all subscribed channels
const channels = await sock.newsletterFetchAllSubscribe();

// Generic action (follow/unfollow/mute/unmute)
await sock.newsletterAction("id@newsletter", "follow");

// Create newsletter
const nl = await sock.newsletterCreate("My Channel", "Description");

// Update newsletter
await sock.newsletterUpdate("id@newsletter", { name: "New Name" });

// Get subscriber count
const { subscribers } = await sock.newsletterSubscribers("id@newsletter");

// Get metadata
const meta = await sock.newsletterMetadata("jid", "id@newsletter");

// Follow / Unfollow
await sock.newsletterFollow("id@newsletter");
await sock.newsletterUnfollow("id@newsletter");

// Mute / Unmute
await sock.newsletterMute("id@newsletter");
await sock.newsletterUnmute("id@newsletter");

// Update name / description / picture
await sock.newsletterUpdateName("id@newsletter", "New Name");
await sock.newsletterUpdateDescription("id@newsletter", "New Desc");
await sock.newsletterUpdatePicture("id@newsletter", mediaUpload);
await sock.newsletterRemovePicture("id@newsletter");

// React to message
await sock.newsletterReactMessage("id@newsletter", serverId, "👍");

// Fetch messages
const msgs = await sock.newsletterFetchMessages("id@newsletter", 50, 0, 0);

// Admin operations
const count = await sock.newsletterAdminCount("id@newsletter");
await sock.newsletterChangeOwner("id@newsletter", newOwnerJid);
await sock.newsletterDemote("id@newsletter", userJid);
await sock.newsletterDelete("id@newsletter");
```

#### Channel management (ported from elaina-baileys)

```js
const ch = "120363xxxxxxxxxx@newsletter";

// Admins and invites
await sock.newsletterCreateAdminInvite(ch, "6281234567890@s.whatsapp.net");
await sock.newsletterPendingAdminInvites(ch);
await sock.newsletterRevokeAdminInvite(ch, "6281234567890@s.whatsapp.net");
await sock.newsletterAcceptAdminInvite(ch);          // run by the invited account
await sock.newsletterAdminInfo(ch);
const { canPost } = await sock.newsletterCanPostStatus(ch);

// Pin, polls, quizzes and Q&A (server ids come from newsletterFetchChannelMessages)
await sock.newsletterPinMessages(ch, [101, 102]);
await sock.newsletterUnpinMessages(ch, 101);
await sock.sendMessage(ch, { poll: { name: "Best?", values: ["A", "B"], selectableCount: 1 } });
await sock.sendMessage(ch, { poll: { name: "2+2?", values: ["3", "4"], pollType: 1, correctAnswer: "4" } }); // quiz, channel only
await sock.newsletterSendPollVote(ch, 77, "4");
await sock.newsletterPollVoters(ch, 77);
await sock.sendMessage(ch, { question: { text: "Ask me anything" } });
await sock.newsletterQuestionResponses(ch, 88, { count: 20 });
await sock.newsletterQuestionResponseState(ch, 88, 5, "STARRED");

// Directory and recommendations
await sock.newsletterDirectoryList({ countryCodes: ["ID"], limit: 20 });
await sock.newsletterDirectorySearch("news");
await sock.newsletterDirectoryCategories({ countryCode: "ID" });
await sock.newsletterRecommended({ countryCodes: ["ID"] });
await sock.newsletterSimilar(ch);

// Stats and followers
await sock.newsletterFollowers(ch, { count: 100 });   // list; newsletterSubscribers still returns the count
await sock.newsletterInsights(ch, { metrics: ["NET_FOLLOWS", "UNFOLLOWS"] });
await sock.newsletterReactionSenders(ch, 77);
await sock.newsletterFetchMessageUpdates(ch, { count: 20 });
await sock.newsletterFetchChannelMessages("jid", ch, 20);

// AI label and moderation
await sock.newsletterLabelAiContent(ch, 77);
await sock.newsletterLabelPaidPartnership(ch, 77);
await sock.newsletterEnforcements(ch);
await sock.newsletterReports();
await sock.newsletterAppealReport(reportId, "reason");

// Settings
await sock.newsletterUpdateReactions(ch, "BASIC");     // ALL | BASIC | NONE | BLOCKLIST
await sock.newsletterUpdateUserSetting(ch, "ADMIN_NOTIFICATIONS", true);

// Invite messages sent into a chat
await sock.sendMessage(jid, { newsletterAdminInvite: { newsletterJid: ch, newsletterName: "My Channel" } });
await sock.sendMessage(jid, { newsletterFollowerInvite: { newsletterJid: ch, newsletterName: "My Channel" } });
```

---

### Group Methods

```js
// Fetch group metadata
const meta = await sock.groupMetadata("id@g.us");

// Create group
const group = await sock.groupCreate("My Group", ["628xxx@s.whatsapp.net"]);

// Leave group
await sock.groupLeave("id@g.us");

// Update subject / description
await sock.groupUpdateSubject("id@g.us", "New Subject");
await sock.groupUpdateDescription("id@g.us", "New Description");

// Participant actions: add, remove, promote, demote
const result = await sock.groupParticipantsUpdate(
  "id@g.us",
  ["628xxx@s.whatsapp.net"],
  "add", // 'remove' | 'promote' | 'demote'
);

// Handle join requests
const requests = await sock.groupRequestParticipantsList("id@g.us");
await sock.groupRequestParticipantsUpdate(
  "id@g.us",
  ["628xxx@s.whatsapp.net"],
  "approve",
);

// Invite code
const code = await sock.groupInviteCode("id@g.us");
await sock.groupRevokeInvite("id@g.us");
await sock.groupAcceptInvite("ABCDE12345");
const info = await sock.groupGetInviteInfo("ABCDE12345");

// Settings: announcement, not_announcement, locked, unlocked
await sock.groupSettingUpdate("id@g.us", "announcement");
await sock.groupSettingUpdate("id@g.us", "locked");

// Member add mode / Join approval
await sock.groupMemberAddMode("id@g.us", "admin_add");
await sock.groupJoinApprovalMode("id@g.us", "on");

// Toggle disappearing messages
await sock.groupToggleEphemeral("id@g.us", 86400); // 24h

// Fetch all participating groups
const groups = await sock.groupFetchAllParticipating();

// Update member label
await sock.updateMemberLabel("id@g.us", "VIP");
```

---

### Community Methods

```js
// Fetch community metadata
const meta = await sock.communityMetadata("communityid@g.us");

// Create community
const community = await sock.communityCreate(
  "Our Community",
  "Community description",
);

// Create a subgroup under a community
const subgroup = await sock.communityCreateGroup(
  "Announcements",
  ["628xxx@s.whatsapp.net"],
  "communityid@g.us",
);

// Link / unlink an existing group
await sock.communityLinkGroup("groupid@g.us", "communityid@g.us");
await sock.communityUnlinkGroup("groupid@g.us", "communityid@g.us");

// Fetch linked groups
const linked = await sock.communityFetchLinkedGroups("communityid@g.us");

// Invite handling
const code = await sock.communityInviteCode("communityid@g.us");
await sock.communityRevokeInvite("communityid@g.us");
await sock.communityAcceptInvite(code);
const inviteInfo = await sock.communityGetInviteInfo(code);

// Requests / participants
const requests =
  await sock.communityRequestParticipantsList("communityid@g.us");
await sock.communityRequestParticipantsUpdate(
  "communityid@g.us",
  ["628xxx@s.whatsapp.net"],
  "approve",
);
await sock.communityParticipantsUpdate(
  "communityid@g.us",
  ["628xxx@s.whatsapp.net"],
  "add",
);

// Settings
await sock.communityUpdateSubject("communityid@g.us", "New Subject");
await sock.communityUpdateDescription("communityid@g.us", "New Description");
await sock.communityToggleEphemeral("communityid@g.us", 86400);
await sock.communitySettingUpdate("communityid@g.us", "announcement");
await sock.communityMemberAddMode("communityid@g.us", "admin_add");
await sock.communityJoinApprovalMode("communityid@g.us", "on");

// Leave / list all
await sock.communityLeave("communityid@g.us");
const communities = await sock.communityFetchAllParticipating();
```

---

### Business Methods

```js
// Catalog
const { products, nextPageCursor } = await sock.getCatalog({
  jid: "628xxx@s.whatsapp.net",
  limit: 10,
});

const { collections } = await sock.getCollections("628xxx@s.whatsapp.net", 10);

// Orders
const order = await sock.getOrderDetails(orderId, tokenBase64);

// Product CRUD
const product = await sock.productCreate({
  name: "Premium Package",
  description: "Official premium plan",
  price: 150000,
  currency: "IDR",
  originCountryCode: "ID",
  images: [mediaUpload],
});

await sock.productUpdate(product.id, {
  name: "Premium Package Plus",
  description: "Official premium plan plus",
  price: 175000,
  currency: "IDR",
  images: [mediaUpload],
});

await sock.productDelete([product.id]);

// Business profile
await sock.updateBusinessProfile({
  address: "Jakarta, Indonesia",
  description: "Official store",
  websites: ["https://example.com"],
  email: "hello@example.com",
  hours: {
    timezone: "Asia/Jakarta",
    days: [{ day: "mon", mode: "open_24h" }],
  },
});

// Legacy alias is still available for backward compatibility
await sock.updateBussinesProfile({
  description: "Legacy alias still works",
});

await sock.updateCoverPhoto(mediaUpload);
await sock.removeCoverPhoto(coverId);

// Quick replies
await sock.addOrEditQuickReply({
  shortcut: "hello",
  message: "Hello from business account",
});

await sock.removeQuickReply(timestamp);
```

---

### Chat & Profile Methods

```js
// Profile picture
const url = await sock.profilePictureUrl(jid, "image");
await sock.updateProfilePicture(jid, mediaUpload);
await sock.removeProfilePicture(jid);

// Profile name / status
await sock.updateProfileName("My Name");
await sock.updateProfileStatus("Available");

// Presence
await sock.sendPresenceUpdate("available", jid);
await sock.presenceSubscribe(jid);

// Read receipts
await sock.readMessages([msg.key]);
await sock.sendReceipt(jid, participant, [msgId], "read");

// Block / Unblock
await sock.updateBlockStatus(jid, "block");
await sock.updateBlockStatus(jid, "unblock");

// Fetch blocklist
const list = await sock.fetchBlocklist();

// Chat modifications
await sock.chatModify(
  {
    archive: true,
    lastMessageOrig: msg,
    lastMessage: msg,
  },
  jid,
);

// Star messages
await sock.star(jid, [{ id: msgId, fromMe: true }], true);

// Contact management
await sock.addOrEditContact(jid, { displayName: "Name" });
await sock.removeContact(jid);

// Labels
await sock.addChatLabel(jid, labelId);
await sock.removeChatLabel(jid, labelId);
await sock.addMessageLabel(jid, messageId, labelId);

// App state sync
await sock.resyncAppState(["regular", "critical_block"], true);

// Business profile
const biz = await sock.getBusinessProfile(jid);
```

---

### Privacy Settings

```js
await sock.updateLastSeenPrivacy("all"); // 'all' | 'contacts' | 'contact_blacklist' | 'nobody'
await sock.updateOnlinePrivacy("all"); // 'all' | 'match_last_seen'
await sock.updateProfilePicturePrivacy("contacts");
await sock.updateStatusPrivacy("contacts");
await sock.updateReadReceiptsPrivacy("all"); // 'all' | 'none'
await sock.updateGroupsAddPrivacy("all"); // 'all' | 'contacts'
await sock.updateMessagesPrivacy("all"); // 'all' | 'contacts' | 'nobody'
await sock.updateCallPrivacy("everyone");
await sock.updateDefaultDisappearingMode(86400);
await sock.updateDisableLinkPreviewsPrivacy(true);
```

---

## 📡 Event Reference

```js
sock.ev.on('connection.update', ({ connection, lastDisconnect, qr, isNewLogin, receivedPendingNotifications, isOnline }) => {})
sock.ev.on('creds.update', (update) => {})
sock.ev.on('messaging-history.set', ({ chats, contacts, messages, isLatest }) => {})
sock.ev.on('chats.upsert', (chats) => {})
sock.ev.on('chats.update', (updates) => {})
sock.ev.on('chats.delete', (jids) => {})
sock.ev.on('contacts.upsert', (contacts) => {})
sock.ev.on('contacts.update', (updates) => {})
sock.ev.on('messages.upsert', ({ messages, type }) => {})
sock.ev.on('messages.update', (updates) => {})
sock.ev.on('messages.delete', (keys) => {})
sock.ev.on('messages.reaction', (reactions) => {})
sock.ev.on('message-receipt.update', (updates) => {})
sock.ev.on('groups.update', (updates) => {})
sock.ev.on('group-participants.update', (update) => {})
sock.ev.on('group.join-request', (update) => {})
sock.ev.on('call', (calls) => {})
sock.ev.on('labels.edit', (label) => {})
sock.ev.on('labels.associations', ({ associated, label, type }) => {})
sock.ev.on('newsletter.update', (updates) => {})
sock.ev.on('newsletter.follow', (jid) => {})
sock.ev.on('newsletter.unfollow', (jid) => {})
sock.ev.on('settings.update', ({ isAutoEmojiEnabled, isReadReceiptsEnabled, ... }) => {})
```

---

## 🔧 Utility Exports

```js
import {
  // Auth
  useMultiFileAuthState,
  makeCacheableSignalKeyStore,
  initAuthCreds,
  BufferJSON,
  fetchLatestBaileysVersion,

  // RoseDB / security / helpers (v1.0.2)
  useRoseDBAuthState,
  createRoseDBStore,
  createMultiSessionManager,
  ConnectionSecurityGuard,
  MessageSecurityGuard,
  ResourceQuotaGuard,
  attachStealthGuard,
  makeHelper,
  createSocketCaller,

  // Code tokenization
  tokenizeCode,
  tokenizeCodeV2,
  CodeHighlightType,
  RichSubMessageType,

  // Rich message generators
  generateTableContent,
  generateTableContentV2,
  toTableMetadataV2,
  generateListContent,
  generateCodeBlockContent,
  generateCodeBlockContentV2,
  generateLinkContent,
  generateLinkContentV2,
  generateRichMessageContent,
  generateLatexContent,
  generateLatexImageContent,
  generateLatexInlineImageContent,
  generateUnifiedResponseContent,
  captureUnifiedResponse,

  // Rich message builders
  buildRichContextInfo,
  buildBotForwardedMessage,

  // Sticker pack helper
  makeStickerPack,

  // Media processing helpers
  transcodeAudioToOggOpus,
  compressImageIfNeeded,
  compressVideoIfNeeded,

  // Language keyword sets
  JS_KEYWORDS,
  PYTHON_KEYWORDS,
  GO_KEYWORDS,
  LUA_KEYWORDS,
  BASH_KEYWORDS,
  LANGUAGE_KEYWORDS,

  // Crypto
  Curve,
  signedKeyPair,
  aesEncryptGCM,
  aesDecryptGCM,

  // JID utilities
  jidEncode,
  jidDecode,
  jidNormalizedUser,
  areJidsSameUser,
  isJidGroup,
  isJidNewsletter,
  isLidUser,
  isPnUser,
  isJidBot,
  isJidMetaAI,
  isJidBroadcast,
  isJidStatusBroadcast,

  // Connection
  DisconnectReason,
  Browsers,

  // Dugong (advanced message types)
  Dugong,

  // Types
  WASocket,
} from "kurosaki-baileys";
```

> [!NOTE]
> In this build, some advanced helper typings may appear first in `lib/Socket/messages-send.d.ts` before they are reflected everywhere else in aggregated socket declarations. If your editor autocomplete lags behind runtime behavior, inspect `lib/Socket/messages-send.js` and `lib/Utils/rich-messages.d.ts` for the most complete helper surface.

---

## 🏗️ Building This Package

This repository ships compiled files, but it still includes the build script used to emit/update `lib/`.

```bash
npm install
npm run build
```

What the build does:

- runs TypeScript with `tsconfig.build.json`
- emits JavaScript and declaration files into `lib/`
- runs `tsc-esm-fix` so generated ESM imports resolve cleanly

Important build notes:

- `tsconfig.json` is authoring-oriented and uses `noEmit: true`
- `tsconfig.build.json` flips emit back on and excludes test files
- published package files are limited to `lib/**/*` and `WAProto/**/*`

### Running Tests

```bash
npm install
npm test
```

This runs the smoke tests in `test/` using Node's built-in test runner (`node --test`) — no extra test framework dependency required. Currently covers the interactive message builders (`Button`, `ButtonV2`, `Carousel`); the `Carousel` test stubs the media-upload path so it runs without `sharp`, `ffmpeg`, or network access.

---

## 🔀 Differences from Official Baileys

| Area                 | Official Baileys v7 | kurosaki-baileys                            |
| -------------------- | ------------------- | ---------------------------------------- |
| Interactive messages | No native support   | Full support via Dugong                  |
| Album messages       | Not supported       | Multi-media albums                       |
| AI Rich Response     | Not available       | Table, code block, rich text             |
| Table V1             | Not available       | Basic table with headers                 |
| Table V2             | Not available       | Unified response + GenATableUXPrimitive  |
| Code Block V1        | Not available       | Syntax highlighting (JS/TS/Python)       |
| Code Block V2        | Not available       | Unified response + 6 languages           |
| Link Message         | Not available       | Inline embeds + citations + verification |
| Business nodes       | Manual injection    | Auto-inject on relay                     |
| Newsletter extras    | Basic only          | Auto-follow, bulk follow, URL resolve    |
| Button detection     | Not available       | `getButtonType()` auto-detect            |
| Payment messages     | Not supported       | Full support                             |
| Event messages       | Basic               | Enhanced all fields                      |
| Status mentions      | Not available       | `sendStatusMention()` / `sendStatusMentions()` |
| Product messages     | Not supported       | Catalog + buttons                        |
| LID support          | Basic               | Full LID↔PN mapping + session migration  |
| Identity changes     | No handling         | Debounced session refresh                |
| Message retry        | Basic               | `MessageRetryManager` with cache         |
| Auth storage         | JSON files          | + encrypted RoseDB, SQLite, single-file  |
| Multi-session        | Manual              | `createMultiSessionManager()`            |
| Security guards      | Not available       | Connection / message / quota guards      |

---

## 🤝 Contributing

1. Fork this repo
2. Create a branch (`git checkout -b feature/name`)
3. Commit changes (`git commit -m 'feat: add feature'`)
4. Run `npm test` and make sure it passes (see [Running Tests](#running-tests))
5. Push to branch (`git push origin feature/name`)
6. Open a Pull Request

---

## 🙏 Credits

`kurosaki-baileys` is built on top of [WhiskeySockets/Baileys](https://github.com/WhiskeySockets/Baileys), the open-source WhatsApp Web API library. This package is a modded/rebranded distribution with additional features (interactive messages, VoIP, AI Rich responses, RoseDB auth, security guards, and more) layered on top of that core.

### Ported from other projects

| Project | Author | What was used |
| ------- | ------ | ------------- |
| [itsliaaa/baileys](https://github.com/itsliaaa/baileys) (`@itsliaaa/baileys` 0.5.x) | [Lia Wynn](https://github.com/itsliaaa) | AI sticker (`genai_sticker`), media host fix, newsletter upload params, WebSocket close detail |
| [@blckrose/baileys](https://www.npmjs.com/package/@blckrose/baileys) | blckrose | RoseDB auth, multi-session, security guards, Stealth Guard, helper, caller |

Big thanks to Lia Wynn for the original work. Both projects are MIT licensed; their copyright notices are kept in [LICENSE](LICENSE).

## 📄 License

MIT © [Kaze](https://github.com/kazehayadev01)

> [!CAUTION]
> This library is for **educational purposes**. Ensure compliance with WhatsApp Terms of Service.

---

<div align="center">

**Made with ♥ by Kaze**

[⭐ Star this repo](https://github.com/kazehayadev01/kurosaki-baileys) · [🐛 Report a bug](https://github.com/kazehayadev01/kurosaki-baileys/issues) · [📜 Changelog](CHANGELOG.md)

</div>

---

## Memperbarui Versi WhatsApp Web

Di-port dari elaina-baileys. Butuh akses internet ke `web.whatsapp.com`.

```bash
npm run wa:update            # laporan saja: ambil revisi hidup, bandingkan dengan WAProto
npm run wa:update -- --apply # naikkan revisi yang dipaku (hanya jika kesimpulannya bump dan encoder lulus)
```

Revisi dipaku di dua tempat: `FALLBACK_VERSION` di `lib/Defaults/index.js` dan `baileysVersion` di `lib/Utils/generics.js`. Saat boot, versi live tetap diambil otomatis; nilai yang dipaku hanya cadangan.

Kesimpulan laporan: `no-change`, `bump-only`, `bump-and-review`, `needs-work` (ada field protobuf yang belum ada di `WAProto`), `blocked` (encoder round-trip gagal).

Perintah pendukung: `npm run wa:diff -- <lama> <baru>`, `npm run check:proto`, `npm run verify:proto`, `npm run fetch:bundle`.

---

## Sesi di Database (PostgreSQL, MySQL, MongoDB, Redis, NekoDB)

Di-port dari elaina-baileys. Driver dipasang sendiri sesuai kebutuhan (peer dependency opsional): `pg`, `mysql2`, `mongodb`, `ioredis`, `@nekodb/client`.

```js
import { usePostgresAuthState, useMySQLAuthState, useMongoAuthState, useRedisAuthState, useNekoDBAuth } from "kurosaki-baileys";

const { state, saveCreds, clearAuth, close } = await usePostgresAuthState({
  connectionString: process.env.DATABASE_URL, // atau { pool } / { config }
  session: "bot1",        // beberapa sesi dalam satu tabel
  table: "baileys_auth",  // opsional
});
const sock = makeWASocket({ auth: state });
sock.ev.on("creds.update", saveCreds);
```

`useMySQLAuthState`, `useMongoAuthState`, dan `useRedisAuthState` mengikuti pola yang sama (lihat opsi di `lib/Utils/*.d.ts`). `useNekoDBAuth(db, collectionName = "baileys_kurosaki_auth")` memakai koleksi bernama itu. Store sendiri bisa dibuat lewat `makeAuthStateFromStore`.
