# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

---

## Project Overview

This is a **React Router v7** application with TypeScript, server-side rendering (SSR), and Tailwind CSS v4. The project uses **pnpm** as the package manager.

**Key Stack:**
- React Router v7 with SSR enabled (configurable in `react-router.config.ts`)
- React 19 + TypeScript
- Tailwind CSS v4 with custom theme
- Vite for bundling
- Comprehensive ESLint + Prettier setup

---

## Development Commands

### Core Development
```bash
pnpm dev              # Start dev server at http://localhost:5173
pnpm build            # Production build (outputs to build/)
pnpm start            # Run production server
pnpm typecheck        # Generate types and run TypeScript check
```

### Code Quality
```bash
pnpm lint             # Check for ESLint errors
pnpm lint:fix         # Auto-fix ESLint errors
pnpm format           # Format all files with Prettier
pnpm format:check     # Check formatting (used in CI)
```

**Note:** This project uses **pnpm**, not npm or yarn.

---

## Architecture

### Route Configuration (`app/routes.ts`)

React Router v7 uses **programmatic route configuration** instead of file-based routing:

```typescript
export default [
  layout('routes/layout.tsx', [
    index('routes/home.tsx'),
    route('add-todo', 'routes/add-todo.tsx'),
    route('edit-todo', 'routes/edit-todo.tsx'),
  ]),
] satisfies RouteConfig;
```

Routes are defined explicitly in `app/routes.ts` using helpers:
- `layout()` - Wraps child routes with a layout component
- `index()` - Default route for a path
- `route()` - Defines a route with path and component

### Type Generation

React Router v7 auto-generates types for routes:
- Run `pnpm typecheck` to generate types
- Types are available as `Route` from `./+types/[route-name]`
- Each route file gets typed props: `Route.LoaderArgs`, `Route.MetaArgs`, etc.

```typescript
// Example: app/routes/home.tsx
import type { Route } from './+types/home';

export function meta(_args: Route.MetaArgs) { ... }
export default function Home() { ... }
```

### Application Structure

```
app/
├── root.tsx              # Root layout with <html>, error boundary
├── routes.ts             # Route configuration (programmatic)
├── routes/               # Route components
│   ├── layout.tsx        # Shared layout for all routes
│   ├── home.tsx          # Index route
│   ├── add-todo.tsx
│   └── edit-todo.tsx
├── components/
│   └── ui/               # Reusable UI components
└── app.css               # Global styles + Tailwind config
```

**Key Points:**
- `root.tsx` provides the root `<Layout>` with `<html>`, `<head>`, `<body>`
- `routes/layout.tsx` provides shared UI for application routes
- Type imports use `./+types/[name]` pattern (auto-generated)
- SSR is enabled by default (`react-router.config.ts`)

---

## Code Quality Standards

### Naming Conventions

**Files and Folders:** `kebab-case` (enforced by `eslint-plugin-check-file`)

```bash
# ✅ Correct
add-todo.tsx
user-profile/

# ❌ Incorrect
AddTodo.tsx
userProfile/
```

**Exception:** Test files can use `.test.tsx` or `.spec.tsx` with middle extensions ignored.

### TypeScript

- **Use `type` instead of `interface`** (enforced by ESLint)
- **Use `import type` for type-only imports** (enforced)
- **Unused variables:** Prefix with `_` to indicate intentional (e.g., `_args`)
- **No floating promises:** All promises must be handled

### React

- **No `import React from 'react'`** required (React 17+ JSX transform)
- **No PropTypes** (TypeScript is used instead)
- **React Router specific:** Can `throw new Response()` in loaders/actions (allowed by ESLint)

### Import Organization

Imports are auto-sorted by `eslint-plugin-import`:
1. Node.js built-ins
2. External packages
3. Internal packages
4. Parent directory imports
5. Sibling directory imports
6. Index files
7. Object imports

Groups separated by blank lines, alphabetically sorted.

### Formatting

- **Single quotes** for strings (except JSX attributes use double quotes)
- **Semicolons** required
- **Trailing commas** required
- **80 character line width**
- **2 space indentation** (spaces, not tabs)

Run `pnpm lint:fix` to auto-fix most issues.

---

## Tailwind CSS v4

This project uses **Tailwind CSS v4** with a custom theme in `app/app.css`:

```css
@import 'tailwindcss';

@theme {
  --font-sans: 'Inter', ui-sans-serif, system-ui, sans-serif, ...;
}
```

**Tailwind Features:**
- `prettier-plugin-tailwindcss` auto-sorts class names
- Supports utility functions: `clsx`, `cn`, `cva`
- Dark mode via `dark:` prefix with system preference detection

---

## Important Files

- **`eslint.config.js`** - ESLint v9 flat config with 12 configuration sections
- **`prettier.config.js`** - Prettier config with TypeScript type hints
- **`react-router.config.ts`** - React Router configuration (SSR on/off)
- **`app/routes.ts`** - Programmatic route definitions
- **`docs/eslint-setup-guide.md`** - Comprehensive ESLint documentation

---

## Production Build Output

```
build/
├── client/    # Static assets (HTML, CSS, JS)
└── server/    # Server-side code for SSR
```

Deploy both directories. The built-in server (`pnpm start`) is production-ready.

---

## Common Patterns

### Route with Loader
```typescript
import type { Route } from './+types/example';

export async function loader({ params }: Route.LoaderArgs) {
  return { data: await fetchData(params.id) };
}

export default function Example({ loaderData }: Route.ComponentProps) {
  return <div>{loaderData.data}</div>;
}
```

### Route with Meta
```typescript
export function meta({ data }: Route.MetaArgs) {
  return [
    { title: data.title },
    { name: 'description', content: data.description },
  ];
}
```

### Error Handling
- Root-level error boundary in `app/root.tsx`
- Per-route error boundaries via `export function ErrorBoundary()`
- Use `isRouteErrorResponse()` to check for route errors vs exceptions
