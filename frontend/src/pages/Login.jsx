import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import PasswordInput from "../components/PasswordInput";
import { useLogin } from "../hooks/useLogin";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [validationError, setValidationError] = useState("");

  const { login, error: apiError, isLoading, setError: setApiError } = useLogin();
  const navigate = useNavigate();
  const location = useLocation();
  const statusMessage = location.state?.message || "";

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading) return;

    setValidationError("");
    setApiError("");

    const trimmedUsername = username.trim();

    if (!trimmedUsername || !password) {
      setValidationError("Please enter both your username and password.");
      return;
    }

    const result = await login(trimmedUsername, password, rememberMe);
    if (result) {
      navigate("/dashboard", { replace: true });
    }
  };

  const displayError = validationError || apiError;

  return (
    <section className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h1>Welcome back</h1>
          <p className="auth-subtitle">Sign in to your account to continue.</p>
        </div>

        {statusMessage && !displayError && (
          <div className="alert alert-success" role="status">
            {statusMessage}
          </div>
        )}

        {displayError && (
          <div className="alert alert-error" role="alert">
            {displayError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <div className="form-group">
            <label htmlFor="login-username">Username</label>
            <input
              id="login-username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              autoComplete="username"
              disabled={isLoading}
              aria-invalid={Boolean(displayError && !username.trim())}
            />
          </div>

          <PasswordInput
            id="login-password"
            label="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            autoComplete="current-password"
            disabled={isLoading}
            hasError={Boolean(displayError && !password)}
          />

          <div className="form-options">
            <label className="checkbox-label" htmlFor="remember-me">
              <input
                id="remember-me"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                disabled={isLoading}
              />
              <span>Remember me on this device</span>
            </label>
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={isLoading}>
            {isLoading ? (
              <>
                <span className="spinner" aria-hidden="true" />
                <span>Signing in...</span>
              </>
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        <p className="auth-footer">
          Don&apos;t have an account? <Link to="/signup">Create one</Link>
        </p>
      </div>
    </section>
  );
};

export default Login;
