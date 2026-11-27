import { backendUrl, getToken } from "@/lib/api";

/**
 * Загрузка фото: браузер → сервер админки → бэкенд (токен из httpOnly-cookie браузеру недоступен).
 * Бэкенд режет фото на webp-варианты и кладёт в R2.
 */
export async function POST(req: Request) {
  const token = await getToken();
  if (!token) return Response.json({ error: "Нужно войти" }, { status: 401 });
  const form = await req.formData();
  const res = await fetch(`${backendUrl()}/admin/media`, {
    method: "POST",
    headers: { authorization: `Bearer ${token}` },
    body: form,
    signal: AbortSignal.timeout(180_000),
  });
  const body = await res.json().catch(() => ({ error: `Ошибка сервера (${res.status})` }));
  return Response.json(body, { status: res.status });
}
