import { routesApi } from '@/bounded-contexts/route-trip-planning/infrastructure/routes-api.js'

/**
 * Anti-corruption layer between Trip Execution & Monitoring and Route & Trip Planning.
 *
 * Generating a trip needs to know which routes are published and on which days they run. This
 * context asks for exactly that, in plain values, and never imports the routes store or its
 * entities: how Route & Trip Planning models a route can change without this context noticing.
 *
 * @class RoutesContextFacade
 */
export class RoutesContextFacade {
    /**
     * Routes a trip can be generated from.
     *
     * @returns {Promise<{id: number, name: string, shift: string, days: string[]}[]>}
     *     Published routes, with the English weekdays they operate on.
     */
    static async publishedRoutes() {
        const resources = await routesApi.list()
        const list = Array.isArray(resources) ? resources : resources?.routes ?? []
        return list
            .filter((route) => String(route.status ?? '').toUpperCase() === 'PUBLISHED')
            .map((route) => ({
                id: Number(route.id),
                name: route.name,
                shift: route.shift,
                days: (route.schedule ?? []).map((entry) => entry.day),
            }))
    }
}
