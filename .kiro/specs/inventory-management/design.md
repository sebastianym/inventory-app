# Design Document: Inventory Management

## Overview

Sistema de gestión de inventario implementado como una aplicación Next.js 16 con App Router. La arquitectura sigue un patrón de capas con separación entre la API REST (Route Handlers), la lógica de negocio (validación), el almacenamiento en memoria y la interfaz de usuario (componentes React).

El sistema expone endpoints CRUD para productos, un endpoint especializado para consultar stock bajo, y una página principal con tabla interactiva que permite gestionar el inventario visualmente.

### Key Design Decisions

1. **Almacenamiento con `Map<string, Product>`**: Usar un `Map` en lugar de un array permite O(1) para operaciones de búsqueda, inserción y eliminación por ID.
2. **Validación centralizada**: Una función de validación reutilizable en `lib/validators.ts` que comparten los handlers de creación y actualización.
3. **Client Components para interactividad**: La tabla de productos y el formulario se implementan como Client Components (`"use client"`) que consumen la API REST vía `fetch`.
4. **Ordenamiento en la capa de servicio**: El ordenamiento por `createdAt` descendente y por diferencia de stock se realiza al momento de la consulta, no al almacenar.

## Architecture

```mermaid
graph TD
    subgraph Browser
        A[Page Component] --> B[ProductTable]
        A --> C[AddProductForm]
        B --> D[ProductRow]
        D --> E[StockEditor]
        D --> F[DeleteConfirmDialog]
    end

    subgraph "Next.js Server (Route Handlers)"
        G[GET /api/products]
        H[POST /api/products]
        I[GET /api/products/low-stock]
        J[GET /api/products/:id]
        K[PUT /api/products/:id]
        L[DELETE /api/products/:id]
    end

    subgraph "Business Logic Layer"
        M[lib/validators.ts]
        N[lib/store.ts]
    end

    B -->|fetch GET| G
    C -->|fetch POST| H
    E -->|fetch PUT| K
    F -->|fetch DELETE| L

    G --> N
    H --> M
    H --> N
    I --> N
    J --> N
    K --> M
    K --> N
    L --> N
```

### Request Flow

1. El navegador hace una petición HTTP al Route Handler correspondiente.
2. El Route Handler valida la entrada usando funciones de `lib/validators.ts`.
3. Si la validación falla, retorna inmediatamente un `ApiResponse` con `success: false`.
4. Si la validación pasa, el handler interactúa con `lib/store.ts` para la operación CRUD.
5. El handler construye un `ApiResponse` con el resultado y lo retorna.
6. El Client Component procesa la respuesta y actualiza el estado local de la UI.

## Components and Interfaces

### API Layer (Route Handlers)

| File | Method(s) | Description |
|------|-----------|-------------|
| `app/api/products/route.ts` | GET, POST | Lista todos los productos / Crea un producto |
| `app/api/products/low-stock/route.ts` | GET | Retorna productos con stock bajo |
| `app/api/products/[id]/route.ts` | GET, PUT, DELETE | Operaciones sobre un producto específico |

### Business Logic Layer

| File | Exports | Description |
|------|---------|-------------|
| `lib/store.ts` | `getAll`, `getById`, `create`, `update`, `remove`, `getLowStock`, `clear` | Operaciones CRUD sobre el Map en memoria |
| `lib/validators.ts` | `validateCreateProduct`, `validateUpdateProduct`, `isValidUUID` | Funciones puras de validación |

### UI Components

| File | Type | Description |
|------|------|-------------|
| `app/page.tsx` | Server Component | Página principal, shell estático |
| `components/InventoryDashboard.tsx` | Client Component | Orquestador principal que contiene tabla + formulario |
| `components/ProductTable.tsx` | Client Component | Tabla con columnas y resaltado de stock bajo |
| `components/ProductRow.tsx` | Client Component | Fila individual con acciones (editar stock, eliminar) |
| `components/AddProductForm.tsx` | Client Component | Formulario de creación con validación client-side |
| `components/StockEditor.tsx` | Client Component | Input inline para editar stock |
| `components/DeleteConfirmDialog.tsx` | Client Component | Modal de confirmación de eliminación |

### Type Definitions

| File | Exports | Description |
|------|---------|-------------|
| `types/product.ts` | `Product`, `CreateProductInput`, `UpdateProductInput` | Interfaces del dominio |
| `types/api.ts` | `ApiResponse<T>` | Interfaz genérica de respuesta |

### Interfaces Key

```typescript
// types/product.ts
interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  minStock: number;
  createdAt: string;
}

interface CreateProductInput {
  name: string;
  category: string;
  price: number;
  stock: number;
  minStock: number;
}

interface UpdateProductInput {
  name?: string;
  category?: string;
  price?: number;
  stock?: number;
  minStock?: number;
}

// types/api.ts
interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
```

### Store Interface

