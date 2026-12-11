import test from 'node:test'
import assert from 'node:assert/strict'

const {
    readRichMessage, decodeAIRich, decodeBloksWidget, BLOKS_A2UI_TYPE,
    verifyBotSignature, verifyRichResponseSignature, readSignedRichResponse, forwardRichResponse,
    loadBotSignatureRoot, constructSignaturePayload, isParsableCertificateChain,
    multipleResponseSection, addonActionSection, AddonActionType, customSection
} = await import('../lib/index.js')

const unified = (obj) => Buffer.from(JSON.stringify(obj)).toString('base64')
const richMsg = (obj) => ({ message: { richResponseMessage: { unifiedResponse: { data: unified(obj) }, submessages: [] } } })

test('readRichMessage: pesan biasa dan input aneh -> null', () => {
    assert.equal(readRichMessage(null), null)
    assert.equal(readRichMessage({ message: { conversation: 'halo' } }), null)
})

test('readRichMessage: interactive native flow', () => {
    const r = readRichMessage({ message: { interactiveMessage: {
        body: { text: 'isi' }, footer: { text: 'kaki' }, header: { title: 'judul' },
        nativeFlowMessage: { buttons: [{ name: 'quick_reply', buttonParamsJson: '{"id":"1"}' }, { name: 'x', buttonParamsJson: '{bad' }] }
    } } })
    assert.equal(r.kind, 'interactive')
    assert.equal(r.text, 'isi\nkaki')
    assert.equal(r.title, 'judul')
    assert.deepEqual(r.buttons, [{ name: 'quick_reply', params: { id: '1' } }, { name: 'x', params: null }])
})

test('readRichMessage + decodeAIRich: rich response', () => {
    const msg = richMsg({
        response_id: 'abc',
        sections: [{ view_model: { __typename: 'GenAISingleLayoutViewModel', primitive: { __typename: 'GenAIMarkdownTextUXPrimitive', text: 'halo' } } }]
    })
    const rich = decodeAIRich(msg)
    assert.equal(rich.responseId, 'abc')
    assert.deepEqual(rich.typenames, ['GenAIMarkdownTextUXPrimitive'])
    const r = readRichMessage(msg)
    assert.equal(r.kind, 'airich')
    assert.equal(r.text, 'halo')
    assert.equal(r.responseId, 'abc')
})

test('decodeBloksWidget + readRichMessage a2ui', () => {
    const msg = { message: { interactiveMessage: { bloksWidget: {
        type: BLOKS_A2UI_TYPE, uuid: 'u', fallback: 'fb',
        data: JSON.stringify({ createSurface: { surfaceId: 's', components: [{ component: 'Text', text: 'hai' }] } })
    } } } }
    assert.equal(decodeBloksWidget(msg).uuid, 'u')
    const r = readRichMessage(msg)
    assert.equal(r.kind, 'a2ui')
    assert.equal(r.text, 'hai')
    assert.equal(r.a2ui.surfaceId, 's')
})

test('bot-signature: root cert, payload, dan penolakan input tidak valid', () => {
    assert.equal(loadBotSignatureRoot().subject.includes('Meta WA Feature Root CA'), true)
    assert.equal(constructSignaturePayload({ botFbid: '123', messageDigest: Buffer.from('x') }).toString(), '1123x')
    assert.equal(isParsableCertificateChain([Buffer.from('bukan sertifikat')]), false)
    assert.equal(isParsableCertificateChain([]), false)
    assert.equal(verifyBotSignature({}).status, 'failed')
    const proof = { version: 1, signature: Buffer.from('s'), certificateChain: [Buffer.from('bukan sertifikat')] }
    const out = verifyBotSignature({ botJid: '1@bot', unifiedResponseBytes: Buffer.from('d'), proof })
    assert.equal(out.status, 'failed')
    assert.match(out.reason, /did not parse/)
})

test('verifyRichResponseSignature: bukan rich response / tanpa proof -> failed', () => {
    assert.equal(verifyRichResponseSignature({ message: { conversation: 'x' } }).status, 'failed')
    const msg = richMsg({ sections: [] })
    assert.equal(readSignedRichResponse(msg).hasProof, false)
    assert.equal(verifyRichResponseSignature(msg).status, 'failed')
})

