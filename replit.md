# Overview

Abu El-Saoud WMS (Warehouse Management System) is a bilingual (English/Arabic) inventory management application built for a hospital setting. It allows users with different roles (admin, warehouse manager, storekeeper, user) to manage inventory items, track stock levels, receive low-stock/out-of-stock alerts, and view activity logs. The app supports RTL layout for Arabic, dark/light themes, and role-based access control.

The project uses a hybrid architecture: an **Expo React Native** frontend (targeting mobile and web) paired with an **Express.js** backend server, sharing types and schemas through a `shared/` directory.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend (Expo / React Native)

- **Framework**: Expo SDK 54 with expo-router for file-based routing
- **State Management**: React Context (`AppProvider` in `lib/app-context.tsx`) manages authentication, inventory data, theme, and language state. Currently, inventory data is managed client-side via AsyncStorage rather than through the backend API
- **Data Fetching**: TanStack React Query is set up (`lib/query-client.ts`) with an `apiRequest` helper that points to the Express backend. However, the current implementation stores data locally — the API integration is scaffolded but not fully wired up
- **Routing**: expo-router with file-based routing. Main tabs are under `app/(main)/` with screens for dashboard, inventory, alerts, and settings. `item-form` is presented as a modal
- **Internationalization**: Custom i18n system in `lib/i18n.ts` supporting English and Arabic with RTL support
- **Theming**: Light/dark theme support via `constants/colors.ts` with a comprehensive color palette
- **Fonts**: Cairo font family (Google Fonts) for Arabic-friendly typography
- **Platform Support**: iOS, Android, and Web (with platform-specific adaptations throughout)

## Backend (Express.js)

- **Framework**: Express 5 running on Node.js with TypeScript (compiled via `tsx` in dev, `esbuild` for production)
- **API Structure**: Routes registered in `server/routes.ts` — currently minimal with no application routes defined yet. All API routes should be prefixed with `/api`
- **Storage Layer**: `server/storage.ts` defines an `IStorage` interface with a `MemStorage` in-memory implementation. This is a placeholder — designed to be swapped with a database-backed implementation
- **Static Serving**: In production, the server serves the Expo web build from a `dist/` directory. In development, it proxies to the Expo dev server
- **CORS**: Configured to allow Replit domains and localhost origins

## Shared Layer

- **Schema**: `shared/schema.ts` uses Drizzle ORM to define a PostgreSQL `users` table with Zod validation via `drizzle-zod`
- **Database Config**: `drizzle.config.ts` is configured for PostgreSQL using `DATABASE_URL` environment variable
- **Current Schema**: Only a `users` table exists (id, username, password). Inventory items, activity logs, and other domain models are currently only defined in the frontend context — they need to be added to the shared schema and backed by the database

## Key Architectural Gaps

1. **No inventory API routes** — inventory CRUD is handled entirely client-side via AsyncStorage
2. **No database tables for inventory** — only `users` table exists in the schema
3. **MemStorage in use** — the storage layer needs to be connected to PostgreSQL via Drizzle
4. **Authentication** — currently simulated on the client side with hardcoded credential checking; no server-side auth

## Build & Development

- **Dev mode**: Two processes run — `expo:dev` for the Expo frontend and `server:dev` for the Express backend
- **Production build**: Expo static web build (`expo:static:build`) + esbuild for server (`server:build`), then `server:prod` to run
- **Database migrations**: `drizzle-kit push` via `db:push` script

# External Dependencies

- **Database**: PostgreSQL (configured via `DATABASE_URL` environment variable, used with Drizzle ORM). Currently only has a `users` table
- **Drizzle ORM**: SQL toolkit for TypeScript with PostgreSQL dialect, using `drizzle-zod` for schema validation
- **Expo ecosystem**: Core framework including expo-router, expo-font, expo-image, expo-haptics, expo-secure-store, expo-linear-gradient, expo-blur, expo-glass-effect, expo-image-picker, expo-location
- **TanStack React Query**: Data fetching/caching library (scaffolded but not heavily used yet)
- **AsyncStorage**: `@react-native-async-storage/async-storage` for local persistence of user session, settings, and currently inventory data
- **UI Libraries**: react-native-gesture-handler, react-native-reanimated, react-native-screens, react-native-safe-area-context, react-native-keyboard-controller, react-native-svg
- **Google Fonts**: Cairo font family via `@expo-google-fonts/cairo`
- **Express**: v5 for the backend HTTP server
- **Zod**: Schema validation (used with drizzle-zod)
- **patch-package**: Used in postinstall for patching dependencies