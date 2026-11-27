"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { I18nText } from "@/shared/contract";
import { saveAmenities, saveDistricts } from "@/lib/actions/admin";
import { Button, I18nField, Section, useAction } from "./ui";

type Row = { id?: number; name: I18nText; city?: I18nText };

/** Простой список с текстами на трёх языках: районы или удобства. */
export function DictionaryEditor({
  kind,
  initial,
  title,
  description,
}: {
  kind: "districts" | "amenities";
  initial: Row[];
  title: string;
  description: string;
}) {
  const [rows, setRows] = useState<Row[]>(initial);
  const [dirty, setDirty] = useState(false);
  const { run, pending } = useAction();
  const router = useRouter();

  const update = (next: Row[]) => {
    setRows(next);
    setDirty(true);
  };
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= rows.length) return;
    const next = [...rows];
    [next[i], next[j]] = [next[j], next[i]];
    update(next);
  };
  const save = async () => {
    const clean = rows.filter((r) => r.name.ru.trim());
    const r = await run(() => (kind === "districts" ? saveDistricts(clean) : saveAmenities(clean)), "Сохранено");
    if (r.ok) {
      setDirty(false);
      router.refresh();
    }
  };

  return (
    <Section
      title={title}
      description={description}
      actions={
        <Button onClick={save} loading={pending} disabled={!dirty} size="sm">
          Сохранить
        </Button>
      }
    >
      <div className="space-y-3">
        {rows.map((r, i) => (
          <div key={r.id ?? `new-${i}`} className="grid gap-2 rounded-xl border border-ink/8 bg-white p-3 sm:grid-cols-[1fr_auto] sm:items-end">
            <I18nField label={`${i + 1}.`} value={r.name} onChange={(name) => update(rows.map((x, k) => (k === i ? { ...x, name } : x)))} />
            <div className="flex gap-1 sm:mb-6">
              <Button variant="ghost" size="sm" onClick={() => move(i, -1)} aria-label="Выше">
                <ArrowUp className="size-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={() => move(i, 1)} aria-label="Ниже">
                <ArrowDown className="size-4" />
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={() => (!r.id || confirm(`Удалить «${r.name.ru}»? У объектов это значение исчезнет.`)) && update(rows.filter((_, k) => k !== i))}
                aria-label="Удалить"
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>
      <Button variant="line" size="sm" onClick={() => update([...rows, { name: { ru: "", kz: "", en: "" } }])}>
        <Plus className="size-4" /> Добавить
      </Button>
    </Section>
  );
}
