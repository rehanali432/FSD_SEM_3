/**
 * Escapes special RegExp characters in user-supplied search terms.
 */
export function escapeRegex(input = "") {
  return String(input).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function parsePagination(query = {}, defaultLimit = 12, maxLimit = 100) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const rawLimit = Number.parseInt(query.limit, 10) || defaultLimit;
  const limit = Math.min(maxLimit, Math.max(1, rawLimit));
  const skip = (page - 1) * limit;

  return { page, limit, skip };
}

export function buildPaginationMeta(total, page, limit) {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  return {
    total,
    page,
    limit,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
}

/**
 * Safely converts a query sort token (e.g., "-dueDate" or "title") into a
 * Mongoose sort object, restricted to an allowlist of fields.
 */
export function buildSortOption(sortParam, allowedFields = [], defaultSort = { createdAt: -1 }) {
  if (!sortParam || typeof sortParam !== "string") {
    return defaultSort;
  }

  const trimmed = sortParam.trim();
  const isDescending = trimmed.startsWith("-");
  const field = isDescending ? trimmed.slice(1) : trimmed;

  if (!allowedFields.includes(field)) {
    return defaultSort;
  }

  return { [field]: isDescending ? -1 : 1 };
}
