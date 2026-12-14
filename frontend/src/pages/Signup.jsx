import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PasswordInput from "../components/PasswordInput";
import { useSignup } from "../hooks/useSignup";

const getPasswordAnalysis = (value) => {
  const checks = [
    { id: "length", label: "At least 6 characters", passed: value.length >= 6 },
    { id: "upper", label: "One uppercase letter (A-Z)", passed: /[A-Z]/.test(value) },
    { id: "lower", label: "One lowercase letter (a-z)", passed: /[a-z]/.test(value) },
    { id: "number", label: "One number (0-9)", passed: /[0-9]/.test(value) },
    { id: "special", label: "One special character (!@#$...)", passed: /[^A-Za-z0-9]/.test(value) },
  ];

  const score = checks.filter((c) => c.passed).length;

  let strengthLabel = "";
  let strengthTone = "none";

  if (value.length > 0) {
    if (score <= 2) {
      strengthLabel = "Weak";
      strengthTone = "weak";
    } else if (score === 3) {
      strengthLabel = "Fair";
      strengthTone = "fair";
    } else if (score === 4) {
      strengthLabel = "Good";
      strengthTone = "good";
    } else {
      strengthLabel = "Strong";
      strengthTone = "strong";
    }
  }

  return { checks, score, strengthLabel, strengthTone };
};

const Signup = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [validationError, setValidationError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const redirectTimerRef = useRef(null);

  const { signup, error: apiError, isLoading, setError: setApiError } = useSignup();
  const navigate = useNavigate();

  const passwordAnalysis = useMemo(() => getPasswordAnalysis(password), [password]);
  const passwordsMismatch = Boolean(confirmPassword && password !== confirmPassword);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading || successMessage) return;

    setValidationError("");
    setApiError("");

    const trimmedUsername = username.trim();

    if (!trimmedUsername || !password || !confirmPassword) {
      setValidationError("All fields are required.");
      return;
    }

    if (trimmedUsername.length < 3) {
      setValidationError("Username must be at least 3 characters long.");
      return;
    }

    if (password.length < 6) {
      setValidationError("Password must be at least 6 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setValidationError("Passwords do not match.");
      return;
    }

    const result = await signup(trimmedUsername, password);
    if (result) {
      setSuccessMessage("Account created. Redirecting to login...");
      redirectTimerRef.current = setTimeout(() => {
        navigate("/login", {
          replace: true,
          state: { message: "Account created successfully. Please sign in." },
        });
      }, 900);
    }
  };

  const displayError = validationError || apiError;

  return (
    <section className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h1>Create account</h1>
          <p className="auth-subtitle">Choose a username and password to get started.</p>
        </div>

        {displayError && (
          <div className="alert alert-error" role="alert">
            {displayError}
          </div>
        )}

        {successMessage && (
          <div className="alert alert-success" role="status">
            {successMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <div className="form-group">
            <label htmlFor="signup-username">Username</label>
            <input
              id="signup-username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Minimum 3 characters"
              autoComplete="username"
              disabled={isLoading || Boolean(successMessage)}
              aria-invalid={Boolean(displayError && username.trim().length < 3)}
            />
          </div>

          <PasswordInput
            id="signup-password"
            label="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 6 characters"
            autoComplete="new-password"
            disabled={isLoading || Boolean(successMessage)}
            hasError={Boolean(displayError && password.length < 6)}
          />

          <div className="password-strength" aria-live="polite">
            <div className="strength-header">
              <span className="strength-title">Password strength</span>
              {passwordAnalysis.strengthLabel && (
                <span className={`strength-badge strength-${passwordAnalysis.strengthTone}`}>
                  {passwordAnalysis.strengthLabel}
                </span>
              )}
            </div>
            <div className="strength-bars" aria-hidden="true">
              {[1, 2, 3, 4, 5].map((level) => (
                <span
                  key={level}
                  className={`strength-bar ${
                    passwordAnalysis.score >= level ? `is-filled strength-${passwordAnalysis.strengthTone}` : ""
                  }`}
                />
              ))}
            </div>
            <ul className="requirements-list">
              {passwordAnalysis.checks.map((item) => (
                <li key={item.id} className={item.passed ? "is-met" : ""}>
                  <span className="req-icon" aria-hidden="true">
                    {item.passed ? "✓" : "○"}
                  </span>
                  <span>{item.label}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <PasswordInput
              id="signup-confirm-password"
              label="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your password"
              autoComplete="new-password"
              disabled={isLoading || Boolean(successMessage)}
              hasError={passwordsMismatch}
            />
            {passwordsMismatch && (
              <p className="field-hint field-hint-error" role="alert">
                Passwords do not match.
              </p>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={isLoading || Boolean(successMessage)}
          >
            {isLoading ? (
              <>
                <span className="spinner" aria-hidden="true" />
                <span>Creating account...</span>
              </>
            ) : (
              "Create Account"
            )}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </section>
  );
};

export default Signup;
