import { useState } from "react";
import axios from "axios";
import type { AxiosError, AxiosRequestConfig } from "axios";
import { apiClient } from "../axios/axios";

interface ApiErrorResponse {
  message?: string;
}

function extractErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const axiosErr = err as AxiosError<ApiErrorResponse>;
    return (
      axiosErr.response?.data?.message ||
      axiosErr.message ||
      "Something went wrong"
    );
  }
  return "Something went wrong";
}

export function usePostRequest<TResponse = unknown, TPayload = unknown>() {
  const [data, setData] = useState<TResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  async function postRequest(
    url: string,
    payload: TPayload,
    config?: AxiosRequestConfig,
  ): Promise<TResponse> {
    setLoading(true);
    setError(null);

    try {
      const response = await apiClient.post<TResponse>(url, payload, config);
      setData(response.data);
      return response.data;
    } catch (err) {
      const message = extractErrorMessage(err);
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }

  return { postRequest, data, error, loading };
}

export function useGetRequest<TResponse = unknown>() {
  const [data, setData] = useState<TResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  async function getRequest(
    url: string,
    config?: AxiosRequestConfig,
  ): Promise<TResponse> {
    setLoading(true);
    setError(null);

    try {
      const response = await apiClient.get<TResponse>(url, config);
      setData(response.data);
      return response.data;
    } catch (err) {
      const message = extractErrorMessage(err);
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }

  return { getRequest, data, error, loading };
}
