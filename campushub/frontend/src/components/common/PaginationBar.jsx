import { ChevronLeft, ChevronRight } from "lucide-react";

export default function PaginationBar({ pagination, onPageChange }) {
  if (!pagination || pagination.totalPages <= 1) return null;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "12px 16px",
        borderTop: "1px solid var(--border-hairline)",
        fontSize: "13px",
        color: "var(--ink-secondary)",
      }}
    >
      <span className="font-mono">
        Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
      </span>
      <div style={{ display: "flex", gap: "8px" }}>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={!pagination.hasPrevPage}
          onClick={() => onPageChange(pagination.page - 1)}
        >
          <ChevronLeft size={14} /> Previous
        </button>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={!pagination.hasNextPage}
          onClick={() => onPageChange(pagination.page + 1)}
        >
          Next <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}
