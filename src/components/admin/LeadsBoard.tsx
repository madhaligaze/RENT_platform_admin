"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { MessageCircle, Phone, Trash2 } from "lucide-react";
import type { AdminLead } from "@/lib/admin-data";
import { deleteLead, updateLead } from "@/lib/actions/admin";
import { telHref, whatsappHref } from "@/shared/contact";
import { cn } from "@/shared/cn";
import { formatDateTimeKz } from "@/shared/format";
import { Button, Textarea, leadStatusMeta, useToast } from "./ui";

type Status = keyof typeof leadStatusMeta;


export function LeadsBoard({ leads, siteUrl }: { leads: AdminLead[]; siteUrl: string }) {
  const [filter, setFilter] = useState<Status | "">("");
  const [local, setLocal] = useState<Record<string, Partial<AdminLead> | null>>({});
  const router = useRouter();
  const toast = useToast();

  const list = useMemo(
    () =>
      leads
        .filter((l) => local[l.id] !== null)
        .map((l) => ({ ...l, ...(local[l.id] ?? {}) }) as AdminLead)
        .filter((l) => !filter || l.status === filter)
        // новые - наверху: состояние показываем положением, а не цветом
        .sort((a, b) => Number(b.status === "new") - Number(a.status === "new")),
    [leads, local, filter],
  );
  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const l of leads) c[l.status] = (c[l.status] ?? 0) + 1;
    return c;
  }, [leads]);

  const patch = async (id: string, p: { status?: Status; note?: string }, okText?: string) => {
    setLocal((m) => ({ ...m, [id]: { ...(m[id] ?? {}), ...p } }));
    const r = await updateLead(id, p);
    if (!r.ok) toast(r.error, "error");
    else {
      if (okText) toast(okText);
      if (p.status) router.refresh();
    }
  };

  const remove = async (id: string) => {
    if (!confirm("Удалить заявку?")) return;
    setLocal((m) => ({ ...m, [id]: null }));
    const r = await deleteLead(id);
    if (!r.ok) toast(r.error, "error");
  };

  return (
    <div>
      <div className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {(["", "new", "in_progress", "done", "spam"] as const).map((s) => (
          <button
            key={s || "all"}
            type="button"
            onClick={() => setFilter(s)}
            className={cn("flex h-10 shrink-0 items-center gap-2 border px-4 text-sm", filter === s ? "border-ink font-semibold text-ink" : "border-ink/12 bg-white text-ink-2")}
          >
            {s ? leadStatusMeta[s].label : "Все"}
            <span className="font-mono text-xs opacity-60">{s ? (counts[s] ?? 0) : leads.length}</span>
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <p className="border border-dashed border-ink/15 p-10 text-center text-ink-3">Заявок нет</p>
      ) : (
        <ul className="space-y-3">
          {list.map((l) => (
            <li
              key={l.id}
              className={cn("border border-ink/8 bg-white/70 p-4 sm:p-5", (l.status === "done" || l.status === "spam") && "opacity-60")}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className={cn("text-lg leading-tight", l.status === "new" && "font-semibold")}>
                    {l.name}
                    {l.company && <span className="text-ink-3"> · {l.company}</span>}
                  </p>
                  <p className="mt-1 text-sm text-ink-3">
                    {formatDateTimeKz(l.createdAt)} · {l.locale.toUpperCase()}
                    {l.property ? (
                      <>
                        {" · "}
                        <a href={`${siteUrl}/ru/objects/${l.property.slug}`} target="_blank" className="underline underline-offset-2">
                          {l.property.code} {l.property.title}
                        </a>
                      </>
                    ) : (
                      " · общая заявка"
                    )}
                  </p>
                </div>
                <select
                  value={l.status}
                  onChange={(e) => patch(l.id, { status: e.target.value as Status })}
                  className={cn("h-9 border border-ink/15 bg-white px-3 text-sm", leadStatusMeta[l.status].cls)}
                  aria-label="Статус заявки"
                >
                  {(Object.keys(leadStatusMeta) as Status[]).map((s) => (
                    <option key={s} value={s}>
                      {leadStatusMeta[s].label}
                    </option>
                  ))}
                </select>
              </div>

              {l.message && <p className="mt-3 whitespace-pre-line bg-ink/4 p-3 text-[0.95rem]">{l.message}</p>}

              <div className="mt-4 flex flex-wrap gap-2">
                <a href={telHref(l.phone)} className="inline-flex h-10 items-center gap-2 bg-ink px-4 text-sm text-white">
                  <Phone className="size-4" /> <span className="t-num">{l.phone}</span>
                </a>
                <a
                  href={whatsappHref(l.phone, `Здравствуйте, ${l.name}! Это ORYN, вы оставляли заявку${l.property ? ` на ${l.property.code}` : ""}.`)}
                  target="_blank"
                  className="inline-flex h-10 items-center gap-2 border border-ink/15 px-4 text-sm"
                >
                  <MessageCircle className="size-4" /> WhatsApp
                </a>
                {l.email && (
                  <a href={`mailto:${l.email}`} className="inline-flex h-10 items-center border border-ink/15 px-4 text-sm">
                    {l.email}
                  </a>
                )}
                <Button variant="danger" size="sm" className="ml-auto h-10!" onClick={() => remove(l.id)} aria-label="Удалить">
                  <Trash2 className="size-4" />
                </Button>
              </div>

              <details className="mt-3 group">
                <summary className="cursor-pointer text-sm text-ink-3">{l.note ? "Заметка: " + l.note.slice(0, 60) : "Добавить заметку"}</summary>
                <Textarea
                  defaultValue={l.note ?? ""}
                  rows={2}
                  className="mt-2"
                  placeholder="Договорились о просмотре в пятницу…"
                  onBlur={(e) => e.target.value !== (l.note ?? "") && patch(l.id, { note: e.target.value }, "Заметка сохранена")}
                />
              </details>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
