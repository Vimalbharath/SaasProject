# Sports SaaS Platform

Multi-tenant sports tournament management and scoreboard platform built with Spring Boot (Backend) and React + TanStack Query (Frontend).

## Project Structure

- `backend/` - Spring Boot multi-tenant backend application.
- `frontend/` - React frontend application.
- `libs/api-client/` - Generated TypeScript API client using Orval.

## Getting Started

### Backend
1. Navigate to `backend/`.
2. Configure your MySQL database connection in `src/main/resources/application.properties`.
3. Run the application:
   ```bash
   ./mvnw spring-boot:run
   ```

### Frontend
1. Navigate to `frontend/`.
2. Install dependencies and start the development server:
   ```bash
   pnpm install
   pnpm dev
   ```

## Application Overview

The platform provides multi-tenant sports tournament management, team roster tracking, live score reporting, division point roll-ups, and user credit economy features across four primary user roles:

1. **Public / Player**: Browse public games, approved tenants, public tournament scoreboards, create player accounts, manage user profiles, claim/request credits, and create tenant organizations using credits.
2. **Tenant Admin**: Manage tenant-specific games, tournaments, and assign organizer accounts.
3. **Organizer**: Update game/match score details and toggle public visibility of live scores.
4. **Super Admin**: Oversee system users, grant credit top-ups, approve tenant organization registrations, and delete tenants.

---

## API Documentation

All secured tenant endpoints require the standard JWT Bearer token in the `Authorization` header and tenant context via the `X-Tenant-ID` header where applicable.

### 1. Authentication (`/api/auth`)
- `POST /api/auth/login`: Authenticates user credentials and returns a JWT token, role, and associated tenant ID.

### 2. User Profile & Credit Economy (`/api/me`)
- `GET /api/me/profile`: Retrieve profile information for the authenticated user.
- `PUT /api/me/profile`: Update username, email, full name, or avatar URL.
- `POST /api/me/change-password`: Change user password.
- `POST /api/me/credits/claim-free`: Claim a one-time bonus of 100 free credits.
- `POST /api/me/credit-requests`: Submit a pending credit request (100, 300, or 500 credits) for Super Admin approval.
- `GET /api/me/credit-requests`: Fetch all past credit requests for the logged-in user.
- `POST /api/me/create-tenant`: Spend 100 credits to create a new tenant organization and convert the user to `ROLE_TENANT_ADMIN`.

### 3. Public Directory & Scoreboard (`/api/public` & `/api/public/tournaments`)
- `GET /api/public/health`: Service health check.
- `GET /api/public/games`: Retrieve all public games.
- `GET /api/public/tenants`: List all approved tenant organizations.
- `GET /api/public/tournaments`: List all public tournaments with tenant names.
- `POST /api/public/register-tenant`: Submit registration for a new tenant organization (requires Super Admin approval).
- `POST /api/public/register-user`: Create a new player account.
- `GET /api/public/tournaments/{tournamentId}`: Get single public tournament details.
- `GET /api/public/tournaments/{tournamentId}/divisions`: Fetch public tournament division structure.
- `GET /api/public/tournaments/{tournamentId}/events`: Fetch public tournament events.
- `GET /api/public/tournaments/{tournamentId}/competitors`: Fetch public tournament competitors/teams.
- `GET /api/public/tournaments/{tournamentId}/matches`: Fetch public tournament matches/schedule.

### 4. Tenant Administration (`/api/tenant-admin`)
*(Requires `X-Tenant-ID` header)*
- `GET /api/tenant-admin/organizers`: List organizers for the tenant.
- `POST /api/tenant-admin/organizers`: Create an organizer account for the tenant.
- `PUT /api/tenant-admin/organizers/{id}`: Update an organizer's credentials.
- `DELETE /api/tenant-admin/organizers/{id}`: Remove an organizer.
- `GET /api/tenant-admin/games`: List games belonging to the tenant.
- `POST /api/tenant-admin/games`: Create a game for the tenant.
- `DELETE /api/tenant-admin/games/{id}`: Delete a tenant game.
- `GET /api/tenant-admin/tournaments`: List tenant tournaments.
- `POST /api/tenant-admin/tournaments`: Create a tenant tournament.
- `DELETE /api/tenant-admin/tournaments/{id}`: Delete a tenant tournament.

### 5. Tournament & Division Management (`/api/tournaments`)
*(Requires `X-Tenant-ID` header)*
- `GET /api/tournaments`: List tournaments for the tenant.
- `POST /api/tournaments`: Create a tournament with label configurations and public visibility settings.
- `GET /api/tournaments/{tournamentId}/divisions`: List divisions in a tournament.
- `POST /api/tournaments/{tournamentId}/divisions`: Add a division node (supports parent-child tree hierarchy).
- `GET /api/tournaments/{tournamentId}/events`: List events within a tournament.
- `POST /api/tournaments/{tournamentId}/events`: Create events (supports cloning across child divisions).
- `GET /api/tournaments/{tournamentId}/competitors`: List registered competitors/teams.
- `POST /api/tournaments/{tournamentId}/competitors`: Add a competitor with gender and division eligibility checks.
- `GET /api/tournaments/{tournamentId}/matches`: List matches and schedule.
- `POST /api/tournaments/{tournamentId}/matches`: Create a scheduled match.
- `PUT /api/tournaments/{tournamentId}/matches/{matchId}/result`: Update match score, winner, and public visibility.
- `GET /api/tournaments/{tournamentId}/standings`: Calculate real-time competitor points and parent division point roll-ups.

### 6. Organizer Scorekeeping (`/api/organizer`)
*(Requires `X-Tenant-ID` header)*
- `GET /api/organizer/games`: List assigned tenant games.
- `PUT /api/organizer/games/{id}/score`: Update score details and visibility for a game.
- `PATCH /api/organizer/games/{id}/visibility`: Toggle game public visibility.

### 7. Super Admin Operations (`/api/super-admin`)
- `GET /api/super-admin/users`: Fetch all system users and credit balances.
- `POST /api/super-admin/users/{id}/add-credits`: Grant additional credits to a specific user.
- `GET /api/super-admin/pending-tenants`: Fetch all tenant registrations awaiting approval.
- `GET /api/super-admin/tenants`: Fetch all tenant organizations.
- `PUT /api/super-admin/tenants/{id}/approve`: Approve a pending tenant registration.
- `DELETE /api/super-admin/tenants/{id}`: Permanently delete a tenant and its related users and games.

---

## Code Generation for Frontend API Client

The frontend uses **Orval** to generate TypeScript API hooks and models automatically from the Spring Boot OpenAPI/Swagger spec.

### Steps to Generate API Client:
1. Ensure the backend application is running locally:
   ```bash
   cd backend
   ./mvnw spring-boot:run
   ```
2. Verify that the OpenAPI documentation is accessible at `http://localhost:8080/v3/api-docs`.
3. Navigate to the API client library directory and run Orval generation:
   ```bash
   cd libs/api-client
   pnpm generate
   ```
   *(Or run `pnpm api:generate` from the root workspace if configured).*

---
