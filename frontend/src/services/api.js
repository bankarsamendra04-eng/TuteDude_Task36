const rawBaseUrl =
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD
    ? "https://keystone-backend-jjut.onrender.com"
    : "http://localhost:5000");

const API_BASE_URL = rawBaseUrl.replace(/\/+$/, "");

const request = async (endpoint, options = {}) => {
  const { headers = {}, ...restOptions } = options;
  const normalizedEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${normalizedEndpoint}`, {
      ...restOptions,
      headers: {
        "Content-Type": "application/json",
        ...headers,
      },
    });
  } catch {
    throw new Error("Unable to connect to the server. Please make sure the backend is running.");
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    if (!response.ok) {
      const error = new Error(`Request failed with status ${response.status}.`);
      error.status = response.status;
      throw error;
    }
    throw new Error("Received an unexpected response from the server.");
  }

  if (!response.ok) {
    const error = new Error(data?.message || `Request failed with status ${response.status}.`);
    error.status = response.status;
    throw error;
  }

  return data;
};

export const registerUser = (credentials) => {
  return request("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
};

export const loginUser = (credentials) => {
  return request("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
};

export const fetchProtectedData = (token) => {
  return request("/api/protected", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};
