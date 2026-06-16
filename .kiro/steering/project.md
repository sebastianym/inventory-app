---
inclusion: always
---

# Inventory Management System

## Tech Stack

- **Framework:** Next.js 16 with App Router (app/ directory at project root)
- **Language:** TypeScript with strict mode enabled
- **Styling:** Tailwind CSS 4
- **API:** Next.js Route Handlers
- **Testing:** Jest with React Testing Library
- **Path alias:** `@/*` maps to project root

## Project Structure

```
app/              → Pages and route handlers (App Router)
app/api/          → Route Handlers (REST endpoints)
components/       → Reusable UI components
types/            → TypeScript interfaces and type definitions
lib/              → Business logic and utilities
lib/store.ts      → In-memory data store (single source of truth)
```

## Code Conventions

### Naming

- Variables and functions: `camelCase`
- Components, interfaces, and types: `PascalCase`
- Files: match their default export (e.g., `ProductCard.tsx`, `useInventory.ts`)

### TypeScript

- Never use `any`. Always provide explicit types.
- Define shared types in `types/` and import them where needed.
- Use `interface` for object shapes, `type` for unions and utility types.

### Error Handling

- Create custom error classes extending `Error` for domain-specific errors.
- Route Handlers must catch errors and return a structured JSON response.

### API Response Format

All Route Handler responses must follow this shape:

```typescript
interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
```

### Comments

- Write all code comments in English.

## Data Model

```typescript
interface Product {
  id: string;          // Generated via crypto.randomUUID()
  name: string;
  category: string;
  price: number;       // Must be > 0
  stock: number;       // Must be >= 0
  minStock: number;    // Must be > 0
  createdAt: string;   // ISO 8601 date string
}
```

## Architecture Rules

1. **In-memory storage only.** Use a `Map` or array in `lib/store.ts`. No external databases.
2. **No module-level mutable state** outside `lib/store.ts`.
3. **Every Route Handler must have a corresponding test file** (co-located or in a `__tests__/` directory).
4. **No additional external dependencies.** Use only what is already in `package.json`.
5. **Validate inputs** at the Route Handler level before passing to business logic.

## Testing

- Run tests: `npm test`
- Run in watch mode: `npm run test:watch`
- Test files use the pattern `*.test.ts` or `*.test.tsx`.
- Mock `lib/store.ts` in API tests to isolate behavior.
