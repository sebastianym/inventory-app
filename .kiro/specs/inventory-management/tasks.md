# Implementation Plan: Inventory Management

## Overview

Implementación de un sistema de gestión de inventario con Next.js 16 App Router. Se construyen las capas de tipos, validación, almacenamiento en memoria, Route Handlers REST y componentes React interactivos (tabla, formulario, editor de stock, diálogo de eliminación). Los tests cubren cada capa usando Jest con React Testing Library.

## Tasks

- [x] 1. Set up type definitions and core interfaces
  - [x] 1.1 Create type definitions for Product and API response
    - Create `types/product.ts` with `Product`, `CreateProductInput`, and `UpdateProductInput` interfaces
    - Create `types/api.ts` with `ApiResponse<T>` generic interface
    - _Requirements: 11.1, 11.2_

- [x] 2. Implement validation layer
  - [x] 2.1 Implement validation functions
    - Create `lib/validators.ts` with `validateCreateProduct`, `validateUpdateProduct`, and `isValidUUID` functions
    - `validateCreateProduct`: validate name (1-100 chars, non-empty), category (1-50 chars, non-empty), price (> 0, <= 99999999, numeric), stock (>= 0, <= 99999999, numeric), minStock (> 0, <= 99999999, numeric)
    - `validateUpdateProduct`: validate only provided fields with same rules as create, allow partial input
    - `isValidUUID`: validate UUID v4 format using regex pattern
    - Return `ValidationResult` with `valid` boolean and optional `error` string identifying the invalid field
    - _Requirements: 1.2, 1.3, 1.4, 1.5, 1.6, 4.3, 4.4, 4.5, 4.7, 4.8_

  - [ ]* 2.2 Write property test for create validation (Property 2)
    - **Property 2: Create validation rejects invalid inputs**
    - Generate 100+ invalid inputs (empty name, name > 100 chars, empty category, category > 50 chars, price <= 0, price > 99999999, stock < 0, stock > 99999999, minStock <= 0, minStock > 99999999, non-numeric fields)
    - Verify `validateCreateProduct` returns `{ valid: false, error: "..." }` with non-empty error for every invalid input
    - **Validates: Requirements 1.2, 1.3, 1.4, 1.5, 1.6**

  - [ ]* 2.3 Write property test for update validation (Property 3)
    - **Property 3: Update validation rejects invalid inputs**
    - Generate 100+ partial update inputs where at least one provided field violates constraints
    - Verify `validateUpdateProduct` returns `{ valid: false, error: "..." }` with non-empty error
    - **Validates: Requirements 4.3, 4.4, 4.5, 4.7, 4.8**

  - [ ]* 2.4 Write property test for UUID validation (Property 6)
    - **Property 6: UUID format validation**
    - Generate 100+ strings that do NOT match UUID v4 format
    - Verify `isValidUUID` returns `false` for every invalid string
    - Also verify it returns `true` for valid UUID v4 strings
    - **Validates: Requirements 3.3, 5.3**

- [x] 3. Implement in-memory store
  - [x] 3.1 Implement store module with CRUD operations
    - Create `lib/store.ts` with a `Map<string, Product>` as storage
    - Implement `getAll()`: return all products sorted by `createdAt` descending
    - Implement `getById(id)`: return product or undefined
    - Implement `create(input)`: generate UUID via `crypto.randomUUID()`, set `createdAt` to ISO 8601, store and return product
    - Implement `update(id, input)`: merge partial input with existing product, preserve `id` and `createdAt`, return updated product or undefined
    - Implement `remove(id)`: delete from Map, return deleted product or undefined
    - Implement `getLowStock()`: filter products where `stock < minStock`, sort by `(stock - minStock)` ascending
    - Implement `clear()`: clear all entries (for testing)
    - _Requirements: 1.1, 2.1, 2.3, 3.1, 4.1, 4.6, 5.1, 6.1_

  - [ ]* 3.2 Write property test for creation round-trip (Property 1)
    - **Property 1: Product creation round-trip**
    - Generate 100+ valid `CreateProductInput` objects
    - For each, call `create()` then `getById()` with the returned id
    - Verify retrieved product matches input fields (name, category, price, stock, minStock), has valid UUID id, and valid ISO 8601 createdAt
    - **Validates: Requirements 1.1, 3.1**

  - [ ]* 3.3 Write property test for partial update preservation (Property 4)
    - **Property 4: Partial update preserves unmodified and immutable fields**
    - Generate products, then generate random partial updates (subset of mutable fields)
    - Verify updated fields match new values, non-specified fields unchanged, id and createdAt identical to original
    - **Validates: Requirements 4.1, 4.6**

  - [ ]* 3.4 Write property test for deletion (Property 5)
    - **Property 5: Deletion makes product non-retrievable**
    - Create products, delete them, verify `remove()` returns the deleted product and `getById()` returns undefined
    - **Validates: Requirements 5.1**

  - [ ]* 3.5 Write property test for low-stock filter and ordering (Property 7)
    - **Property 7: Low-stock filter correctness and ordering**
    - Generate collections of products with varying stock/minStock values
    - Verify `getLowStock()` returns exactly products where `stock < minStock`, ordered ascending by `(stock - minStock)`
    - **Validates: Requirements 6.1**

  - [ ]* 3.6 Write property test for listing sort order (Property 8)
    - **Property 8: Product listing sorted by creation date**
    - Create multiple products with different creation times
    - Verify `getAll()` returns them sorted by `createdAt` descending
    - **Validates: Requirements 2.1, 2.3**

