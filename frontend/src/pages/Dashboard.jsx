import { useEffect, useState } from "react";
import ConfirmDialog from "../components/ConfirmDialog";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { useLogout } from "../hooks/useLogout";
import { fetchProtectedData } from "../services/api";

const formatExpiration = (isoString) => {
  if (!isoString) return "Unavailable";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "Unavailable";
  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const Dashboard = () => {
  const { token, storageType, setExpiresAt } = useAuth();
  const { logout } = useLogout();
  const { showSuccess, showError } = useToast();

  const [protectedInfo, setProtectedInfo] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadProtectedData = async () => {
      if (!token) {
        logout(false);
        return;
      }

      setIsLoading(true);
      setError("");

      try {
        const data = await fetchProtectedData(token);
        if (isMounted) {
          setProtectedInfo(data);
          if (data.expiresAt) {
            setExpiresAt(data.expiresAt);
          }
        }
      } catch (err) {
        if (err.status === 401) {
          showError("Your session has expired. Please sign in again.");
          logout(false);
          return;
        }
        const message = err.message || "Unable to verify session.";
        if (isMounted) {
          setError(message);
          showError(message);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadProtectedData();

    return () => {
      isMounted = false;
    };
  }, [token, logout, setExpiresAt, showError]);

  const handleCopyUserId = async () => {
    const userId = protectedInfo?.userId;
    if (!userId) return;

    try {
      await navigator.clipboard.writeText(userId);
      setCopied(true);
      showSuccess("User ID copied to clipboard.");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showError("Unable to copy User ID.");
    }
  };

  const handleConfirmLogout = () => {
    setConfirmOpen(false);
    logout();
  };

  if (isLoading) {
    return (
      <div className="status-card" role="status">
        <span className="spinner spinner-dark" aria-hidden="true" />
        <span>Loading account overview...</span>
      </div>
    );
  }

  return (
    <section className="dashboard-container">
      <div className="dashboard-welcome">
        <div>
          <p className="eyebrow">Account Overview</p>
          <h1>Welcome, {protectedInfo?.username || "User"}</h1>
          <p className="auth-subtitle">
            Your session is active and verified against the backend.
          </p>
        </div>
      </div>

      {error ? (
        <div className="alert alert-error" role="alert">
          Access denied: {error}
        </div>
      ) : (
        <div className="dashboard-grid">
          <article className="info-card">
            <div className="card-header">
              <h2>Profile Information</h2>
              <span className="status-pill status-pill-active">
                <span className="status-dot" aria-hidden="true" />
                Authenticated
              </span>
            </div>

            <dl className="detail-list">
              <div className="detail-item">
                <dt>Username</dt>
                <dd>{protectedInfo?.username}</dd>
              </div>
              <div className="detail-item">
                <dt>User ID</dt>
                <dd className="detail-copy-row">
                  <span className="mono">{protectedInfo?.userId}</span>
                  <button
                    type="button"
                    className="btn btn-secondary btn-xs"
                    onClick={handleCopyUserId}
                  >
                    {copied ? "Copied" : "Copy ID"}
                  </button>
                </dd>
              </div>
              <div className="detail-item">
                <dt>Verification</dt>
                <dd>{protectedInfo?.message}</dd>
              </div>
            </dl>
          </article>

          <article className="info-card">
            <div className="card-header">
              <h2>Session Details</h2>
              <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                className="btn btn-secondary btn-sm"
              >
                Logout
              </button>
            </div>

            <dl className="detail-list">
              <div className="detail-item">
                <dt>Session Status</dt>
                <dd>Active</dd>
              </div>
              <div className="detail-item">
                <dt>Persistence</dt>
                <dd>
                  {storageType === "local"
                    ? "Remembered on this device (localStorage)"
                    : "Current browser session only (sessionStorage)"}
                </dd>
              </div>
              <div className="detail-item">
                <dt>Token Expires</dt>
                <dd>{formatExpiration(protectedInfo?.expiresAt)}</dd>
              </div>
            </dl>
          </article>
        </div>
      )}

      <ConfirmDialog
        isOpen={confirmOpen}
        title="Sign out?"
        message="You will need to sign in again to access your account dashboard."
        confirmLabel="Logout"
        onConfirm={handleConfirmLogout}
        onCancel={() => setConfirmOpen(false)}
      />
    </section>
  );
};

export default Dashboard;
