import "server-only";
import type { AdminUser } from "@/shared/contract";
import { adminApi } from "./api";

export type { AdminUser };

/** Текущий пользователь по токену; бэкенд проверяет подпись и версию сессии. Без сессии — на вход. */
export async function requireAdmin(): Promise<AdminUser> {
  return adminApi<AdminUser>("/me");
}
