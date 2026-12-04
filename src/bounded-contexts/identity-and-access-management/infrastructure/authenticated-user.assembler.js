import { AuthenticatedUser } from '../domain/model/authenticated-user.js'

/**
 * Maps the response of a sign-in to the session the application holds.
 *
 * @class AuthenticatedUserAssembler
 */
export class AuthenticatedUserAssembler {
    /**
     * @param {Object} resource - Authenticated user resource from the API.
     * @returns {AuthenticatedUser} The person of the open session.
     */
    static toEntityFromResource(resource) {
        return new AuthenticatedUser({ ...resource })
    }
}