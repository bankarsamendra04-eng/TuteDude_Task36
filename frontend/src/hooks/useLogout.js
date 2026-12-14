import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./useAuth";

export const useLogout = () => {
  const { logout: authLogout } = useAuth();
  const navigate = useNavigate();

  const logout = useCallback(
    (notify = true) => {
      authLogout(notify);
      navigate("/login", { replace: true });
    },
    [authLogout, navigate]
  );

  return { logout };
};
