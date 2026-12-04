# Rumbo Web Application (`web-applications-web-app`)

## Overview
Rumbo is a school-transport coordination platform built by AIpaca. This repository holds its web
application: a Vue 3 + Vite single-page application organized with a domain-driven design (DDD) style,
where every business capability lives in its own bounded context and each context keeps its domain,
application, infrastructure and presentation code apart.

The application serves two roles:
- **Driver**: registers vehicles, configures and publishes routes, generates and runs the daily trips,
  reports incidents and delays, and manages the subscription.
- **Tutor** (parent or legal guardian): registers their children, follows their trips, receives journey
  notifications and reviews the driver's service information.

All data comes from the Rumbo Platform API (ASP.NET Core), deployed on Render.

Live deployment: <https://web-applications-web-app.vercel.app>

## Goals
- Show a front-end architecture with DDD layering per bounded context.
- Keep domain concepts explicit (`entity`, `value object`, `assembler`, `api`, `store`, `facade`).
- Keep bounded contexts independent: when one context needs another's data it goes through a facade
  (`ProfilesContextFacade`, `RoutesContextFacade`), never through the other context's store.

## Tech Stack
- Vue 3
- Vite
- Pinia
- Vue Router
- Vue I18n (English and Spanish)
- PrimeVue + PrimeFlex + PrimeIcons (Material preset)
- Axios

## Project Structure (DDD-Oriented)
```text
src/
  bounded-contexts/
    identity-and-access-management/      # Sign-in, registration, session
    profiles-and-relationship-management/ # Profiles, students, tutor-student authorizations
    vehicle-credential-management/       # Vehicles and their credentials
    route-trip-planning/                 # Route configuration and publishing
    trip-execution-and-monitoring/       # Daily trips and their stops
    alerting-and-incident-management/    # Notifications, incidents and delays
    subscriptions-and-billing/           # Plans and subscriptions

    <each context>/
      domain/model/          # Entities, value objects and enumerations
      application/           # Pinia stores (use-case orchestration)
      infrastructure/        # API gateways, assemblers and facades to other contexts
      presentation/          # Views, components and route declarations

  shared/
    domain/                  # Access roles and the module catalog per role
    application/             # Access profile store and access token
    infrastructure/          # BaseApi (Axios + bearer token) and BaseEndpoint (CRUD)
    presentation/            # Layout, home, access view, guard, language switcher

  locales/                   # en.json, es.json
  router.js                  # Routes of every context under the shared layout
  main.js                    # App bootstrap (Pinia, router, i18n, PrimeVue)
```

## Bounded Contexts

### Identity & Access Management
- `AuthenticatedUser` entity, `IamApi` (sign-up, sign-in) and `useAuthStore` (`signIn`, `register`, `signOut`).
- Registration creates the account and then its profile through `ProfilesContextFacade`.
- The token is kept by `access-token.js` and attached by `BaseApi` to every request.

### Profiles & Relationship Management
- `Person` (abstract), `Driver`, `Tutor`, `Student` and `TutorStudentRelationship`.
- A tutor registering a child also authorizes themselves over that child; a tutor only sees authorized students.
- Tutors can edit a student and request the deletion of a student's data.

### Vehicle & Credential Management
- `Vehicle` with its `Credential`s (SOAT, CITV, driver license) and their expiry and verification status.
- Drivers manage their vehicles; tutors see the service information of the driver.

### Route & Trip Planning
- `Route`, `RouteStop`, `RouteSchedule` and `ScheduledDay`.
- A route is configured step by step (stops, students per stop, weekly schedule) and then published.

### Trip Execution & Monitoring
- `Trip`, `TripStop` and `StopPassenger`.
- Drivers generate the trip of a published route for a service date, start it, confirm or skip each stop
  and complete it. Each moment produces a journey notification for the tutors.
- Tutors follow the trip status of their children.

### Alerting & Incident Management
- `Notification`, `Incident` and `Delay`.
- Notifications can be marked as read; drivers report incidents and delays from the home quick actions,
  resolve incidents and delete reports; tutors read them.

### Subscriptions & Billing
- `Plan` and `Subscription`. Drivers choose a plan and manage their subscription.

### Shared
- `BaseApi` centralizes Axios configuration and the bearer token; `BaseEndpoint` centralizes CRUD calls.
- `useAccessProfileStore` holds the active role and profile; `moduleCatalog` decides which modules each
  role sees; `access.guard.js` keeps signed-out users on `/access` and each role inside its modules.