test('forwardRichResponse: relay dengan wrapper dan quoted', async () => {
    const sent = []
    const sock = { relayMessage: async (jid, message, opts) => { sent.push({ jid, message, opts }) } }
    const built = await forwardRichResponse(sock, '123@s.whatsapp.net', richMsg({ sections: [] }), { messageId: 'MID1' })
    assert.equal(sent.length, 1)
    assert.equal(sent[0].opts.messageId, built.key.id)
    assert.ok(sent[0].message.botForwardedMessage.message.richResponseMessage)
    await assert.rejects(() => forwardRichResponse(sock, 'x@s.whatsapp.net', { message: { conversation: 'x' } }), TypeError)
})

test('section builder: multipleResponse pakai field responses, addonAction validasi', () => {
    const items = [customSection('GenAITestPrimitive', { a: 1 })]
    const s = multipleResponseSection(items)
    assert.equal(s.view_model.responses, items)
    assert.equal(s.view_model.primitives, undefined)
    assert.throws(() => addonActionSection([], { actionType: AddonActionType.SEND_TO_CHAT }), TypeError)
    assert.throws(() => addonActionSection(items, { actionType: 'NOPE' }), TypeError)
    assert.throws(() => customSection(''), TypeError)
})

// --- AIRich: signature asli dipertahankan hanya selama pesan yang di-load tidak diubah ---
const { AIRich, BOT_SIGNATURE_ROOT_CERTIFICATE } = await import('../lib/index.js')
const { X509Certificate } = await import('node:crypto')

const signedMessage = () => {
    const chain = [new X509Certificate(BOT_SIGNATURE_ROOT_CERTIFICATE).raw]
    const sections = [{ view_model: { __typename: 'GenAISingleLayoutViewModel', primitive: { __typename: 'GenAIMarkdownTextUXPrimitive', text: 'asli' } } }]
    // sengaja dengan spasi/urutan yang tidak akan sama dengan hasil stringifyEscaped, supaya terbukti byte aslinya yang dikirim
    const bytes = Buffer.from(JSON.stringify({ response_id: 'r-asli', sections }, null, 1))
    return {
        bytes,
        message: {
            messageContextInfo: { botMetadata: { botResponseId: 'bot-asli', verificationMetadata: { proofs: [{ version: 1, useCase: 1, signature: Buffer.from('sig'), certificateChain: chain }] } } },
            botForwardedMessage: { message: { richResponseMessage: { unifiedResponse: { data: bytes }, submessages: [] } } }
        }
    }
}

test('AIRich: pesan bertanda tangan asli tidak diubah -> bytes dan proof asli dikirim ulang', async () => {
    const { bytes, message } = signedMessage()
    const rich = new AIRich({}).loadFrom({ message })
    assert.equal(rich.isSignaturePreserved, true)
    const built = await rich.build('1@s.whatsapp.net')
    assert.equal(built.aiVerification, 'preserved')
    const sent = built.message.botForwardedMessage.message.richResponseMessage.unifiedResponse.data
    assert.ok(Buffer.from(sent).equals(bytes))
    assert.equal(built.message.messageContextInfo.botMetadata.botResponseId, 'bot-asli')
    const [sentProof] = built.message.messageContextInfo.botMetadata.verificationMetadata.proofs
    const [origProof] = message.messageContextInfo.botMetadata.verificationMetadata.proofs
    assert.ok(Buffer.from(sentProof.signature).equals(origProof.signature))
    assert.ok(Buffer.from(sentProof.certificateChain[0]).equals(origProof.certificateChain[0]))
})

test('AIRich: setelah diubah, signature asli dibuang dan payload dibangun ulang', async () => {
    const { bytes, message } = signedMessage()
    const rich = new AIRich({}).loadFrom({ message })
    rich.addText('tambahan')
    const built = await rich.build('1@s.whatsapp.net')
    assert.equal(built.aiVerification, 'placeholder')
    const sent = built.message.botForwardedMessage.message.richResponseMessage.unifiedResponse.data
    assert.ok(!Buffer.from(sent).equals(bytes))
    assert.notDeepEqual(built.message.messageContextInfo.botMetadata.verificationMetadata, message.messageContextInfo.botMetadata.verificationMetadata)
})

test('AIRich: proof tanpa rantai sertifikat valid tidak dianggap asli', () => {
    const { message } = signedMessage()
    message.messageContextInfo.botMetadata.verificationMetadata.proofs[0].certificateChain = [Buffer.from('palsu')]
    assert.equal(new AIRich({}).loadFrom({ message }).isSignaturePreserved, false)
})