```typescript
// lib/store.ts
const store: Map<string, Product>;

function getAll(): Product[];           // Sorted by createdAt desc
function getById(id: string): Product | undefined;
function create(input: CreateProductInput): Product;
function update(id: string, input: UpdateProductInput): Product | undefined;
function remove(id: string): Product | undefined;
function getLowStock(): Product[];      // Sorted by (stock - minStock) asc
function clear(): void;                 // For testing
```

### Validator Interface

```typescript
// lib/validators.ts
interface ValidationResult {
  valid: boolean;
  error?: string;
}

function validateCreateProduct(body: unknown): ValidationResult;
function validateUpdateProduct(body: unknown): ValidationResult;
function isValidUUID(id: string): boolean;
```

## Data Models

### Product Entity

```typescript
interface Product {
  id: string;          // crypto.randomUUID(), immutable after creation
  name: string;        // 1-100 characters, non-empty
  category: string;    // 1-50 characters, non-empty
  price: number;       // > 0, <= 99999999
  stock: number;       // >= 0, <= 99999999
  minStock: number;    // > 0, <= 99999999
  createdAt: string;   // ISO 8601, immutable after creation
}
```

### Storage Structure

```typescript
// lib/store.ts - In-memory Map
const products = new Map<string, Product>();
```

**Rationale**: `Map<string, Product>` provides O(1) lookup by ID which is the most common operation (GET by ID, PUT, DELETE all require ID lookup). Listing and filtering operations iterate the values which is O(n) — acceptable for an in-memory store.

### Derived Views

- **All Products**: `Array.from(products.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt))`
- **Low Stock**: `Array.from(products.values()).filter(p => p.stock < p.minStock).sort((a, b) => (a.stock - a.minStock) - (b.stock - b.minStock))`

### Client State

The `InventoryDashboard` component manages local state:

```typescript
interface DashboardState {
  products: Product[];
  isLoading: boolean;
  error: string | null;
  editingStockId: string | null;
}
```



## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Product creation round-trip

*For any* valid `CreateProductInput` (name 1-100 chars, category 1-50 chars, price in (0, 99999999], stock in [0, 99999999], minStock in (0, 99999999]), creating the product and then retrieving it by its returned id SHALL yield a product whose name, category, price, stock, and minStock match the original input, and whose id is a valid UUID and createdAt is a valid ISO 8601 string.

**Validates: Requirements 1.1, 3.1**

### Property 2: Create validation rejects invalid inputs

*For any* product input where at least one field violates constraints (name empty or > 100 chars, category empty or > 50 chars, price ≤ 0 or > 99999999, stock < 0 or > 99999999, minStock ≤ 0 or > 99999999, or any numeric field is non-numeric), the validator SHALL return `valid: false` with a non-empty error message identifying the invalid field.

**Validates: Requirements 1.2, 1.3, 1.4, 1.5, 1.6**

### Property 3: Update validation rejects invalid inputs

*For any* update input where a provided field violates constraints (name present but empty or > 100 chars, category present but empty or > 50 chars, price present but ≤ 0 or > 99999999, stock present but < 0 or > 99999999, minStock present but ≤ 0 or > 99999999), the validator SHALL return `valid: false` with a non-empty error message.

**Validates: Requirements 4.3, 4.4, 4.5, 4.7, 4.8**

### Property 4: Partial update preserves unmodified and immutable fields

*For any* existing product and *for any* valid partial update containing a subset of mutable fields (name, category, price, stock, minStock), the resulting product SHALL have the updated fields equal to the new values, all non-specified mutable fields unchanged from their original values, and the id and createdAt fields identical to the original product.

**Validates: Requirements 4.1, 4.6**

### Property 5: Deletion makes product non-retrievable

*For any* product that exists in the store, after deletion the store SHALL return the deleted product, and subsequent retrieval by the same id SHALL return `undefined`.

**Validates: Requirements 5.1**

### Property 6: UUID format validation

*For any* string that does not match the UUID v4 format pattern (`xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx` where y is 8, 9, a, or b), the `isValidUUID` function SHALL return `false`.

**Validates: Requirements 3.3, 5.3**

### Property 7: Low-stock filter correctness and ordering

*For any* collection of products in the store, the low-stock query SHALL return exactly those products where `stock < minStock`, and the results SHALL be ordered ascending by the value `(stock - minStock)`.

**Validates: Requirements 6.1**

### Property 8: Product listing sorted by creation date

*For any* non-empty collection of products in the store, the getAll query SHALL return all stored products sorted by `createdAt` in descending order (most recent first).

**Validates: Requirements 2.1, 2.3**

### Property 9: API response structure invariant

*For any* request to any API endpoint, the response body SHALL be a valid JSON object conforming to `ApiResponse<T>`: if the HTTP status is 2xx then `success` is `true` and `data` is present; if the HTTP status is 4xx or 5xx then `success` is `false` and `error` is a non-empty string.

**Validates: Requirements 11.1, 11.2, 11.5**

### Property 10: Low-stock visual highlighting

*For any* product rendered in the table, the row SHALL have a differentiated background class applied if and only if `stock < minStock`.

**Validates: Requirements 7.3**

## Error Handling

### API Error Strategy

