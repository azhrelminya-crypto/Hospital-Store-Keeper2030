# Overview

Abu El-Saoud WMS (Warehouse Management System) is a bilingual (English/Arabic) inventory management application built for a hospital setting. It allows users with different roles (admin, warehouse manager, storekeeper, user) to manage inventory items, track stock levels, receive low-stock/out-of-stock alerts, and view activity logs. The app supports RTL layout for Arabic, dark/light themes, and role-based access control.

The project uses a hybrid architecture: an **Expo React Native** frontend (targeting mobile and web) paired with an **Express.js** backend server, sharing types and schemas through a `shared/` directory.

# User Preferences

Preferred communication style: Simple, everyday language.
Preferred language: Arabic (the user communicates in Arabic).

# System Architecture

## Frontend (Expo / React Native)

- **Framework**: Expo SDK 54 with expo-router for file-based routing
- **State Management**: React Context (`AppProvider` in `lib/app-context.tsx`) manages authentication, theme, language state, and serves inventory/activity data fetched from the backend API
- **Data Fetching**: `apiRequest` helper in `lib/query-client.ts` for mutations; direct `fetch` calls for reading data from the Express backend API
- **Routing**: expo-router with file-based routing. Main tabs are under `app/(main)/` with screens for dashboard, inventory, alerts, and settings. `app/item-form.tsx` is a form for adding/editing items
- **Internationalization**: Custom i18n system in `lib/i18n.ts` supporting English and Arabic with full RTL support
- **Theming**: Light/dark theme support via `constants/colors.ts` with a comprehensive color palette
- **Fonts**: Cairo font family (Google Fonts) for Arabic-friendly typography
- **Platform Support**: iOS, Android, and Web (with platform-specific adaptations throughout)
- **Local Persistence**: AsyncStorage stores only user session, language preference, and theme preference. All inventory/activity data is stored in PostgreSQL

## Backend (Express.js)

- **Framework**: Express 5 running on Node.js with TypeScript (compiled via `tsx` in dev, `esbuild` for production)
- **API Structure**: Routes registered in `server/routes.ts`, all prefixed with `/api`:
  - `POST /api/auth/login` - Authenticates user with username/password against database
  - `GET /api/inventory` - Returns all inventory items
  - `GET /api/inventory/:id` - Returns single inventory item
  - `POST /api/inventory` - Creates new inventory item
  - `PUT /api/inventory/:id` - Updates inventory item
  - `DELETE /api/inventory/:id` - Deletes inventory item
  - `GET /api/activity` - Returns activity logs (last 50)
  - `POST /api/activity` - Creates activity log entry
- **Storage Layer**: `server/storage.ts` implements `IStorage` interface with `DatabaseStorage` class using Drizzle ORM connected to PostgreSQL
- **Database Connection**: `server/db.ts` uses `pg` Pool with Drizzle ORM
- **Seeding**: `server/seed.ts` seeds default users and inventory items on first startup
- **Static Serving**: In production, serves the Expo web build. In development, the Expo dev server runs separately
- **CORS**: Configured to allow Replit domains and localhost origins

## Shared Layer

- **Schema**: `shared/schema.ts` uses Drizzle ORM to define PostgreSQL tables with Zod validation via `drizzle-zod`
- **Database Config**: `drizzle.config.ts` is configured for PostgreSQL using `DATABASE_URL` environment variable
- **Tables**:
  - `users` - id (UUID), username, password, role, display_name
  - `inventory_items` - id (UUID), name, name_ar, category, quantity, unit, min_stock, location, supplier, notes, created_at, updated_at
  - `activity_logs` - id (UUID), action, item_name, user_name, timestamp

## Build & Development

- **Dev mode**: Two processes run — `expo:dev` for the Expo frontend (port 8081) and `server:dev` for the Express backend (port 5000)
- **Production build**: Expo static web build (`expo:static:build`) + esbuild for server (`server:build`), then `server:prod` to run
- **Database migrations**: `drizzle-kit push` via `db:push` script

## Default Credentials

- admin / admin123 (Administrator)
- manager / manager123 (Warehouse Manager)
- keeper / keeper123 (Store Keeper)
- user / user123 (Staff User)

# External Dependencies

- **Database**: PostgreSQL (configured via `DATABASE_URL` environment variable, used with Drizzle ORM)
- **Drizzle ORM**: SQL toolkit for TypeScript with PostgreSQL dialect, using `drizzle-zod` for schema validation
- **pg**: PostgreSQL client for Node.js (database driver)
- **Expo ecosystem**: Core framework including expo-router, expo-font, expo-image, expo-haptics, expo-secure-store, expo-linear-gradient, expo-blur, expo-glass-effect, expo-image-picker, expo-location
- **AsyncStorage**: `@react-native-async-storage/async-storage` for local persistence of user session, language, and theme preferences only
- **UI Libraries**: react-native-gesture-handler, react-native-reanimated, react-native-screens, react-native-safe-area-context, react-native-keyboard-controller, react-native-svg
- **Google Fonts**: Cairo font family via `@expo-google-fonts/cairo`
- **Express**: v5 for the backend HTTP server
- **Zod**: Schema validation (used with drizzle-zod)
