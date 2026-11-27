/**
 * Подписи статусов. Обычный модуль (не "use client") - нужен и серверным страницам.
 * Состояние - словом и весом, без цветных точек и плашек (правило в CLAUDE.md):
 * то, что требует действия, - жирнее; завершённое - приглушённо.
 */

export const statusMeta = {
  available: { label: "Свободно", cls: "font-semibold text-ink" },
  reserved: { label: "Бронь", cls: "text-ink" },
  rented: { label: "Сдано", cls: "text-ink-3" },
  hidden: { label: "Скрыто", cls: "text-ink-3 italic" },
} as const;

export const leadStatusMeta = {
  new: { label: "Новая", cls: "font-semibold text-ink" },
  in_progress: { label: "В работе", cls: "text-ink" },
  done: { label: "Закрыта", cls: "text-ink-3" },
  spam: { label: "Спам", cls: "text-ink-3 line-through" },
} as const;
