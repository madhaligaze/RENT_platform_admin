"use server";

import { redirect, unstable_rethrow } from "next/navigation";
import type { DictRowInput, PropertyInput, SiteSettings, TypeInput } from "@/shared/contract";
import { adminApi, ApiError, clearToken, publicAdminApi, setToken } from "../api";

/**
 * Действия админки. Каждое — вызов API бэкенда с токеном пользователя.
 * Бэкенд сам проверяет права, валидирует данные и сбрасывает кэш витрины.
 */

export type ActionResult<T = undefined> = { ok: true; data?: T } | { ok: false; error: string };
export type PropertyInputT = PropertyInput;
export type TypeInputT = TypeInput;

async function call<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { ok: true, data: await fn() };
  } catch (e) {
    unstable_rethrow(e); // redirect() на вход при истёкшей сессии
    if (e instanceof ApiError) return { ok: false, error: e.message };
    console.error("[admin]", e);
    return { ok: false, error: "Нет связи с сервером — попробуйте ещё раз" };
  }
}

const json = (method: string, body?: unknown): RequestInit => ({ method, body: body === undefined ? undefined : JSON.stringify(body) });

/* ---------- вход ---------- */

export async function login(_prev: { error?: string; email?: string } | undefined, form: FormData): Promise<{ error?: string; email?: string }> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const next = String(form.get("next") ?? "/");
  try {
    const r = await publicAdminApi<{ token: string; maxAge: number }>("/auth/login", { email, password });
    await setToken(r.token, r.maxAge);
  } catch (e) {
    return { error: e instanceof ApiError ? e.message : "Сервер недоступен — попробуйте позже", email };
  }
  redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/");
}

export async function logout() {
  await clearToken();
  redirect("/login");
}

/* ---------- объекты ---------- */

export async function saveProperty(input: PropertyInputT): Promise<ActionResult<{ id: string; slug: string; code: string }>> {
  return call(() =>
    input.id
      ? adminApi<{ id: string; slug: string; code: string }>(`/properties/${input.id}`, json("PUT", input))
      : adminApi<{ id: string; slug: string; code: string }>("/properties", json("POST", input)),
  );
}

export async function setPropertyStatus(id: string, status: PropertyInput["status"]): Promise<ActionResult> {
  return call(async () => void (await adminApi(`/properties/${id}`, json("PATCH", { status }))));
}

export async function toggleFeatured(id: string, featured: boolean): Promise<ActionResult> {
  return call(async () => void (await adminApi(`/properties/${id}`, json("PATCH", { featured }))));
}

export async function deleteProperty(id: string): Promise<ActionResult> {
  return call(async () => void (await adminApi(`/properties/${id}`, json("DELETE"))));
}

/* ---------- медиа ---------- */

export async function reorderMedia(ids: string[]): Promise<ActionResult> {
  return call(async () => void (await adminApi("/media/order", json("PUT", { ids }))));
}

export async function deleteMedia(id: string): Promise<ActionResult> {
  return call(async () => void (await adminApi(`/media/${id}`, json("DELETE"))));
}

/* ---------- типы помещений и справочники ---------- */

export async function saveType(input: TypeInputT): Promise<ActionResult<{ id: number }>> {
  return call(() =>
    input.id ? adminApi<{ id: number }>(`/types/${input.id}`, json("PUT", input)) : adminApi<{ id: number }>("/types", json("POST", input)),
  );
}

export async function deleteType(id: number): Promise<ActionResult> {
  return call(async () => void (await adminApi(`/types/${id}`, json("DELETE"))));
}

export async function reorderTypes(ids: number[]): Promise<ActionResult> {
  return call(async () => void (await adminApi("/types/order", json("PUT", { ids }))));
}

export async function saveDistricts(rows: DictRowInput[]): Promise<ActionResult> {
  return call(async () => void (await adminApi("/districts", json("PUT", rows))));
}

export async function saveAmenities(rows: DictRowInput[]): Promise<ActionResult> {
  return call(async () => void (await adminApi("/amenities", json("PUT", rows))));
}

/* ---------- контент сайта ---------- */

export async function saveSite(value: SiteSettings): Promise<ActionResult> {
  return call(async () => void (await adminApi("/site", json("PUT", value))));
}

export async function testTelegram(chatId: string): Promise<ActionResult> {
  return call(async () => void (await adminApi("/notify/test-telegram", json("POST", { chatId }))));
}

/* ---------- заявки ---------- */

export async function updateLead(id: string, patch: { status?: "new" | "in_progress" | "done" | "spam"; note?: string }): Promise<ActionResult> {
  return call(async () => void (await adminApi(`/leads/${id}`, json("PATCH", patch))));
}

export async function deleteLead(id: string): Promise<ActionResult> {
  return call(async () => void (await adminApi(`/leads/${id}`, json("DELETE"))));
}

/* ---------- пользователи ---------- */

export async function createUser(input: { email: string; name: string; password: string; role: "owner" | "manager" }): Promise<ActionResult> {
  return call(async () => void (await adminApi("/users", json("POST", input))));
}

export async function deleteUser(id: string): Promise<ActionResult> {
  return call(async () => void (await adminApi(`/users/${id}`, json("DELETE"))));
}

export async function changePassword(input: { current: string; next: string }): Promise<ActionResult> {
  return call(async () => {
    const r = await adminApi<{ token: string; maxAge: number }>("/auth/password", json("POST", input));
    await setToken(r.token, r.maxAge); // остальные устройства разлогинятся, это — нет
    return undefined;
  });
}
