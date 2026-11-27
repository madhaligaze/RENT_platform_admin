"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, ImageOff, Search, Star } from "lucide-react";
import type { AdminPropertyRow } from "@/lib/admin-data";
import { setPropertyStatus, toggleFeatured } from "@/lib/actions/admin";
import { formatArea, formatNumber } from "@/shared/format";
import { cn } from "@/shared/cn";
import { Picture } from "@/shared/ui/Picture";
import { Input, statusMeta, useToast } from "./ui";

type Status = keyof typeof statusMeta;

export function ObjectsTable({
  rows,
  types,
  siteUrl,
}: {
  rows: AdminPropertyRow[];
  types: { id: number; name: string; color: string }[];
  siteUrl: string;
}) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<Status | "">("");
  const [type, setType] = useState<number | "">("");
  const [local, setLocal] = useState<Record<string, { status?: Status; featured?: boolean }>>({});
  const [, start] = useTransition();
  const router = useRouter();
  const toast = useToast();

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return rows.filter((r) => {
      const st = local[r.id]?.status ?? r.status;
      if (status && st !== status) return false;
      if (type && r.typeId !== type) return false;
      if (s && !`${r.code} ${r.title}`.toLowerCase().includes(s)) return false;
      return true;
    });
  }, [rows, q, status, type, local]);

  const changeStatus = (id: string, next: Status) => {
    setLocal((m) => ({ ...m, [id]: { ...m[id], status: next } }));
    start(async () => {
      const r = await setPropertyStatus(id, next);
      if (r.ok) toast(`Статус: ${statusMeta[next].label}`);
      else toast(r.error, "error");
      router.refresh();
    });
  };

  const flipFeatured = (id: string, next: boolean) => {
    setLocal((m) => ({ ...m, [id]: { ...m[id], featured: next } }));
    start(async () => {
      const r = await toggleFeatured(id, next);
      if (!r.ok) toast(r.error, "error");
    });
  };

  const typeOf = (id: number) => types.find((t) => t.id === id);

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-3" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Поиск по коду или названию" className="pl-10" />
        </div>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          {(["", "available", "reserved", "rented", "hidden"] as const).map((s) => (
            <button
              key={s || "all"}
              type="button"
              onClick={() => setStatus(s)}
              className={cn(
                "flex h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm",
                status === s ? "border-ink bg-ink text-white" : "border-ink/12 bg-white",
              )}
            >
              {s && <span className={cn("size-2 rounded-full", statusMeta[s].dot)} />}
              {s ? statusMeta[s].label : "Все"}
            </button>
          ))}
          <select
            value={type}
            onChange={(e) => setType(e.target.value ? Number(e.target.value) : "")}
            className="h-11 shrink-0 rounded-full border border-ink/12 bg-white px-4 text-sm"
          >
            <option value="">Все типы</option>
            {types.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {list.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-ink/15 p-10 text-center text-ink-3">Ничего не найдено</p>
      ) : (
        <ul className="divide-y divide-ink/8 overflow-hidden rounded-2xl border border-ink/8 bg-white/70">
          {list.map((r) => {
            const st = local[r.id]?.status ?? r.status;
            const featured = local[r.id]?.featured ?? r.featured;
            const t = typeOf(r.typeId);
            return (
              <li key={r.id} className="grid grid-cols-[72px_1fr] gap-x-4 gap-y-3 p-3 sm:grid-cols-[96px_1fr_auto] sm:items-center sm:p-4">
                <Link href={`/objects/${r.id}`} className="relative row-span-2 aspect-[4/3] overflow-hidden rounded-lg bg-ink/5 sm:row-span-1">
                  {r.cover ? (
                    <Picture media={r.cover} alt="" sizes="96px" className="absolute inset-0" />
                  ) : (
                    <span className="grid h-full place-items-center text-ink-3">
                      <ImageOff className="size-5" />
                    </span>
                  )}
                </Link>
                <Link href={`/objects/${r.id}`} className="min-w-0">
                  <span className="flex items-center gap-2 font-mono text-xs text-ink-3">
                    <span className="size-2 rounded-full" style={{ background: t?.color }} />
                    {r.code} · {t?.name}
                  </span>
                  <span className="mt-0.5 block truncate text-[1.02rem]">{r.title}</span>
                  <span className="t-num block text-sm text-ink-3">
                    {formatArea(r.area, "ru")}
                    {r.price != null && r.priceMode !== "on_request" && (
                      <> · {formatNumber(r.price, "ru")} {r.priceMode === "per_m2" ? "₸/м²" : "₸/мес"}</>
                    )}
                    {r.photoCount === 0 && <span className="text-danger"> · нет фото</span>}
                  </span>
                </Link>
                <div className="col-start-2 flex items-center gap-2 sm:col-start-3">
                  <div className="relative">
                    <span className={cn("pointer-events-none absolute left-3 top-1/2 size-2 -translate-y-1/2 rounded-full", statusMeta[st].dot)} />
                    <select
                      value={st}
                      onChange={(e) => changeStatus(r.id, e.target.value as Status)}
                      aria-label={`Статус ${r.code}`}
                      className="h-10 rounded-full border border-ink/12 bg-white pl-7 pr-3 text-sm"
                    >
                      {(Object.keys(statusMeta) as Status[]).map((s) => (
                        <option key={s} value={s}>
                          {statusMeta[s].label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={() => flipFeatured(r.id, !featured)}
                    aria-pressed={featured}
                    title="Показывать в избранном на главной"
                    className={cn("grid size-10 place-items-center rounded-full border", featured ? "border-wait bg-wait/15 text-ink" : "border-ink/12 text-ink-3")}
                  >
                    <Star className="size-4" fill={featured ? "currentColor" : "none"} />
                  </button>
                  <a href={`${siteUrl}/ru/objects/${r.slug}`} target="_blank" className="grid size-10 place-items-center rounded-full border border-ink/12 text-ink-3" title="Открыть на сайте">
                    <ExternalLink className="size-4" />
                  </a>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
