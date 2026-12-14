import { useState } from "react";
import { useAuth } from "./useAuth";
import { useToast } from "./useToast";

export const useLogin = () => {
  const { login: authLogin } = useAuth();
  const { showSuccess, showError } = useToast();
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const login = async (username, password, rememberMe = true) => {
    if (isLoading) return null;
    setError("");
    setIsLoading(true);
    try {
      const data = await authLogin({ username, password }, rememberMe);
      showSuccess(`Welcome back, ${data.user.username}.`);
      return data;
    } catch (err) {
      const message = err.message || "Login failed.";
      setError(message);
      showError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  return { login, error, isLoading, setError };
};
