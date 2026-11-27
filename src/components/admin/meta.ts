/** Подписи и цвета статусов. Обычный модуль (не "use client") — нужен и серверным страницам. */

export const statusMeta = {
  available: { label: "Свободно", dot: "bg-ok" },
  reserved: { label: "Бронь", dot: "bg-wait" },
  rented: { label: "Сдано", dot: "bg-off" },
  hidden: { label: "Скрыто", dot: "bg-ink/30" },
} as const;

export const leadStatusMeta = {
  new: { label: "Новая", cls: "bg-[#3355ff] text-white" },
  in_progress: { label: "В работе", cls: "bg-wait text-ink" },
  done: { label: "Закрыта", cls: "bg-ok/90 text-ink" },
  spam: { label: "Спам", cls: "bg-ink/10 text-ink-3" },
} as const;