- [x] 4. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 5. Implement API Route Handlers
  - [x] 5.1 Implement GET and POST /api/products route handler
    - Create `app/api/products/route.ts`
    - GET: call `getAll()`, return `{ success: true, data: products }` with status 200
    - POST: parse JSON body (handle invalid JSON with 400), validate with `validateCreateProduct`, create product, return `{ success: true, data: product }` with status 201
    - Wrap in try/catch for 500 errors
    - _Requirements: 1.1, 1.7, 2.1, 2.2, 2.3, 11.1, 11.2, 11.4_

  - [x] 5.2 Implement GET /api/products/low-stock route handler
    - Create `app/api/products/low-stock/route.ts`
    - GET: call `getLowStock()`, return `{ success: true, data: products }` with status 200
    - Wrap in try/catch for 500 errors
    - _Requirements: 6.1, 6.2, 6.3_

  - [x] 5.3 Implement GET, PUT, DELETE /api/products/[id] route handler
    - Create `app/api/products/[id]/route.ts`
    - Validate UUID format with `isValidUUID` (return 400 if invalid)
    - GET: call `getById(id)`, return product or 404
    - PUT: parse body, validate with `validateUpdateProduct`, call `update(id, input)`, return updated product or 404
    - DELETE: call `remove(id)`, return deleted product or 404
    - Preserve `id` and `createdAt` in PUT by excluding them from update input
    - Wrap in try/catch for 500 errors
    - _Requirements: 3.1, 3.2, 3.3, 4.1, 4.2, 4.6, 5.1, 5.2, 5.3, 11.3, 11.4_

  - [ ]* 5.4 Write unit tests for GET/POST /api/products
    - Mock `lib/store.ts`
    - Test: GET returns all products with status 200, empty array when no products
    - Test: POST creates product with valid input (status 201), rejects invalid body (400), handles invalid JSON (400)
    - Test: Unsupported methods return 405
    - _Requirements: 12.1, 12.2, 12.3, 12.7_

  - [ ]* 5.5 Write unit tests for GET /api/products/low-stock
    - Mock `lib/store.ts`
    - Test: Returns only products with stock < minStock (status 200), returns empty array when none qualify
    - Test: Handles internal errors (500)
    - _Requirements: 12.6, 12.7_

  - [ ]* 5.6 Write unit tests for GET/PUT/DELETE /api/products/[id]
    - Mock `lib/store.ts`
    - Test: GET returns product (200), returns 404 for non-existent, returns 400 for invalid UUID
    - Test: PUT updates product (200), rejects invalid fields (400), returns 404 for non-existent, preserves id/createdAt
    - Test: DELETE removes product (200), returns 404 for non-existent, returns 400 for invalid UUID
    - _Requirements: 12.3, 12.4, 12.5, 12.7_

  - [ ]* 5.7 Write property test for API response structure (Property 9)
    - **Property 9: API response structure invariant**
    - Test multiple API calls (valid creates, invalid creates, gets, updates, deletes)
    - Verify: 2xx responses have `{ success: true, data: ... }` without `error` field
    - Verify: 4xx/5xx responses have `{ success: false, error: "..." }` without `data` field
    - **Validates: Requirements 11.1, 11.2, 11.5**

