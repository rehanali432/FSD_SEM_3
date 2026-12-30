import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getApiErrorMessage } from "../api/client";
import BrandMark from "../components/common/BrandMark";

export default function RegisterPage() {
  const { isAuthenticated, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    rollNumber: "",
    department: "Computer Science & Engineering",
    semester: 3,
    password: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (form.password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setSubmitting(true);
    try {
      const user = await register({
        ...form,
        semester: Number(form.semester),
      });
      showToast(`Account created. Welcome, ${user.name}!`, "success");
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to create account."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-shell">
      <section className="auth-aside">
        <div>
          <BrandMark subtitle="Student Academic System" light />
          <h1>Organize your semester from day one.</h1>
          <p style={{ marginTop: "16px", color: "#dceceb", maxWidth: "40ch", fontSize: "15px" }}>
            Create your student workspace to enroll in shared campus subjects, add your own
            courses, track submission deadlines, and keep study notes indexed by subject.
          </p>
        </div>

        <div className="auth-demo-box">
          Registration creates a standard student account with private tasks, notes, and course
          records stored in MongoDB.
        </div>
      </section>

      <section className="auth-main">
        <div className="auth-card page-enter" style={{ maxWidth: "490px" }}>
          <h2 className="font-serif" style={{ fontSize: "26px", marginBottom: "6px" }}>
            Create Student Account
          </h2>
          <p className="muted-text" style={{ fontSize: "14px", marginBottom: "20px" }}>
            Set up your academic profile in under a minute.
          </p>

          {error && (
            <div className="form-error" role="alert" style={{ marginBottom: "16px" }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <div className="form-group">
              <label htmlFor="reg-name">Full Name</label>
              <input
                id="reg-name"
                type="text"
                className="input"
                placeholder="e.g. Rehan Ali"
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="reg-email">College Email</label>
                <input
                  id="reg-email"
                  type="email"
                  className="input"
                  placeholder="student@college.edu"
                  value={form.email}
                  onChange={(e) => updateField("email", e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="reg-roll">Roll Number</label>
                <input
                  id="reg-roll"
                  type="text"
                  className="input"
                  placeholder="e.g. 25B01010826"
                  value={form.rollNumber}
                  onChange={(e) => updateField("rollNumber", e.target.value)}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="reg-dept">Department</label>
                <input
                  id="reg-dept"
                  type="text"
                  className="input"
                  value={form.department}
                  onChange={(e) => updateField("department", e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="reg-sem">Semester</label>
                <select
                  id="reg-sem"
                  className="select"
                  value={form.semester}
                  onChange={(e) => updateField("semester", e.target.value)}
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                    <option key={sem} value={sem}>
                      Semester {sem}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="reg-pass">Password</label>
              <input
                id="reg-pass"
                type="password"
                className="input"
                placeholder="At least 6 characters"
                autoComplete="new-password"
                value={form.password}
                onChange={(e) => updateField("password", e.target.value)}
                minLength={6}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={submitting} style={{ marginTop: "4px" }}>
              {submitting ? "Creating account..." : "Create Account"}
              <ArrowRight size={16} />
            </button>
          </form>

          <p style={{ marginTop: "18px", fontSize: "13.5px", color: "var(--ink-secondary)" }}>
            Already registered?{" "}
            <Link to="/login" style={{ color: "var(--accent-primary)", fontWeight: 600 }}>
              Sign in here
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
