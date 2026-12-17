// ============================================================
// Module  : Shared Services
// File    : src/services/api.ts
//
// Purpose :
// Instance Axios terpusat untuk komunikasi frontend React
// dengan backend Go (REST / JSON API).
// ============================================================

import axios, { AxiosError, type AxiosInstance, type AxiosRequestConfig } from "axios";

export interface ApiErrorResponse {
  message?: string;
  error?: string;
}

const DEFAULT_BASE_URL = "/api";


function resolveBaseURL(): string {
  const envUrl = import.meta.env.VITE_API_BASE_URL as string | undefined;
  if (envUrl && envUrl.trim() !== "") {
    return envUrl.trim().replace(/\/+$/, "");
  }
  return DEFAULT_BASE_URL;
}

export function extractApiErrorMessage(err: unknown, fallback = "Terjadi kesalahan saat menghubungi server."): string {
  if (axios.isAxiosError<ApiErrorResponse>(err)) {
    const axiosErr = err as AxiosError<ApiErrorResponse>;
    const serverMsg = axiosErr.response?.data?.message || axiosErr.response?.data?.error;
    if (serverMsg && serverMsg.trim() !== "") {
      return serverMsg.trim();
    }
    if (axiosErr.code === "ECONNABORTED") {
      return "Waktu permintaan habis (timeout). Silakan coba lagi.";
    }
    if (!axiosErr.response) {
      return "Tidak dapat terhubung ke server API. Periksa koneksi atau status backend.";
    }
  }

  if (err instanceof Error && err.message.trim() !== "") {
    return err.message.trim();
  }

  return fallback;
}

const apiClient: AxiosInstance = axios.create({
  baseURL: resolveBaseURL(),
  timeout: 15000,
  headers: {
    Accept: "application/json",
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    const message = extractApiErrorMessage(error);
    return Promise.reject(new Error(message));
  }
);

export async function apiGet<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
  const res = await apiClient.get<T>(url, config);
  return res.data;
}

function formConfig(body: unknown, config?: AxiosRequestConfig): AxiosRequestConfig | undefined {
  if (typeof FormData !== "undefined" && body instanceof FormData) {
    return {
      ...config,
      headers: { ...(config?.headers ?? {}), "Content-Type": undefined },
    };
  }
  return config;
}

export async function apiPost<T, B = unknown>(url: string, body?: B, config?: AxiosRequestConfig): Promise<T> {
  const res = await apiClient.post<T>(url, body, formConfig(body, config));
  return res.data;
}

export async function apiPut<T, B = unknown>(url: string, body?: B, config?: AxiosRequestConfig): Promise<T> {
  const res = await apiClient.put<T>(url, body, formConfig(body, config));
  return res.data;
}

export async function apiDelete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
  const res = await apiClient.delete<T>(url, config);
  return res.data;
}




export { apiClient };
export default apiClient;

