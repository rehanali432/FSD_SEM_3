import { useState } from "react";
import { KeyRound, Save, UserCheck } from "lucide-react";
import { authApi } from "../api/services";
import { getApiErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import StatusBadge from "../components/common/StatusBadge";
import { formatShortDate, getInitials } from "../utils/formatters";

export default function ProfilePage() {
  const { user, updateLocalUser } = useAuth();
  const { showToast } = useToast();

  const [profileForm, setProfileForm] = useState({
    name: user?.name || "",
    rollNumber: user?.rollNumber || "",
    department: user?.department || "",
    semester: user?.semester || 3,
    bio: user?.bio || "",
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState("");

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  const handleSaveProfile = async (event) => {
    event.preventDefault();
    setProfileError("");

    if (!profileForm.name.trim()) {
      setProfileError("Name is required.");
      return;
    }

    setSavingProfile(true);
    try {
      const updated = await authApi.updateProfile({
        name: profileForm.name.trim(),
        rollNumber: profileForm.rollNumber.trim(),
        department: profileForm.department.trim(),
        semester: Number(profileForm.semester),
        bio: profileForm.bio.trim(),
      });
      updateLocalUser(updated);
      showToast("Profile updated", "success");
    } catch (err) {
      setProfileError(getApiErrorMessage(err));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (event) => {
    event.preventDefault();
    setPasswordError("");

    if (passwordForm.newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters.");
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError("New password and confirmation do not match.");
      return;
    }

    setSavingPassword(true);
    try {
      await authApi.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      showToast("Password changed successfully", "success");
    } catch (err) {
      setPasswordError(getApiErrorMessage(err));
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Academic Profile</h1>
          <p className="page-subtitle">
            Manage your student details, current semester, and account password.
          </p>
        </div>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: "1.2fr 1fr" }}>
        <section className="surface-panel" style={{ padding: "24px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "14px", paddingBottom: "18px", borderBottom: "1px solid var(--border-hairline)", marginBottom: "18px" }}>
            <div className="avatar-circle" style={{ width: "52px", height: "52px", fontSize: "17px" }}>
              {getInitials(user?.name)}
            </div>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <strong style={{ fontSize: "18px" }}>{user?.name}</strong>
                <StatusBadge status={user?.role} />
              </div>
              <div className="small-caption font-mono" style={{ marginTop: "2px" }}>
                {user?.email}
              </div>
            </div>
          </div>

          {profileError && (
            <div className="form-error" role="alert" style={{ marginBottom: "14px" }}>
              {profileError}
            </div>
          )}

          <form onSubmit={handleSaveProfile} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="prof-name">Full Name</label>
                <input
                  id="prof-name"
                  className="input"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="prof-roll">Roll Number</label>
                <input
                  id="prof-roll"
                  className="input font-mono"
                  value={profileForm.rollNumber}
                  onChange={(e) => setProfileForm((p) => ({ ...p, rollNumber: e.target.value }))}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="prof-dept">Department</label>
                <input
                  id="prof-dept"
                  className="input"
                  value={profileForm.department}
                  onChange={(e) => setProfileForm((p) => ({ ...p, department: e.target.value }))}
                />
              </div>

              <div className="form-group">
                <label htmlFor="prof-sem">Current Semester</label>
                <select
                  id="prof-sem"
                  className="select"
                  value={profileForm.semester}
                  onChange={(e) => setProfileForm((p) => ({ ...p, semester: e.target.value }))}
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
              <label htmlFor="prof-bio">Academic Bio / Focus</label>
              <textarea
                id="prof-bio"
                className="textarea"
                rows={3}
                placeholder="Share your study interests or semester goals..."
                value={profileForm.bio}
                onChange={(e) => setProfileForm((p) => ({ ...p, bio: e.target.value }))}
              />
            </div>

            <div>
              <button type="submit" className="btn btn-primary" disabled={savingProfile}>
                <Save size={15} /> {savingProfile ? "Saving..." : "Save Profile"}
              </button>
            </div>
          </form>
        </section>

        <div className="dashboard-stack">
          <section className="surface-panel" style={{ padding: "24px" }}>
            <h2 className="panel-title" style={{ marginBottom: "14px", display: "flex", alignItems: "center", gap: "8px" }}>
              <KeyRound size={17} /> Change Password
            </h2>

            {passwordError && (
              <div className="form-error" role="alert" style={{ marginBottom: "14px" }}>
                {passwordError}
              </div>
            )}

            <form onSubmit={handleChangePassword} style={{ display: "flex", flexDirection: "column", gap: "13px" }}>
              <div className="form-group">
                <label htmlFor="curr-pass">Current Password</label>
                <input
                  id="curr-pass"
                  type="password"
                  className="input"
                  autoComplete="current-password"
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="new-pass">New Password</label>
                <input
                  id="new-pass"
                  type="password"
                  className="input"
                  autoComplete="new-password"
                  minLength={6}
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="conf-pass">Confirm New Password</label>
                <input
                  id="conf-pass"
                  type="password"
                  className="input"
                  autoComplete="new-password"
                  minLength={6}
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                  required
                />
              </div>

              <div>
                <button type="submit" className="btn btn-secondary" disabled={savingPassword}>
                  {savingPassword ? "Updating..." : "Update Password"}
                </button>
              </div>
            </form>
          </section>

          <section className="surface-panel" style={{ padding: "20px 24px" }}>
            <h2 className="panel-title" style={{ marginBottom: "10px", display: "flex", alignItems: "center", gap: "8px" }}>
              <UserCheck size={17} /> Account Summary
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "13.5px" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span className="muted-text">Role</span>
                <span className="font-mono">{user?.role}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span className="muted-text">Account Status</span>
                <span style={{ color: "var(--accent-success)", fontWeight: 600 }}>Active</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span className="muted-text">Joined</span>
                <span className="font-mono">{formatShortDate(user?.createdAt)}</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