| Error Type | HTTP Status | Response |
|------------|-------------|----------|
| Validation failure (invalid fields) | 400 | `{ success: false, error: "Field X is invalid: reason" }` |
| Invalid UUID format | 400 | `{ success: false, error: "Invalid id format" }` |
| Product not found | 404 | `{ success: false, error: "Product not found" }` |
| Method not allowed | 405 | `{ success: false, error: "Method not allowed" }` |
| Unhandled exception | 500 | `{ success: false, error: "Internal server error" }` |
| Invalid/missing JSON body | 400 | `{ success: false, error: "Invalid request body" }` |

### Implementation Pattern

```typescript
// Route Handler pattern
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json(
        { success: false, error: "Invalid request body" },
        { status: 400 }
      );
    }

    const validation = validateCreateProduct(body);
    if (!validation.valid) {
      return NextResponse.json(
        { success: false, error: validation.error },
        { status: 400 }
      );
    }

    const product = create(body);
    return NextResponse.json({ success: true, data: product }, { status: 201 });
  } catch {
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
```

### Client-Side Error Handling

- All `fetch` calls are wrapped in try/catch to handle network errors.
- Non-2xx responses are parsed and the `error` field is displayed to the user.
- Network failures show a generic connection error message.
- During pending operations, UI elements are disabled to prevent double-submission.

### Custom Error Classes

```typescript
// lib/errors.ts
class ValidationError extends Error {
  constructor(public field: string, message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

class NotFoundError extends Error {
  constructor(resource: string, id: string) {
    super(`${resource} with id ${id} not found`);
    this.name = "NotFoundError";
  }
}
```

## Testing Strategy

### Dual Testing Approach

This feature uses both unit tests and property-based tests for comprehensive coverage:

- **Unit tests (Jest)**: Verify specific examples, edge cases, integration points, and UI component behavior.
- **Property tests (fast-check via Jest)**: Verify universal properties across randomized inputs for validation logic and store operations.

**Note**: The project uses Jest as its test runner. Property-based tests will use `fast-check` (the only additional dev dependency needed for PBT). However, since the project steering specifies "no additional external dependencies," property-based tests will be implemented using a lightweight custom generator approach within Jest, or the properties will be tested with parameterized tests covering wide input ranges. Given `fast-check` is a dev-only testing utility, we'll confirm with the team — alternatively, properties can be validated with exhaustive parameterized tests using Jest's `test.each`.

**Decision**: Implement property tests using Jest's `test.each` with generated test data arrays to approximate property-based testing without adding `fast-check` as a dependency. Each property will be tested with 100+ generated inputs created by helper generator functions in the test files.

### Test File Structure

```
app/api/products/__tests__/
  route.test.ts              → Tests for GET/POST /api/products
  lowStock.route.test.ts     → Tests for GET /api/products/low-stock
  id.route.test.ts           → Tests for GET/PUT/DELETE /api/products/[id]

lib/__tests__/
  store.test.ts              → Store operations tests
  validators.test.ts         → Validation logic tests (property tests here)

components/__tests__/
  ProductTable.test.tsx      → Table rendering and highlighting
  AddProductForm.test.tsx    → Form validation and submission
  StockEditor.test.tsx       → Inline stock editing
  DeleteConfirmDialog.test.tsx → Deletion confirmation flow
```

### Property Test Configuration

- Minimum 100 iterations per property test
- Each property test references its design document property
- Tag format: **Feature: inventory-management, Property {number}: {property_text}**
- Generator helpers create random valid/invalid inputs for each test

### Test Coverage Matrix

| Requirement | Unit Tests | Property Tests | Properties Covered |
|-------------|-----------|---------------|-------------------|
| Req 1 (Create) | Happy path, edge cases | Props 1, 2 | Creation round-trip, validation |
| Req 2 (List) | Empty store, multiple | Prop 8 | Sorting by createdAt |
| Req 3 (Get by ID) | Found, not found | Props 1, 6 | Round-trip, UUID validation |
| Req 4 (Update) | Partial update, errors | Props 3, 4 | Update validation, field preservation |
| Req 5 (Delete) | Found, not found | Props 5, 6 | Deletion, UUID validation |
| Req 6 (Low stock) | Filtered, empty | Prop 7 | Filter + ordering |
| Req 7 (Table UI) | Columns, empty, error | Prop 10 | Row highlighting |
| Req 8 (Form) | Fields, submit, errors | — | Example-based |
| Req 9 (Stock edit) | Edit flow, cancel, error | — | Example-based |
| Req 10 (Delete UI) | Dialog, confirm, cancel | — | Example-based |
| Req 11 (API format) | Method not allowed, 500 | Prop 9 | Response structure |
| Req 12 (Tests meta) | — | — | Satisfied by test suite existence |

### Mocking Strategy

- **Route Handler tests**: Mock `lib/store.ts` module to isolate HTTP behavior from storage.
- **Store tests**: Test against the real in-memory Map, use `clear()` in `beforeEach`.
- **Component tests**: Mock `fetch` globally using Jest to simulate API responses.
- **Validator tests**: No mocking needed — pure functions with no dependencies.
