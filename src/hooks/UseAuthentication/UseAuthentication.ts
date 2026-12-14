import { useState } from "react";
import { useNavigate } from "react-router-dom";

interface UseAuthenticationReturn {
  email: string;
  password: string;
  loading: boolean;
  error: string | null;
  setEmail: (value: string) => void;
  setPassword: (value: string) => void;
  login: () => Promise<void>;
}

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "") ||
  "https://vehicle-inspection-app-server.onrender.com";
const AUTH_ROUTE = import.meta.env.VITE_API_AUTH_ROUTE || "/api/auth";

export const useAuthentication = (): UseAuthenticationReturn => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const login = async () => {
    const normalizedEmail = email.trim();

    if (!normalizedEmail || !password) {
      setError("Ingresa tu correo electrónico y contraseña.");
      return;
    }

    if (loading) {
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const res = await fetch(`${API_BASE_URL}${AUTH_ROUTE}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: normalizedEmail, password }),
      });

      const responseBody: unknown = await res.json().catch(() => null);
      const data =
        typeof responseBody === "object" && responseBody !== null
          ? (responseBody as Record<string, unknown>)
          : {};

      if (!res.ok) {
        setError(
          typeof data.message === "string"
            ? data.message
            : "Error al iniciar sesión"
        );
        return;
      }

      if (typeof data.token === "string" && data.token.length > 0) {
        sessionStorage.setItem("token", data.token);
        if (data.user !== undefined) {
          sessionStorage.setItem("user", JSON.stringify(data.user));
        }
        navigate("/dashboard");
      } else {
        setError("Token ausente en la respuesta");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo conectar con el servidor. Inténtalo nuevamente."
      );
    } finally {
      setLoading(false);
    }
  };

  return {
    email,
    password,
    loading,
    error,
    setEmail,
    setPassword,
    login,
  };
};
