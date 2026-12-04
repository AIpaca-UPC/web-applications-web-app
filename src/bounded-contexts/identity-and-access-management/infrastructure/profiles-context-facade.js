import { ProfilesApi } from '@/bounded-contexts/profiles-and-relationship-management/infrastructure/profiles-api.js'

const profilesApi = new ProfilesApi()

/**
 * Anti-corruption layer between Identity & Access Management and Profiles & Relationship
 * Management.
 *
 * Registering a person touches two contexts: this one creates the account they sign in with,
 * and Profiles records who they are. This context never imports the other's stores or
 * entities; it asks for exactly one thing through this facade, in plain values, so a change
 * on the Profiles side reaches this file and nothing else here.
 *
 * @class ProfilesContextFacade
 */
export class ProfilesContextFacade {
    /**
     * Records who the owner of a new account is.
     *
     * @param {number} accountId - Identifier of the account just created.
     * @param {Object} person - Who they are.
     * @param {string} person.firstName - First name.
     * @param {string} person.lastName - Last name.
     * @param {string} person.phoneNumber - Mobile number, nine digits.
     * @param {'TUTOR'|'DRIVER'} person.profileType - Role in the service.
     * @returns {Promise<number>} Identifier of the profile created.
     */
    static async createProfileFor(accountId, { firstName, lastName, phoneNumber, profileType }) {
        const response = await profilesApi.createProfile({
            accountId,
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            phoneNumber: phoneNumber.trim(),
            profileType,
        })
        return response.data.id
    }
}
