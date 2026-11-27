"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, ChevronDown, Plus, Trash2 } from "lucide-react";
import type { I18nText, AdminType, SpecField } from "@/shared/contract";
import type { MediaView } from "@/shared/contract";
import { slugify } from "@/shared/format";
import { cn } from "@/shared/cn";
import { deleteType, reorderTypes, saveType } from "@/lib/actions/admin";
import { Button, Field, I18nField, Input, Select, Toggle, useAction } from "./ui";
import { SingleImage } from "./MediaManager";

type TypeRow = AdminType & { cover: MediaView | null; count: number };
const blank = (): I18nText => ({ ru: "", kz: "", en: "" });

const kinds: { value: SpecField["kind"]; label: string }[] = [
  { value: "number", label: "Число" },
  { value: "text", label: "Текст" },
  { value: "bool", label: "Да / нет" },
  { value: "select", label: "Список вариантов" },
];

function FieldEditor({ f, onChange, onRemove, onMove }: { f: SpecField; onChange: (f: SpecField) => void; onRemove: () => void; onMove: (d: -1 | 1) => void }) {
  return (
    <div className="space-y-4 rounded-xl border border-ink/10 bg-white p-4">
      <div className="grid gap-4 sm:grid-cols-[1fr_180px]">
        <I18nField label="Название поля" required value={f.label} onChange={(label) => onChange({ ...f, label, key: f.key || slugify(label.en || label.ru).replace(/-/g, "_") })} />
        <Field label="Тип значения">
          <Select value={f.kind} onChange={(e) => onChange({ ...f, kind: e.target.value as SpecField["kind"] })}>
            {kinds.map((k) => (
              <option key={k.value} value={k.value}>
                {k.label}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Ключ" hint="Латиница, не меняйте после заполнения объектов">
          <Input value={f.key} onChange={(e) => onChange({ ...f, key: e.target.value.replace(/[^a-zA-Z0-9_]/g, "") })} className="font-mono text-sm" />
        </Field>
        {f.kind === "number" && (
          <Field label="Единица" hint="м², кВт, т/м², шт…">
            <Input value={f.unit ?? ""} onChange={(e) => onChange({ ...f, unit: e.target.value })} />
          </Field>
        )}
        <div className="flex items-end">
          <Toggle checked={!!f.highlight} onChange={(highlight) => onChange({ ...f, highlight })} label="В карточке каталога" />
        </div>
      </div>
      {f.kind === "select" && (
        <div className="space-y-3 rounded-xl bg-ink/4 p-3">
          <p className="text-sm font-medium text-ink-2">Варианты</p>
          {(f.options ?? []).map((o, i) => (
            <div key={i} className="grid gap-2 sm:grid-cols-[1fr_auto] sm:items-end">
              <I18nField
                label={`Вариант ${i + 1}`}
                value={o.label}
                onChange={(label) =>
                  onChange({ ...f, options: f.options!.map((x, k) => (k === i ? { value: x.value || slugify(label.ru) || `v${i + 1}`, label } : x)) })
                }
              />
              <Button variant="danger" size="sm" onClick={() => onChange({ ...f, options: f.options!.filter((_, k) => k !== i) })} aria-label="Удалить вариант" className="sm:mb-6">
                <Trash2 className="size-4" />
              </Button>
            </div>
          ))}
          <Button variant="line" size="sm" onClick={() => onChange({ ...f, options: [...(f.options ?? []), { value: "", label: blank() }] })}>
            <Plus className="size-4" /> Вариант
          </Button>
        </div>
      )}
      <div className="flex justify-between border-t border-ink/8 pt-3">
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" onClick={() => onMove(-1)} aria-label="Выше">
            <ArrowUp className="size-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => onMove(1)} aria-label="Ниже">
            <ArrowDown className="size-4" />
          </Button>
        </div>
        <Button variant="danger" size="sm" onClick={onRemove}>
          <Trash2 className="size-4" /> Удалить поле
        </Button>
      </div>
    </div>
  );
}

function TypeCard({ t, open, onToggle, onMove }: { t: TypeRow | null; open: boolean; onToggle: () => void; onMove?: (d: -1 | 1) => void }) {
  const [name, setName] = useState<I18nText>(t?.name ?? blank());
  const [plural, setPlural] = useState<I18nText>(t?.plural ?? blank());
  const [color, setColor] = useState(t?.color ?? "#3355ff");
  const [ink, setInk] = useState(t?.ink ?? "#ffffff");
  const [cover, setCover] = useState<MediaView | null>(t?.cover ?? null);
  const [fields, setFields] = useState<SpecField[]>(t?.specTemplate ?? []);
  const { run, pending } = useAction();
  const router = useRouter();

  const save = async () => {
    const clean = fields.map((f) => ({ ...f, options: f.kind === "select" ? (f.options ?? []).filter((o) => o.label.ru.trim()) : undefined }));
    const r = await run(
      () => saveType({ id: t?.id, name, plural, color, ink, coverMediaId: cover?.id ?? null, specTemplate: clean }),
      t ? "Тип сохранён" : "Тип создан",
    );
    if (r.ok) {
      router.refresh();
      if (!t) onToggle();
    }
  };

  const remove = async () => {
    if (!t || !confirm(`Удалить тип «${t.name.ru}»?`)) return;
    const r = await run(() => deleteType(t.id), "Тип удалён");
    if (r.ok) router.refresh();
  };

  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= fields.length) return;
    const next = [...fields];
    [next[i], next[j]] = [next[j], next[i]];
    setFields(next);
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-ink/8 bg-white/70">
      <div className="flex items-center gap-3 p-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-full font-mono text-xs" style={{ background: color, color: ink }}>
          {(plural.ru || "Нов").slice(0, 2)}
        </span>
        <button type="button" onClick={onToggle} className="min-w-0 flex-1 text-left">
          <span className="block truncate text-lg">{t ? t.plural.ru : "Новый тип"}</span>
          {t && <span className="block text-sm text-ink-3">{t.count} объектов · {t.specTemplate.length} характеристик</span>}
        </button>
        {onMove && (
          <div className="hidden gap-1 sm:flex">
            <Button variant="ghost" size="sm" onClick={() => onMove(-1)} aria-label="Выше">
              <ArrowUp className="size-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => onMove(1)} aria-label="Ниже">
              <ArrowDown className="size-4" />
            </Button>
          </div>
        )}
        <Button variant="ghost" size="sm" onClick={onToggle} aria-label="Развернуть">
          <ChevronDown className={cn("size-5 transition-transform", open && "rotate-180")} />
        </Button>
      </div>
      {open && (
        <div className="space-y-6 border-t border-ink/8 p-4 sm:p-6">
          <div className="grid gap-5 lg:grid-cols-2">
            <I18nField label="Название (ед. число)" required value={name} onChange={setName} placeholder="Офис" />
            <I18nField label="Заголовок раздела (мн. число)" required value={plural} onChange={setPlural} placeholder="Офисы" />
          </div>
          <div className="grid gap-5 sm:grid-cols-[1fr_1fr_1.2fr]">
            <Field label="Цвет категории" hint="Плашки, метки на карте, глава на главной">
              <div className="flex gap-2">
                <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-11 w-14 cursor-pointer rounded-xl border border-ink/12 bg-white p-1" />
                <Input value={color} onChange={(e) => setColor(e.target.value)} className="font-mono" />
              </div>
            </Field>
            <Field label="Цвет текста на нём">
              <div className="grid grid-cols-2 gap-2">
                {["#ffffff", "#141414"].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setInk(c)}
                    className={cn("h-11 rounded-xl border text-sm", ink === c ? "border-ink ring-2 ring-ink/20" : "border-ink/12")}
                    style={{ background: color, color: c }}
                  >
                    Аа
                  </button>
                ))}
              </div>
            </Field>
            <SingleImage label="Обложка главы на главной" value={cover} onChange={setCover} aspect="aspect-[16/10]" />
          </div>

          <div>
            <h3 className="text-base font-medium">Характеристики</h3>
            <p className="mb-4 text-sm text-ink-3">Поля, которые заполняются у каждого объекта этого типа и показываются в техпаспорте на сайте.</p>
            <div className="space-y-3">
              {fields.map((f, i) => (
                <FieldEditor
                  key={i}
                  f={f}
                  onChange={(nf) => setFields(fields.map((x, k) => (k === i ? nf : x)))}
                  onRemove={() => confirm("Удалить поле? Значения у объектов перестанут показываться.") && setFields(fields.filter((_, k) => k !== i))}
                  onMove={(d) => move(i, d)}
                />
              ))}
            </div>
            <Button variant="line" size="sm" className="mt-3" onClick={() => setFields([...fields, { key: "", label: blank(), kind: "number" }])}>
              <Plus className="size-4" /> Добавить характеристику
            </Button>
          </div>

          <div className="flex flex-wrap justify-between gap-3 border-t border-ink/8 pt-5">
            {t ? (
              <Button variant="danger" onClick={remove}>
                <Trash2 className="size-4" /> Удалить тип
              </Button>
            ) : (
              <span />
            )}
            <Button onClick={save} loading={pending}>
              {t ? "Сохранить тип" : "Создать тип"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export function TypesEditor({ types }: { types: TypeRow[] }) {
  const [open, setOpen] = useState<number | "new" | null>(null);
  const [order, setOrder] = useState(types.map((t) => t.id));
  const router = useRouter();
  const { run } = useAction();
  const sorted = order.map((id) => types.find((t) => t.id === id)).filter(Boolean) as TypeRow[];

  const move = async (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= order.length) return;
    const next = [...order];
    [next[i], next[j]] = [next[j], next[i]];
    setOrder(next);
    const r = await run(() => reorderTypes(next), "Порядок сохранён");
    if (r.ok) router.refresh();
  };

  return (
    <div className="space-y-3">
      {sorted.map((t, i) => (
        <TypeCard key={t.id} t={t} open={open === t.id} onToggle={() => setOpen(open === t.id ? null : t.id)} onMove={(d) => move(i, d)} />
      ))}
      {open === "new" ? (
        <TypeCard t={null} open onToggle={() => setOpen(null)} />
      ) : (
        <Button variant="line" onClick={() => setOpen("new")}>
          <Plus className="size-4" /> Новый тип помещения
        </Button>
      )}
    </div>
  );
}
