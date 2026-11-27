import Link from "next/link";
import { Plus } from "lucide-react";
import { getAdminProperties, getLeads } from "@/lib/admin-data";
import { PageHeader } from "@/components/admin/ui";
import { leadStatusMeta, statusMeta } from "@/components/admin/meta";
import { formatArea, formatDateTimeKz } from "@/shared/format";
import { cn } from "@/shared/cn";

// Страница за авторизацией, данные всегда свежие — мгновенная навигация не нужна.
export const instant = false;

export const metadata = { title: "Сводка" };


export default async function Dashboard() {
  const [props, leads] = await Promise.all([getAdminProperties(), getLeads()]);
  const by = (s: keyof typeof statusMeta) => props.filter((p) => p.status === s);
  const freeArea = by("available").reduce((s, p) => s + p.area, 0);
  const fresh = leads.filter((l) => l.status === "new");
  const noPhotos = props.filter((p) => p.photoCount === 0 && p.status !== "hidden");

  const stats = [
    { label: "Свободно", value: by("available").length, sub: formatArea(freeArea, "ru"), tone: "bg-ok", href: "/objects" },
    { label: "Бронь", value: by("reserved").length, tone: "bg-wait", href: "/objects" },
    { label: "Сдано", value: by("rented").length, tone: "bg-off", href: "/objects" },
    { label: "Новые заявки", value: fresh.length, tone: "bg-[#3355ff]", href: "/leads" },
  ];

  return (
    <div className="max-w-6xl">
      <PageHeader
        title="Сводка"
        description="Что сейчас свободно и кто ждёт ответа."
        actions={
          <Link href="/objects/new" className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[0.92rem] font-medium text-white">
            <Plus className="size-4" /> Добавить объект
          </Link>
        }
      />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="rounded-2xl border border-ink/8 bg-white/70 p-5 transition-colors hover:border-ink/30">
            <span className="flex items-center gap-2 text-sm text-ink-3">
              <span className={cn("size-2 rounded-full", s.tone)} />
              {s.label}
            </span>
            <span className="t-num mt-3 block text-[2.8rem] font-light leading-none tracking-[-0.05em]">{s.value}</span>
            {s.sub && <span className="mt-1 block text-sm text-ink-3">{s.sub}</span>}
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-ink/8 bg-white/70 p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-medium tracking-[-0.02em]">Последние заявки</h2>
            <Link href="/leads" className="text-sm text-ink-3 underline underline-offset-4">
              Все
            </Link>
          </div>
          {leads.length === 0 ? (
            <p className="text-ink-3">Заявок пока нет. Они появятся здесь и придут в Telegram, если он настроен в «Контент сайта → Уведомления».</p>
          ) : (
            <ul className="divide-y divide-ink/8">
              {leads.slice(0, 6).map((l) => (
                <li key={l.id}>
                  <Link href="/leads" className="flex items-center gap-3 py-3">
                    <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-[11px]", leadStatusMeta[l.status].cls)}>{leadStatusMeta[l.status].label}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate">{l.name}</span>
                      <span className="block truncate text-sm text-ink-3">{l.property ? `${l.property.code} · ${l.property.title}` : "Общая заявка"}</span>
                    </span>
                    <span className="shrink-0 font-mono text-xs text-ink-3">{formatDateTimeKz(l.createdAt)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="rounded-2xl border border-ink/8 bg-white/70 p-5">
          <h2 className="mb-4 text-lg font-medium tracking-[-0.02em]">Требует внимания</h2>
          {noPhotos.length === 0 ? (
            <p className="text-ink-3">Всё в порядке: у всех опубликованных объектов есть фото.</p>
          ) : (
            <ul className="divide-y divide-ink/8">
              {noPhotos.map((p) => (
                <li key={p.id}>
                  <Link href={`/objects/${p.id}`} className="flex items-center justify-between gap-3 py-3 hover:text-ink-3">
                    <span className="truncate">
                      <span className="font-mono text-xs text-ink-3">{p.code}</span> {p.title}
                    </span>
                    <span className="shrink-0 text-sm text-danger">нет фото</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