- [x] 6. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 7. Implement UI components
  - [x] 7.1 Implement InventoryDashboard component
    - Create `components/InventoryDashboard.tsx` as a Client Component (`"use client"`)
    - Manage state: `products`, `isLoading`, `error`, `editingStockId`
    - Fetch products from `/api/products` on mount
    - Orchestrate child components (ProductTable, AddProductForm)
    - Handle refresh after create/update/delete operations
    - _Requirements: 7.2, 7.4, 7.5_

  - [x] 7.2 Implement ProductTable and ProductRow components
    - Create `components/ProductTable.tsx` with columns: name, category, price (2 decimals), stock, minStock, actions
    - Create `components/ProductRow.tsx` with edit stock and delete action buttons
    - Apply differentiated background class to rows where `stock < minStock`
    - Show empty state message when no products exist
    - _Requirements: 7.1, 7.3, 7.4_

  - [x] 7.3 Implement AddProductForm component
    - Create `components/AddProductForm.tsx` as Client Component
    - Fields: name (text, max 100), category (text, max 50), price (number, > 0), stock (number, >= 0), minStock (number, > 0)
    - Client-side validation with error messages next to invalid fields
    - On success: reset form, trigger product list refresh
    - On API error: display server error message
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_

  - [x] 7.4 Implement StockEditor component
    - Create `components/StockEditor.tsx` as Client Component
    - Show numeric input (0-999999) when editing
    - On confirm: PUT to `/api/products/[id]`, disable input during request, show success indicator for 2+ seconds
    - On error: restore previous value, show error message, re-enable editing
    - On cancel: close editor, restore original value
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5_

  - [x] 7.5 Implement DeleteConfirmDialog component
    - Create `components/DeleteConfirmDialog.tsx` as Client Component
    - Show modal with product name and confirm/cancel buttons
    - On confirm: DELETE to `/api/products/[id]`, remove row on success
    - On cancel: close dialog, no changes
    - On error: show error message, keep row visible
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5_

  - [x] 7.6 Wire page.tsx to render InventoryDashboard
    - Update `app/page.tsx` to import and render `InventoryDashboard`
    - Keep page.tsx as a Server Component shell that renders the Client Component
    - _Requirements: 7.1, 7.2_

- [x] 8. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 9. Write UI component tests
  - [ ]* 9.1 Write tests for ProductTable and ProductRow
    - Mock fetch to simulate API responses
    - Test: renders all columns correctly, applies low-stock highlighting class when `stock < minStock`, shows empty message when no products
    - **Property 10: Low-stock visual highlighting** — render multiple rows with varying stock/minStock, verify highlight class applied if and only if `stock < minStock`
    - **Validates: Requirements 7.1, 7.3, 7.4**

  - [ ]* 9.2 Write tests for AddProductForm
    - Mock fetch for POST requests
    - Test: renders all required fields, prevents submission with empty/invalid fields showing error messages, submits valid form, resets on success, shows API error on failure
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_

  - [ ]* 9.3 Write tests for StockEditor
    - Mock fetch for PUT requests
    - Test: shows numeric input on edit, disables during request, shows success indicator, restores value on error, closes on cancel
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5_

  - [ ]* 9.4 Write tests for DeleteConfirmDialog
    - Mock fetch for DELETE requests
    - Test: shows dialog with product name, calls DELETE on confirm, closes on cancel, shows error on failure
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5_

- [x] 10. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests use Jest's `test.each` with generated data arrays (100+ inputs per property) — no fast-check dependency
- All code comments must be in English
- Use `@/*` path alias for imports
- Mock `lib/store.ts` in API route handler tests to isolate HTTP behavior
- Store tests use the real Map with `clear()` in `beforeEach`
- Component tests mock `fetch` globally using Jest

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["2.1", "3.1"] },
    { "id": 2, "tasks": ["2.2", "2.3", "2.4", "3.2", "3.3", "3.4", "3.5", "3.6"] },
    { "id": 3, "tasks": ["5.1", "5.2", "5.3"] },
    { "id": 4, "tasks": ["5.4", "5.5", "5.6", "5.7"] },
    { "id": 5, "tasks": ["7.1"] },
    { "id": 6, "tasks": ["7.2", "7.3", "7.4", "7.5"] },
    { "id": 7, "tasks": ["7.6"] },
    { "id": 8, "tasks": ["9.1", "9.2", "9.3", "9.4"] }
  ]
}
```
