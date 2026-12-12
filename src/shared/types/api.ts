// Error shape returned by every backend endpoint (DEV01 GlobalExceptionHandler).
export interface ApiError {
  status: number;
  code: string;
  message: string;
  fields?: Record<string, string> | null;
}
