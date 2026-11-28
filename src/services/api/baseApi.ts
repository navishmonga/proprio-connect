import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { RootState } from "@/store";

// API-01 fix: use the same base URL as apiClient.ts — always include /v1 to match backend versioning
const baseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api/v1";


export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token;
      if (token) {
        headers.set("authorization", `Bearer ${token}`);
      }
      // FE-08 fix: Do NOT set Content-Type: application/json unconditionally,
      // as it overrides FormData multipart boundaries during file uploads.
      // fetchBaseQuery automatically handles JSON Content-Type when body is an object.
      return headers;
    },
  }),
  tagTypes: [
    "Auth",
    "User",
    "Property",
    "Tenant",
    "Maintenance",
    "Payment",
    "Message",
    "Notification",
  ],
  endpoints: () => ({}),
});

