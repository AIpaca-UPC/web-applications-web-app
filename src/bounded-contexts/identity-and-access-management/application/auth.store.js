import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { IamApi } from '../infrastructure/iam-api.js'
import { AuthenticatedUserAssembler } from '../infrastructure/authenticated-user.assembler.js'
import { AuthenticatedUser } from '../domain/model/authenticated-user.js'
import { ProfilesContextFacade } from '../infrastructure/profiles-context-facade.js'
import { setAccessToken } from '@/shared/application/access-token.js'
import accessProfileStore from '@/shared/application/access-profile.store.js'

const SESSION_STORAGE_KEY = 'rumbo.session-user'

const iamApi = new IamApi()

/**
 * Reads the person of a session opened before a page reload.
 *
 * @returns {?AuthenticatedUser} The person, or null when no session is open.
 */
function readStoredUser() {
    try {
        const stored = window.sessionStorage.getItem(SESSION_STORAGE_KEY)
        return stored ? new AuthenticatedUser(JSON.parse(stored)) : null
    } catch {
        return null
    }
}

/**
 * Application service store holding the open session.
 *
 * Signing in is the one place where the two halves of a person meet: Identity & Access
 * Management says who they are, and the profile that comes back says what they are. The
 * role is then handed to the access profile the application already routes by, so nothing
 * else in the interface has to learn that the platform now authenticates.
 */
const authStore = defineStore('auth', () => {
    /** @type {import('vue').Ref<?AuthenticatedUser>} */
    const user = ref(readStoredUser())

    /** @type {import('vue').Ref<boolean>} Whether a request to the platform is in flight. */
    const working = ref(false)

    /** @type {import('vue').Ref<?string>} Why the last attempt was refused. */
    const error = ref(null)

    const isAuthenticated = computed(() => user.value !== null)
    const displayName = computed(() => user.value?.displayName ?? '')

    /**
     * Keeps the session so a page reload does not send the person back to the access screen.
     */
    function persist() {
        try {
            if (user.value) {
                window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user.value))
            } else {
                window.sessionStorage.removeItem(SESSION_STORAGE_KEY)
            }
        } catch {
            // Storage may be unavailable; the session then lasts until the page is reloaded.
        }
    }

    /**
     * Hands the role of the session to the access profile the application routes by.
     *
     * The role is selected before the person, because selecting a role forgets the person:
     * a driver profile is not a tutor profile, and carrying one across would show a tutor
     * the children of somebody else.
     */
    function adoptProfile() {
        const accessProfile = accessProfileStore()

        if (!user.value?.hasProfile) {
            accessProfile.clearProfile()
            return false
        }

        accessProfile.selectRole(user.value.profileType)
        accessProfile.selectProfile(user.value.profileId)
        return true
    }

    /**
     * Signs in and opens the session.
     *
     * @param {string} username - Name the person signs in with.
     * @param {string} password - Password in clear text; it travels over HTTPS and is never kept.
     * @returns {Promise<boolean>} Whether the session was opened.
     */
    async function signIn(username, password) {
        working.value = true
        error.value = null

        try {
            const resource = await iamApi.signIn({ username, password })

            setAccessToken(resource.token)
            user.value = AuthenticatedUserAssembler.toEntityFromResource(resource)
            persist()

            // An account without a profile is authenticated but has no experience to open,
            // so the session is closed again rather than left half open.
            if (!adoptProfile()) {
                await signOut()
                error.value = 'noProfile'
                return false
            }

            return true
        } catch (caught) {
            error.value = caught?.response?.status === 401 ? 'invalidCredentials' : 'unavailable'
            return false
        } finally {
            working.value = false
        }
    }

    /**
     * Registers a person and opens their session.
     *
     * Three steps, in this order: Identity & Access Management creates the account, Profiles
     * records who its owner is, and the session opens. The order matters because a profile
     * points at an account, so the account has to exist first; and the session opens last,
     * because signing in without a profile would be refused.
     *
     * @param {Object} registration - What the person typed.
     * @param {string} registration.username - Name they will sign in with.
     * @param {string} registration.password - Password in clear text, at least 8 characters.
     * @param {string} registration.firstName - First name.
     * @param {string} registration.lastName - Last name.
     * @param {string} registration.phoneNumber - Mobile number, nine digits.
     * @param {'TUTOR'|'DRIVER'} registration.profileType - Role in the service.
     * @returns {Promise<boolean>} Whether the session was opened.
     */
    async function register(registration) {
        const { username, password, ...person } = registration
        working.value = true
        error.value = null

        let account
        try {
            account = await iamApi.signUp({ username, password })
        } catch (caught) {
            const status = caught?.response?.status
            error.value = status === 409 ? 'usernameTaken' : status === 400 ? 'invalidData' : 'unavailable'
            working.value = false
            return false
        }

        try {
            await ProfilesContextFacade.createProfileFor(account.id, person)
        } catch {
            // The account exists but its owner is not recorded. Saying so is more useful than
            // a generic failure: the person knows their username is taken by themselves.
            error.value = 'profileFailed'
            working.value = false
            return false
        }

        working.value = false
        return signIn(username, password)
    }

    /** Closes the session and returns the application to the access screen. */
    async function signOut() {
        setAccessToken(null)
        user.value = null
        persist()
        accessProfileStore().clearProfile()
    }

    return {
        user,
        working,
        error,
        isAuthenticated,
        displayName,
        signIn,
        register,
        signOut,
    }
})

export default authStore