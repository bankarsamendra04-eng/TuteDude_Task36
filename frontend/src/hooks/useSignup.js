import { useState } from "react";
import { useAuth } from "./useAuth";
import { useToast } from "./useToast";

export const useSignup = () => {
  const { register } = useAuth();
  const { showSuccess, showError } = useToast();
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const signup = async (username, password) => {
    if (isLoading) return null;
    setError("");
    setIsLoading(true);
    try {
      const data = await register({ username, password });
      showSuccess("Account created successfully. Please log in.");
      return data;
    } catch (err) {
      const message = err.message || "Registration failed.";
      setError(message);
      showError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  return { signup, error, isLoading, setError };
};
