import axios from 'axios'
import { getAccessToken } from '../application/access-token.js'

/**
 * Shared HTTP client. Each bounded context passes its own base URL;
 * VITE_API_BASE_URL is only a fallback for contexts that call super() without arguments.
 *
 * Every client carries the session token when there is one, so a context never has to know
 * that the platform authenticates its requests.
 *
 * @class BaseApi
 */
export class BaseApi {
    #http

    /**
     * @param {string} [baseURL] - Base URL of the bounded context API provider.
     */
    constructor(baseURL = import.meta.env.VITE_API_BASE_URL || '') {
        this.#http = axios.create({
            baseURL,
            headers: { 'Content-Type': 'application/json' },
            timeout: 60000,
        })

        // Read on every request and not once at construction: a gateway is built when its
        // context loads, which is before anybody has signed in.
        this.#http.interceptors.request.use((config) => {
            const token = getAccessToken()
            if (token) config.headers.Authorization = `Bearer ${token}`
            return config
        })
    }

    /** @returns {import('axios').AxiosInstance} */
    get http() {
        return this.#http
    }
}