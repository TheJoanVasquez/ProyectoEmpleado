// src/common/util/staticResponse.ts
/**
 * Utilidad para generar respuestas consistentes en toda la API.
 */
export const StaticResponse = {
  success: (message: string, data?: any, code: number = 200) => ({
    success: true,
    statusCode: code,
    message,
    data: data ?? null,
    timestamp: new Date().toISOString(),
  }),

  error: (message: string, error?: any, code: number = 400) => ({
    success: false,
    statusCode: code,
    message,
    error:
      error?.response?.message ||
      error?.message ||
      (typeof error === 'string' ? error : null),
    timestamp: new Date().toISOString(),
  }),

  empty: (message: string) => ({
    success: true,
    statusCode: 200,
    message,
    data: null,
    timestamp: new Date().toISOString(),
  }),
};
