const TOKEN_STORAGE_KEY = 'rumbo.access-token'

/**
 * Reads the token kept for this tab.
 *
 * @returns {?string} The stored token, or null when there is none.
 */
function readStored() {
    try {
        return window.sessionStorage.getItem(TOKEN_STORAGE_KEY) || null
    } catch {
        return null
    }
}

/** @type {?string} The token of the open session. */
let accessToken = readStored()

/**
 * Holds the session token for every gateway of the application.
 *
 * It lives outside the stores on purpose: the shared HTTP client needs the token when a
 * request leaves, which may happen before Pinia is active, and importing a store from the
 * client would tie the infrastructure of every bounded context to one of them.
 *
 * The token is kept in session storage and not in local storage: it is a credential, so
 * closing the tab ends the session rather than leaving it open on a shared computer.
 *
 * @param {?string} token - The token issued by the platform, or null to forget it.
 */
export function setAccessToken(token) {
    accessToken = token || null
    try {
        if (accessToken) window.sessionStorage.setItem(TOKEN_STORAGE_KEY, accessToken)
        else window.sessionStorage.removeItem(TOKEN_STORAGE_KEY)
    } catch {
        // Storage may be unavailable in private browsing; the session then lasts in memory only.
    }
}

/**
 * Returns the token of the open session.
 *
 * @returns {?string} The token, or null when nobody is signed in.
 */
export function getAccessToken() {
    return accessToken
}