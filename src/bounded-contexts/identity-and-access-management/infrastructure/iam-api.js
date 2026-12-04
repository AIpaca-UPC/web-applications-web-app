import { BaseApi } from '../../../shared/infrastructure/base-api.js'

const iamApiUrl = import.meta.env.VITE_IAM_API_BASE_URL
const authenticationPath =
    import.meta.env.VITE_IAM_AUTHENTICATION_ENDPOINT_PATH || '/api/v1/authentication'

/**
 * Infrastructure gateway for the Identity & Access Management bounded context.
 *
 * It is the only gateway that calls the platform without a session, because these are the
 * two doors that open one.
 *
 * @class IamApi
 * @extends BaseApi
 */
export class IamApi extends BaseApi {
    constructor() {
        super(iamApiUrl)
    }

    /**
     * Registers an account.
     *
     * @param {Object} resource - Username and password.
     * @returns {Promise<Object>} The account that was registered.
     */
    async signUp(resource) {
        const response = await this.http.post(`${authenticationPath}/sign-up`, resource)
        return response.data
    }

    /**
     * Signs in and obtains a session token.
     *
     * @param {Object} resource - Username and password.
     * @returns {Promise<Object>} The account, its token and its profile.
     */
    async signIn(resource) {
        const response = await this.http.post(`${authenticationPath}/sign-in`, resource)
        return response.data
    }
}