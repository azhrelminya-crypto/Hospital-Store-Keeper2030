# Copilot Instructions - Abu El-Saoud Hospital WMS

## Architecture Overview

This is a **full-stack warehouse management system** with:
- **Frontend**: Expo (React Native + TypeScript) with expo-router for navigation
- **Backend**: Express.js server with PostgreSQL (Drizzle ORM)
- **Shared**: TypeScript types and Drizzle schema in `shared/schema.ts`

Key insight: The **AppContext** (`lib/app-context.tsx`) is the single source of truth for user state, inventory data, activity logs, and permissions. All UI reads from and mutates through this context.

## Critical Workflows

### Development
```bash
npm run expo:dev          # Frontend + hot reload (port varies, uses EXPO_PUBLIC_DOMAIN)
npm run server:dev        # Backend with tsx auto-reload
npm run db:push          # Push Drizzle schema changes to PostgreSQL
npm run lint:fix         # Auto-fix TypeScript + ESLint
```

### Database
- Schema changes: Edit `shared/schema.ts` (Drizzle + Zod validators)
- Run `npm run db:push` to apply migrations
- PostgreSQL required; provide `DATABASE_URL` env var
- Seed users on startup via `server/seed.ts`

## Project-Specific Patterns

### 1. Role-Based Access Control via RequesterId
Authentication uses client-side role selection (no passwords validated). API endpoints require `requesterId` query/body param to enforce permissions:
```typescript
// Example from routes.ts
const requester = await storage.getUser(requesterId);
if (requester.role !== "admin") {
  return res.status(403).json({ message: "Forbidden: Only admins..." });
}
```
**When adding new endpoints**: Always validate the requester's role. Admin and warehouse_manager roles can edit/delete; storekeeper can add/edit; user is read-only.

### 2. Bilingual + RTL Support
App supports English and Arabic with RTL layout flipping:
- Translations in `lib/i18n.ts` (replicate both `en` and `ar` keys)
- Use `useApp()` hook to get `t` (translations) and `rtl` (boolean)
- Apply `flexDirection: rtl ? "row-reverse" : "row"` for layout mirroring
- Example: [app/index.tsx](app/index.tsx#L97) shows RTL-aware input layout

### 3. Activity Logging on Mutations
Every inventory add/update/delete triggers an activity log entry:
```typescript
await apiRequest("POST", "/api/activity", {
  action: "updated",
  itemName: item.name,
  userName: user?.displayName || "Unknown",
});
```
**Pattern**: Log after successful mutations to track all changes in `activityLog` array.

### 4. API Requests & Fetch Pattern
Use `apiRequest(method, route, data)` from `lib/query-client.ts`. It handles:
- Base URL construction from `EXPO_PUBLIC_DOMAIN`
- JSON serialization
- Error throwing on non-200 responses
```typescript
// Always use exported function, not fetch directly for API calls
const res = await apiRequest("POST", "/api/inventory", itemData);
```

### 5. Express Routes Registration
All API routes defined in `server/routes.ts` and registered via `registerRoutes(app)` in `server/index.ts`. Routes have priority over Expo manifest/landing page routing. **When adding routes**: Add both request handling and logging for debugging.

## Integration Points & Data Flow

```
User Action (UI) 
  → useApp() hook mutation (addItem/updateItem/deleteItem)
  → apiRequest() to /api/inventory
  → routes.ts handler + storage.ts DB operation
  → Activity log creation
  → AppProvider refetch via refreshData()
  → UI re-renders with new items array
```

### Cross-Component Communication
- **AppProvider** (`lib/app-context.tsx`): Central context managing all global state
- **QueryClient** (`lib/query-client.ts`): API base URL, fetch strategy, error handling
- **ErrorBoundary** (`components/ErrorBoundary.tsx`): Catches React errors app-wide

## File Structure Reference

- `app/`:  Expo Router pages (nested routes in `(main)/`)
- `server/`: Express backend (routes, DB ops, seed data)
- `shared/`: Drizzle ORM schema + Zod validators
- `lib/`: App context, i18n, query client setup
- `components/`: Reusable UI components (ErrorBoundary, KeyboardAwary...)
- `constants/colors.ts`: Theme colors (light/dark modes)

## Common Debugging Patterns

1. **API endpoint not found**: Check routes are registered before `configureExpoAndLanding(app)` in `server/index.ts`
2. **RTL text not aligned**: Use `textAlign: rtl ? "right" : "left"` instead of hardcoding
3. **Permission denied**: Verify `requesterId` is included and corresponds to an admin/warehouse_manager role
4. **Items not updating in UI**: Ensure `refreshData()` is called after mutations in AppContext
5. **CORS issues**: Update `setupCors()` in `server/index.ts` for new origins
