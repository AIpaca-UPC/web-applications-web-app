/**
 * The person of the open session, as the platform reported them when they signed in.
 *
 * Identity & Access Management answers who signed in; what they are — a tutor or a driver —
 * is a question about a person, and it is answered by Profiles & Relationship Management.
 * The account carries both because the session is where the two meet.
 */
export class AuthenticatedUser {
    /**
     * @param {Object} [data] - Values of the session.
     * @param {?number|string} [data.id] - Identifier of the account.
     * @param {string} [data.username] - Name the person signs in with.
     * @param {?number|string} [data.profileId] - Profile tied to the account, when it has one.
     * @param {?string} [data.fullName] - Name of the person.
     * @param {?string} [data.profileType] - Role of the person, as TUTOR or DRIVER.
     */
    constructor({
                    id = null,
                    username = '',
                    profileId = null,
                    fullName = null,
                    profileType = null,
                } = {}) {
        this.id = id === null ? null : String(id)
        this.username = username
        this.profileId = profileId === null ? null : String(profileId)
        this.fullName = fullName
        this.profileType = profileType
    }

    /** Whether the account has a profile, and therefore a role to present. */
    get hasProfile() {
        return this.profileId !== null && this.profileType !== null
    }

    /** The name to greet the person with. */
    get displayName() {
        return this.fullName || this.username
    }
}