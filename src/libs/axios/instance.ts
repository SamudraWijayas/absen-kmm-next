import axios from "axios";
import { getSession } from "next-auth/react";
import environment from "@/config/environment";

const clientInstance = axios.create({
  baseURL: environment.API_URL,
  timeout: 60 * 1000,
});

let inFlightSession: ReturnType<typeof getSession> | null = null;

clientInstance.interceptors.request.use(async (request) => {
  if (typeof window !== "undefined") {
    if (!inFlightSession) {
      inFlightSession = getSession().finally(() => {
        inFlightSession = null;
      });
    }
    const session = await inFlightSession;
    if (session?.accessToken) {
      request.headers.Authorization = `Bearer ${session.accessToken}`;
    }
  }
  return request;
});

export default clientInstance;
