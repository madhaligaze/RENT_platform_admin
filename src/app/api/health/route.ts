/**
 * Проверка живости для Railway: отвечает, если сервер админки запущен.
 * Не требует входа и не ходит в бэкенд.
 */
export function GET() {
  return Response.json({ ok: true, service: "admin" });
}
