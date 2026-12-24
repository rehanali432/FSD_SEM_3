import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getApiErrorMessage } from "../api/client";
import BrandMark from "../components/common/BrandMark";

export default function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const fromPath = location.state?.from?.pathname || "/dashboard";

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter both your email address and password.");
      return;
    }

    setSubmitting(true);
    try {
      const loggedInUser = await login({ email: email.trim(), password });
      showToast(`Welcome back, ${loggedInUser.name}`, "success");
      navigate(fromPath, { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to sign in."));
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoAccount = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError("");
  };

  return (
    <div className="auth-shell">
      <section className="auth-aside">
        <div>
          <BrandMark subtitle="Student Academic System" light />
          <h1>Keep courses, deadlines, and study notes in one calm desk.</h1>
          <ul className="auth-aside-list">
            <li style={{ display: "flex", gap: "10px", alignItems: "center" }}>
              <CheckCircle2 size={17} />
              <span>Track upcoming assignments and overdue deadlines by priority</span>
            </li>
            <li style={{ display: "flex", gap: "10px", alignItems: "center" }}>
              <CheckCircle2 size={17} />
              <span>Submit deliverables and review instructor feedback in place</span>
            </li>
            <li style={{ display: "flex", gap: "10px", alignItems: "center" }}>
              <CheckCircle2 size={17} />
              <span>Organize study tasks, lecture notes, and reference links</span>
            </li>
          </ul>
        </div>

        <div className="auth-demo-box">
          <div style={{ fontWeight: 600, marginBottom: "6px" }}>
            Demo Accounts (Seeded Semester Data)
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "8px" }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => fillDemoAccount("student@campushub.edu", "Student@123")}
            >
              Fill Student Demo
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => fillDemoAccount("admin@campushub.edu", "Admin@123")}
            >
              Fill Admin Demo
            </button>
          </div>
        </div>
      </section>

      <section className="auth-main">
        <div className="auth-card page-enter">
          <h2 className="font-serif" style={{ fontSize: "26px", marginBottom: "6px" }}>
            Sign in to CampusHub
          </h2>
          <p className="muted-text" style={{ fontSize: "14px", marginBottom: "22px" }}>
            Access your semester workspace, submissions, and study tasks.
          </p>

          {error && (
            <div className="form-error" role="alert" style={{ marginBottom: "16px" }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div className="form-group">
              <label htmlFor="login-email">Email Address</label>
              <input
                id="login-email"
                type="email"
                className="input"
                placeholder="you@college.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type="password"
                className="input"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Signing in..." : "Sign In"}
              <ArrowRight size={16} />
            </button>
          </form>

          <p style={{ marginTop: "20px", fontSize: "13.5px", color: "var(--ink-secondary)" }}>
            New to CampusHub?{" "}
            <Link to="/register" style={{ color: "var(--accent-primary)", fontWeight: 600 }}>
              Create a student account
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
