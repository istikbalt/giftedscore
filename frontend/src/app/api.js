// Gifted Score - Frontend API Client Helper

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api/v1";

/**
 * Custom fetch wrapper that automatically appends the JWT Authorization token
 * from localStorage if it exists, and handles JSON responses/errors.
 */
export async function apiFetch(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  
  // Set headers
  const headers = {
    ...options.headers,
  };
  
  // Append JWT token if logged in
  const token = localStorage.getItem("token");
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  
  // Automatically stringify body if it's an object and not FormData
  let body = options.body;
  if (body && typeof body === "object" && !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(body);
  }
  
  const config = {
    ...options,
    headers,
    body,
  };
  
  const response = await fetch(url, config);
  
  if (!response.ok) {
    let errorDetail = "Bir hata oluştu.";
    try {
      const errorData = await response.json();
      errorDetail = errorData.detail || errorDetail;
    } catch (e) {
      // JSON parsing failed
    }
    throw new Error(errorDetail);
  }
  
  // Return JSON if present, otherwise return raw response (useful for file downloads)
  const contentType = response.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    return await response.json();
  }
  
  return response;
}
