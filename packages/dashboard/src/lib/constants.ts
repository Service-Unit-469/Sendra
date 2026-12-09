const apiUrlEnv = import.meta.env.VITE_API_URI?.trim() || (import.meta.env.DEV ? "http://localhost:4000/api/v1" : "/api/v1");
let apiUrl = apiUrlEnv;
if (apiUrl.endsWith("/")) {
  apiUrl = apiUrl.slice(0, -1);
}

if (!apiUrl.endsWith("/api/v1")) {
  apiUrl = `${apiUrl}/api/v1`;
}

export const API_URI = apiUrl;
export const AWS_REGION = import.meta.env.VITE_AWS_REGION ?? "us-east-1";

export const TOKEN_KEY = "sendra.token";

export const NO_AUTH_ROUTES = ["/auth/signup", "/auth/login", "/auth/reset", "/subscription", "/auth/verify", "/auth/forgot-password"];
