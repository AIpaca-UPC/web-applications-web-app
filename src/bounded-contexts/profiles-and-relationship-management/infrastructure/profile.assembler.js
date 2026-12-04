import { Tutor } from '../domain/model/tutor.entity.js'
import { Driver } from '../domain/model/driver.entity.js'

/**
 * Allowed profile types returned by the API.
 * @readonly
 * @enum {string}
 */
export const ProfileType = Object.freeze({
    TUTOR: 'TUTOR',
    DRIVER: 'DRIVER',
})

/**
 * Maps profile resources to Tutor or Driver entities and vice versa,
 * using the profileType discriminator.
 *
 * This is the edge where the platform's wording is translated into this context's: the
 * platform sends one full name and writes the type as "Driver", while the domain here works
 * with a first and a last name and with TUTOR and DRIVER. Nothing past this class learns
 * that the two disagree.
 *
 * @class ProfileAssembler
 */
export class ProfileAssembler {
    /**
     * @param {Object} resource - Profile resource from the API.
     * @returns {Tutor|Driver} Profile entity.
     */
    static toEntityFromResource(resource) {
        const [firstName = '', ...lastNames] = String(resource.fullName ?? '').trim().split(/\s+/)
        const attributes = {
            ...resource,
            firstName: resource.firstName ?? firstName,
            lastName: resource.lastName ?? lastNames.join(' '),
            id: resource.id != null ? String(resource.id) : null,
            accountId: resource.accountId != null ? String(resource.accountId) : null,
        }
        return String(resource.profileType ?? '').toUpperCase() === ProfileType.DRIVER
            ? new Driver(attributes)
            : new Tutor(attributes)
    }

    /**
     * @param {import('axios').AxiosResponse} response - HTTP response with profile resources.
     * @returns {(Tutor|Driver)[]} Profile entities.
     */
    static toEntitiesFromResponse(response) {
        const data = response?.data ?? []
        const resources = Array.isArray(data) ? data : data.profiles ?? []
        return resources.map((resource) => this.toEntityFromResource(resource))
    }

    /**
     * Builds the payload sent to the API (id excluded: it goes in the URL).
     * @param {Tutor|Driver} entity - Profile entity.
     * @returns {Object} Profile resource.
     */
    static toResourceFromEntity(entity) {
        return {
            accountId: entity.accountId,
            firstName: entity.firstName,
            lastName: entity.lastName,
            phoneNumber: entity.phoneNumber,
            profileType: entity instanceof Driver ? ProfileType.DRIVER : ProfileType.TUTOR,
        }
    }
}