// --- footer sections, embedded screens, response meta ---
const { footerActionSection, FooterActionType, embeddedScreen, embeddedTab, EMBEDDED_SCREEN_TABBED_TYPENAME } = await import('../lib/index.js')
const decodeUnified = (built) => JSON.parse(Buffer.from(built.message.botForwardedMessage.message.richResponseMessage.unifiedResponse.data, 'base64').toString('utf8'))

test('extras: footerActionSection dan embeddedScreen memvalidasi input', () => {
    assert.throws(() => footerActionSection('NOPE'), TypeError)
    const f = footerActionSection(FooterActionType.COPY_LINK, { buttonText: 'Salin', url: 'https://x.y' })
    assert.equal(f.view_model.primitive.cta_type, 'COPY_LINK')
    assert.equal(f.view_model.primitive.cta_url, 'https://x.y')
    const screen = embeddedScreen({ id: 's1', title: 'T', tabs: [embeddedTab({ id: 't1', sections: [] })] })
    assert.equal(screen.content[0].__typename, EMBEDDED_SCREEN_TABBED_TYPENAME)
    assert.equal(screen.poll_id, undefined)
    assert.throws(() => embeddedScreen({ content: 'x' }), TypeError)
})

test('AIRich: footer section, embedded screen dan response meta masuk unified response', async () => {
    const rich = new AIRich({}).addText('halo')
    rich.addFooterSection(footerActionSection(FooterActionType.COPY_LINK, { buttonText: 'Salin' }))
    rich.addEmbeddedScreen(embeddedScreen({ id: 's1', title: 'T' }))
    rich.setResponseMeta({ surface: 'chat' })
    rich.setBotMetadata({ invokedBotJid: '1@bot' })
    assert.throws(() => rich.addFooterSection([]), Error)
    const built = await rich.build('1@s.whatsapp.net')
    const u = decodeUnified(built)
    assert.equal(u.footer_sections.length, 1)
    assert.equal(u.embedded_screens[0].id, 's1')
    assert.equal(u.surface, 'chat')
    assert.equal(built.message.messageContextInfo.botMetadata.invokedBotJid, '1@bot')
    const plain = decodeUnified(await new AIRich({}).addText('x').build('1@s.whatsapp.net'))
    assert.equal('footer_sections' in plain, false)
    assert.equal('embedded_screens' in plain, false)
})

test('AIRich: footer/embedded asli ikut ter-load; menambah footer membuang signature', async () => {
    const chain = [new X509Certificate(BOT_SIGNATURE_ROOT_CERTIFICATE).raw]
    const section = { view_model: { __typename: 'GenAISingleLayoutViewModel', primitive: { __typename: 'GenAIMarkdownTextUXPrimitive', text: 'a' } } }
    const bytes = Buffer.from(JSON.stringify({ response_id: 'r', sections: [section], embedded_screens: [{ id: 'e1' }] }, null, 1))
    const message = {
        messageContextInfo: { botMetadata: { verificationMetadata: { proofs: [{ version: 1, useCase: 1, signature: Buffer.from('s'), certificateChain: chain }] } } },
        botForwardedMessage: { message: { richResponseMessage: { unifiedResponse: { data: bytes }, submessages: [] } } }
    }
    const same = await new AIRich({}).loadFrom({ message }).build('1@s.whatsapp.net')
    assert.equal(same.aiVerification, 'preserved')
    const changed = new AIRich({}).loadFrom({ message })
    changed.addFooterSection(footerActionSection(FooterActionType.COPY_LINK))
    const built = await changed.build('1@s.whatsapp.net')
    assert.equal(built.aiVerification, 'placeholder')
    const u = decodeUnified(built)
    assert.equal(u.embedded_screens[0].id, 'e1')
    assert.equal(u.footer_sections.length, 1)
})

// --- HTML app helpers ---
const {
    checkHtmlApp, wireBytes, htmlSection, htmlMedia, dataUri, lockHeight, autoHeight, scrollControls,
    sendHtmlApp, sendHtmlDocument, sendHtmlArtifact, botSourcesMetadata, SourceProvider, AI_RICH_HTML_PRIMITIVE
} = await import('../lib/index.js')

test('checkHtmlApp: pesan yang aman lolos, API yang tidak jalan di WebView ditandai', () => {
    assert.equal(checkHtmlApp('<body style="height:200px"><p>halo</p></body>', { height: 200 }).ok, true)
    const bad = checkHtmlApp('<img src="https://x.y/a.png"><script>fetch("/a");localStorage.x=1;setInterval(f,10)</script>', { height: 100 })
    assert.equal(bad.ok, false)
    assert.ok(bad.problems.some((p) => /remote subresource/.test(p)))
    assert.ok(bad.problems.some((p) => /fetch/.test(p)))
    assert.ok(bad.problems.some((p) => /localStorage/.test(p)))
    assert.ok(bad.problems.some((p) => /timer loop/.test(p)))
    assert.equal(checkHtmlApp('x'.repeat(1024 * 1024)).ok, false)
    assert.ok(wireBytes('é') > Buffer.byteLength('é'))
    assert.throws(() => checkHtmlApp(1), TypeError)
})

