/** Number of pages needed, never less than 1. */
export const pageCount = (total: number, size: number) => Math.max(1, Math.ceil(total / size));