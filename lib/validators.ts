import { CreateProductInput, UpdateProductInput } from "@/types/product";

/** Result of a validation check. */
export interface ValidationResult {
  valid: boolean;
  error?: string;
}

/** UUID v4 regex pattern: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx where y is [89ab]. */
const UUID_V4_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * Validates that a value is a non-empty string within a max length.
 * Returns an error message if invalid, or undefined if valid.
 */
function validateStringField(
  value: unknown,
  fieldName: string,
  maxLength: number
): string | undefined {
  if (typeof value !== "string") {
    return `${fieldName} must be a string`;
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return `${fieldName} must not be empty`;
  }
  if (trimmed.length > maxLength) {
    return `${fieldName} must be at most ${maxLength} characters`;
  }
  return undefined;
}

/**
 * Validates that a value is a number within given bounds.
 * Returns an error message if invalid, or undefined if valid.
 */
function validateNumberField(
  value: unknown,
  fieldName: string,
  options: { min: number; max: number; minInclusive: boolean }
): string | undefined {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return `${fieldName} must be a number`;
  }
  if (options.minInclusive) {
    if (value < options.min) {
      return `${fieldName} must be at least ${options.min}`;
    }
  } else {
    if (value <= options.min) {
      return `${fieldName} must be greater than ${options.min}`;
    }
  }
  if (value > options.max) {
    return `${fieldName} must be at most ${options.max}`;
  }
  return undefined;
}

/**
 * Validates the request body for creating a new product.
 * All fields are required and must meet the defined constraints.
 */
export function validateCreateProduct(body: unknown): ValidationResult {
  if (body === null || body === undefined || typeof body !== "object") {
    return { valid: false, error: "Request body must be an object" };
  }

  const input = body as Record<string, unknown>;

  // Validate name: required, string, 1-100 chars, non-empty after trim
  if (input.name === undefined || input.name === null) {
    return { valid: false, error: "name is required" };
  }
  const nameError = validateStringField(input.name, "name", 100);
  if (nameError) return { valid: false, error: nameError };

  // Validate category: required, string, 1-50 chars, non-empty after trim
  if (input.category === undefined || input.category === null) {
    return { valid: false, error: "category is required" };
  }
  const categoryError = validateStringField(input.category, "category", 50);
  if (categoryError) return { valid: false, error: categoryError };

  // Validate price: required, number, > 0, <= 99999999
  if (input.price === undefined || input.price === null) {
    return { valid: false, error: "price is required" };
  }
  const priceError = validateNumberField(input.price, "price", {
    min: 0,
    max: 99999999,
    minInclusive: false,
  });
  if (priceError) return { valid: false, error: priceError };

  // Validate stock: required, number, >= 0, <= 99999999
  if (input.stock === undefined || input.stock === null) {
    return { valid: false, error: "stock is required" };
  }
  const stockError = validateNumberField(input.stock, "stock", {
    min: 0,
    max: 99999999,
    minInclusive: true,
  });
  if (stockError) return { valid: false, error: stockError };

  // Validate minStock: required, number, > 0, <= 99999999
  if (input.minStock === undefined || input.minStock === null) {
    return { valid: false, error: "minStock is required" };
  }
  const minStockError = validateNumberField(input.minStock, "minStock", {
    min: 0,
    max: 99999999,
    minInclusive: false,
  });
  if (minStockError) return { valid: false, error: minStockError };

  return { valid: true };
}

/**
 * Validates the request body for updating an existing product.
 * All fields are optional, but if provided must meet the same constraints as create.
 */
export function validateUpdateProduct(body: unknown): ValidationResult {
  if (body === null || body === undefined || typeof body !== "object") {
    return { valid: false, error: "Request body must be an object" };
  }

  const input = body as Record<string, unknown>;

  // Validate name if provided
  if (input.name !== undefined) {
    const nameError = validateStringField(input.name, "name", 100);
    if (nameError) return { valid: false, error: nameError };
  }

  // Validate category if provided
  if (input.category !== undefined) {
    const categoryError = validateStringField(input.category, "category", 50);
    if (categoryError) return { valid: false, error: categoryError };
  }

  // Validate price if provided
  if (input.price !== undefined) {
    const priceError = validateNumberField(input.price, "price", {
      min: 0,
      max: 99999999,
      minInclusive: false,
    });
    if (priceError) return { valid: false, error: priceError };
  }

  // Validate stock if provided
  if (input.stock !== undefined) {
    const stockError = validateNumberField(input.stock, "stock", {
      min: 0,
      max: 99999999,
      minInclusive: true,
    });
    if (stockError) return { valid: false, error: stockError };
  }

  // Validate minStock if provided
  if (input.minStock !== undefined) {
    const minStockError = validateNumberField(input.minStock, "minStock", {
      min: 0,
      max: 99999999,
      minInclusive: false,
    });
    if (minStockError) return { valid: false, error: minStockError };
  }

  return { valid: true };
}

/**
 * Validates whether a string is a valid UUID v4.
 */
export function isValidUUID(id: string): boolean {
  return UUID_V4_REGEX.test(id);
}
