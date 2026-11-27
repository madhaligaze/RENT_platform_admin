import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

/**
 * Клиент API бэкенда для админки. Токен лежит в httpOnly-cookie на домене админки,
 * запросы идут с сервера админки (браузер бэкенд не видит).
 */
export const TOKEN_COOKIE = "oryn_admin";

export const backendUrl = () => (process.env.BACKEND_URL ?? "http://localhost:4000").replace(/\/$/, "");
export const siteUrl = () => (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function getToken(): Promise<string | undefined> {
  return (await cookies()).get(TOKEN_COOKIE)?.value;
}

/** Запрос к /admin/* бэкенда. Без токена или с просроченным — на страницу входа. */
export async function adminApi<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await getToken();
  if (!token) redirect("/login");
  const isForm = typeof FormData !== "undefined" && init.body instanceof FormData;
  const res = await fetch(`${backendUrl()}/admin${path}`, {
    ...init,
    headers: {
      authorization: `Bearer ${token}`,
      ...(init.body && !isForm ? { "content-type": "application/json" } : {}),
      ...init.headers,
    },
    signal: init.signal ?? AbortSignal.timeout(isForm ? 120_000 : 15_000),
  });
  if (res.status === 401) redirect("/login?expired=1");
  const body = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) throw new ApiError(res.status, String(body.error ?? `Ошибка сервера (${res.status})`));
  return body as T;
}

/** Без токена — только для входа. */
export async function publicAdminApi<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${backendUrl()}/admin${path}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  });
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) throw new ApiError(res.status, String(data.error ?? `Ошибка сервера (${res.status})`));
  return data as T;
}

export async function setToken(token: string, maxAge: number) {
  (await cookies()).set(TOKEN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });
}

export async function clearToken() {
  (await cookies()).delete(TOKEN_COOKIE);
}