## Layer Responsibilities

### Domain Layer
- Business concepts and rules as plain JavaScript classes (`Trip.canComplete`, `Route.canBePublished`).
- Framework-agnostic: no Vue, Pinia or HTTP code.

### Application Layer
- Pinia stores coordinate use cases: call the API, map with assemblers, keep the state views read.

### Infrastructure Layer
- API gateways extend `BaseApi`; assemblers translate between API resources and domain entities.
- Facades are the only door into another bounded context.

### Presentation Layer
- Views and components render state and call store actions; they never call Axios directly.

## Running the Project

### Prerequisites
- Node.js 20.19+ or 22.12+ (required by Vite 8) and npm.

### 1) Install dependencies
```bash
npm install
```

### 2) Start the app
```bash
npm run dev
```
By default `.env.development` points to the deployed API on Render, so no local backend is needed.
The first request can take about 50 seconds while the free Render instance wakes up.

To use a local backend instead, change the base URLs in `.env.development` to
`http://localhost:5191/api/v1` (and `http://localhost:5191` for the variables that take the host only).

### 3) Build for production
```bash
npm run build
```

### 4) Preview the production build
```bash
npm run preview
```

## Environment Variables
Environment files included: `.env.development` and `.env.production`. Each bounded context has its own
base URL and endpoint paths, so a context can point to a different service without touching code.

| Context | Variables |
|---|---|
| IAM | `VITE_IAM_API_BASE_URL`, `VITE_IAM_AUTHENTICATION_ENDPOINT_PATH` |
| Profiles | `VITE_PROFILES_API_BASE_URL`, `VITE_PROFILES_PROFILES_ENDPOINT_PATH`, `VITE_PROFILES_STUDENTS_ENDPOINT_PATH` |
| Relationships | `VITE_RELATIONSHIPS_API_BASE_URL`, `VITE_RELATIONSHIPS_TUTOR_STUDENTS_ENDPOINT_PATH`, `VITE_RELATIONSHIPS_DATA_DELETION_REQUESTS_ENDPOINT_PATH` |
| Vehicles | `VITE_VEHICLES_API_URL`, `VITE_VEHICLES_ENDPOINT_PATH` |
| Routes | `VITE_ROUTE_API_BASE_URL`, `VITE_ROUTE_ROUTES_ENDPOINT_PATH`, `VITE_ROUTE_API_CONTRACT` (`dotnet`), `VITE_ROUTE_VEHICLES_*`, `VITE_ROUTE_STUDENTS_*` |
| Trips | `VITE_TRIPS_API_BASE_URL`, `VITE_TRIPS_ENDPOINT_PATH` |
| Alerting | `VITE_INCIDENTS_API_BASE_URL`, `VITE_INCIDENTS_ENDPOINT_PATH`, `VITE_DELAYS_ENDPOINT_PATH`, `VITE_NOTIFICATIONS_ENDPOINT_PATH` |
| Billing | `VITE_BILLING_API_BASE_URL`, `VITE_BILLING_PLANS_ENDPOINT_PATH`, `VITE_BILLING_SUBSCRIPTIONS_ENDPOINT_PATH` |

Vite reads these files only on startup: restart `npm run dev` after changing them.

## Routing Notes
- `/access` (sign-in and registration) is the only public route; everything else lives under the shared
  layout and requires a session.
- Driver modules: `/students`, `/vehicles`, `/routes`, `/trips`, `/notifications`, `/subscriptions-and-billing`.
- Tutor modules: `/students`, `/vehicles/service`, `/trips/status`, `/notifications`.
- A global `beforeEach` guard redirects by session and role and sets the document title from route metadata.

## Deployment
Vercel builds the `main` branch with `npm run build` and serves `dist/`; `vercel.json` rewrites every
path to `index.html` so deep links work.

## Documentation
- Domain and architecture reference: `docs/class-diagram.puml`
- Backend: <https://github.com/AIpaca-UPC/web-applications-web-service>

## Recommended Development Practices
- Keep each feature inside its bounded context first; move to `shared` only when truly cross-context.
- Preserve layer boundaries: presentation calls stores, stores call APIs, APIs extend `BaseApi`.
- Reach another context only through a facade in `infrastructure/`.
- Add every new text to both `en.json` and `es.json`.
- Update `docs/class-diagram.puml` when introducing new entities, stores or use cases.
