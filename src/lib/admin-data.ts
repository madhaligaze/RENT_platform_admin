import "server-only";
import type {
  AdminLead,
  AdminPropertyDetail,
  AdminPropertyRow,
  AdminSite,
  AdminTaxonomy,
  AdminUser,
  AdminUserRow,
} from "@/shared/contract";
import { adminApi } from "./api";

/** Данные админки — всегда свежие, напрямую из API бэкенда. */

export type { AdminLead, AdminPropertyRow };

export const getAdminTaxonomy = () => adminApi<AdminTaxonomy>("/taxonomy");
export const getAdminProperties = () => adminApi<AdminPropertyRow[]>("/properties");
export const getAdminProperty = (id: string) => adminApi<AdminPropertyDetail>(`/properties/${id}`);
export const getLeads = () => adminApi<AdminLead[]>("/leads");
export const getSiteForAdmin = () => adminApi<AdminSite>("/site");
export const getCounters = () => adminApi<{ newLeads: number }>("/counters");

export async function getUsers(): Promise<{ me: AdminUser; users: AdminUserRow[] }> {
  const [me, users] = await Promise.all([adminApi<AdminUser>("/me"), adminApi<AdminUserRow[]>("/users")]);
  return { me, users };
}
