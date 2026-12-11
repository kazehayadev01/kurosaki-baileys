/* Ported from elaina-baileys (src/MessageBuilder/extras.js). Upstream notices: see LICENSE and NOTICE.md of @rexxhayanasi/elaina-baileys; the MessageBuilder watermark of Nixel applies. */
import { randomUUID } from 'crypto'
import { AIRich } from './message_builder.js'

export const FooterActionType = Object.freeze({
    OPEN_FULL_VIEW: 'OPEN_FULL_VIEW',
    DOWNLOAD_MEDIA: 'DOWNLOAD_MEDIA',
    GENERATE_IMAGE: 'GENERATE_IMAGE',
    CANCEL_REASONING: 'CANCEL_REASONING',
    UPGRADE_TO_SUBS: 'UPGRADE_TO_SUBS',
    COPY_LINK: 'COPY_LINK',
    REMIX_MEDIA: 'REMIX_MEDIA',
    USE_TEMPLATE: 'USE_TEMPLATE'
})

const trimEmpty = (object) => {
    for (const key of Object.keys(object)) {
        if (object[key] === undefined) {
            delete object[key]
        }
    }
    return object
}

export const EMBEDDED_SCREEN_PRESENTATION = Object.freeze({
    HALF_HEIGHT: 'HALF_HEIGHT',
    FULL_HEIGHT: 'FULL_HEIGHT'
})

export const EMBEDDED_SCREEN_TYPENAME = 'FOAUnifiedResponseEmbeddedScreen'
export const EMBEDDED_SCREEN_TABBED_TYPENAME = 'FOAEmbeddedScreenContentTabbed'
export const EMBEDDED_SCREEN_SINGLE_TYPENAME = 'FOAEmbeddedSingleScreen'
export const EMBEDDED_SCREEN_CONTEXTUAL_TYPENAME = 'GenAIEmbeddedContextualScreenContent'
export const EMBEDDED_SCREEN_TAB_TYPENAME = 'FOAUnifiedResponseTab'
export const AI_RICH_UNIFIED_RESPONSE_TYPENAME_APP = 'GenAIUnifiedResponse'
export const AI_RICH_NESTED_UNIFIED_RESPONSE_TYPENAME = 'GenAINestedUnifiedResponse'

const readTypename = (label, value) => {
    if (value === undefined) {
        return undefined
    }
    if (typeof value !== 'string' || value.trim() === '') {
        throw new TypeError(label + ' typename must be a non-empty string')
    }
    return value
}

export const embeddedTab = ({ id, header, tabHeader, sections = [], typename } = {}) => {
    if (!Array.isArray(sections)) {
        throw new TypeError('embeddedTab sections must be an array of sections')
    }
    return trimEmpty({
        __typename: readTypename('embeddedTab', typename),
        id: id ?? randomUUID(),
        header,
        tab_header: tabHeader,
        sections
    })
}

export const embeddedTabbedContent = (tabs, { typename = EMBEDDED_SCREEN_TABBED_TYPENAME } = {}) => {
    if (!Array.isArray(tabs)) {
        throw new TypeError('embeddedTabbedContent tabs must be an array of tabs')
    }
    return { __typename: readTypename('embeddedTabbedContent', typename), tabs }
}

export const AI_RICH_RESPONSE_KEYS = Object.freeze([
    'chunk_id', 'surface', 'product', 'thread_type', 'is_forwarded', 'is_optimistic', 'nested_responses'
])

export const embeddedScreen = ({ id, title, content, tabs, tabsTypename, typename, header, body, artifacts, steps, stepEntries, sources, pollId } = {}) => {
    if (content !== undefined && !Array.isArray(content)) {
        throw new TypeError('embeddedScreen content must be an array of sections')
    }
    if (tabs !== undefined && !Array.isArray(tabs)) {
        throw new TypeError('embeddedScreen tabs must be an array of tabs')
    }
    for (const [name, value] of [['artifacts', artifacts], ['steps', steps], ['stepEntries', stepEntries], ['sources', sources]]) {
        if (value !== undefined && !Array.isArray(value)) {
            throw new TypeError('embeddedScreen ' + name + ' must be an array')
        }
    }
    const entries = content === undefined ? [] : [...content]
    if (tabs !== undefined) {
        entries.push(embeddedTabbedContent(tabs, { typename: tabsTypename ?? EMBEDDED_SCREEN_TABBED_TYPENAME }))
    }
    return trimEmpty({
        __typename: readTypename('embeddedScreen', typename),
        id: id ?? randomUUID(),
        title: title === undefined ? undefined : String(title),
        content: entries.length ? entries : undefined,
        header,
        body,
        artifacts,
        steps,
        step_entries: stepEntries,
        sources,
        poll_id: pollId
    })
}


export const footerActionSection = (actionType, { buttonText = '', url } = {}) => {
    if (!Object.values(FooterActionType).includes(actionType)) {
        throw new TypeError('footerActionSection actionType must be one of ' + Object.values(FooterActionType).join(', '))
    }
    return AIRich.newLayout('Single', {
        cta_text: String(buttonText),
        cta_type: actionType,
        ...(url ? { cta_url: String(url) } : {}),
        __typename: 'GenAIFooterActionPrimitive'
    })
}

