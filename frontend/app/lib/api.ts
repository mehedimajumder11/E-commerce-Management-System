import axios from "axios";
import type { ApiError } from "../types";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000",
  withCredentials: true,
});

export function getApiMessage(error: unknown, fallback: string) {
  const apiError = error as ApiError;
  const message = apiError.response?.data?.message ?? apiError.message;

  if (Array.isArray(message)) {
    return message.join(", ");
  }

  return message ?? fallback;
}