test('html helpers: validasi input dan bentuk section', () => {
    assert.throws(() => htmlSection(' '), TypeError)
    const s = htmlSection('<p>x</p>', { height: 120, trustedSources: ['a'] })
    assert.equal(s.view_model.primitive.__typename, AI_RICH_HTML_PRIMITIVE)
    assert.ok(s.view_model.primitive.payload.startsWith(lockHeight(120)))
    assert.deepEqual(s.view_model.primitive.trusted_sources, ['a'])
    assert.throws(() => lockHeight(0), TypeError)
    assert.throws(() => autoHeight({ min: 10, max: 5 }), TypeError)
    assert.throws(() => scrollControls({ side: 'top' }), TypeError)
    assert.throws(() => dataUri(Buffer.alloc(0), 'video/mp4'), TypeError)
    assert.throws(() => htmlMedia(Buffer.from('a'), { mimetype: 'video/mp4', id: '1bad' }), TypeError)
    assert.throws(() => htmlMedia(Buffer.from('a'), { mimetype: 'video/mp4', tag: 'script' }), TypeError)
    const m = htmlMedia(Buffer.from('a'), { mimetype: 'audio/mpeg', tag: 'audio', label: '<b>' })
    assert.ok(m.includes('&lt;b&gt;'))
})

test('sendHtmlApp: relay, guard dan validasi', async () => {
    const warns = []
    const sent = []
    const sock = { logger: { warn: (_o, m) => warns.push(m) }, relayMessage: async (jid, message, o) => { sent.push({ jid, message, o }) } }
    const out = await sendHtmlApp(sock, '1@s.whatsapp.net', '<p>halo</p>', { height: 100, title: 'T', label: 'lihat' })
    assert.equal(sent.length, 1)
    assert.equal(out.key.remoteJid, '1@s.whatsapp.net')
    assert.ok(decodeUnified(out).sections[0].view_model.primitive.payload.includes('<p>halo</p>'))
    await assert.rejects(() => sendHtmlApp(sock, '1@s.whatsapp.net', '<script>fetch("/a")</script>', { height: 100, guard: true }), TypeError)
    await sendHtmlApp(sock, '1@s.whatsapp.net', '<script>fetch("/a")</script>', { height: 100 })
    assert.ok(warns.length > 0)
    await assert.rejects(() => sendHtmlApp(sock, '1@s.whatsapp.net', '<p/>', { height: 1, autoHeight: true }), TypeError)
    await assert.rejects(() => sendHtmlApp(null, 'x', '<p/>'), TypeError)
})

test('sendHtmlDocument dan sendHtmlArtifact', async () => {
    const calls = []
    const sock = { sendMessage: async (jid, c) => { calls.push(c); return { ok: 1 } }, waUploadToServer: async () => ({}), relayMessage: async () => {} }
    await sendHtmlDocument(sock, 'x@s.whatsapp.net', '<p>a</p>', { caption: 'c' })
    assert.equal(calls[0].mimetype, 'text/html')
    assert.equal(calls[0].fileName, 'app.html')
    await assert.rejects(() => sendHtmlDocument(sock, 'x', '<p/>', { fileName: 'a.txt' }), TypeError)
    const { message, mediaId } = await sendHtmlArtifact(sock, 'x@s.whatsapp.net', '<p>a</p>', { title: 'App' })
    assert.ok(mediaId)
    assert.ok(message.message.messageContextInfo.botMetadata.unifiedResponseMutation.mediaDetailsMetadataList[0].id === mediaId)
    assert.equal(decodeUnified(message).sections[0].view_model.primitive.__typename, 'GenAIFilePrimitive')
})

test('botSourcesMetadata', () => {
    assert.throws(() => botSourcesMetadata([]), TypeError)
    assert.throws(() => botSourcesMetadata([{}]), TypeError)
    const r = botSourcesMetadata([{ url: 'https://a.b', title: 'A' }])
    assert.equal(r.sources[0].provider, SourceProvider.OTHER)
    assert.equal(r.sources[0].citationNumber, 1)
})
