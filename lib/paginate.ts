/** Posts per listing page. Kept free of node imports so tests can load it directly. */
export const PAGE_SIZE = 20

export const pageCount = (total: number, size = PAGE_SIZE) => Math.max(1, Math.ceil(total / size))

/** `page` is 1-based. */
export const pageSlice = <T>(items: T[], page: number, size = PAGE_SIZE): T[] =>
  items.slice((page - 1) * size, page * size)
