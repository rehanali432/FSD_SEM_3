import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: "24px" }}>
      <div className="surface-panel" style={{ padding: "36px", maxWidth: "440px", textAlign: "center" }}>
        <p className="font-mono small-caption">404 · PAGE NOT FOUND</p>
        <h1 className="font-serif" style={{ fontSize: "28px", margin: "8px 0" }}>
          This desk section doesn&apos;t exist
        </h1>
        <p className="muted-text" style={{ fontSize: "14px", marginBottom: "20px" }}>
          Check the address or return to your academic dashboard.
        </p>
        <Link to="/dashboard" className="btn btn-primary">
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
