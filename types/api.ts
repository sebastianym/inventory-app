/** Standard API response wrapper used by all Route Handlers. */
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
