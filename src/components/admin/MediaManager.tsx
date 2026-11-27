"use client";

import { useRef, useState } from "react";
import { DndContext, PointerSensor, TouchSensor, KeyboardSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, rectSortingStrategy, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, ImagePlus, Trash2 } from "lucide-react";
import type { MediaView } from "@/shared/contract";
import { deleteMedia, reorderMedia } from "@/lib/actions/admin";
import { cn } from "@/shared/cn";
import { Picture } from "@/shared/ui/Picture";
import { useToast } from "./ui";

/** Фото с телефона бывают по 10–20 МБ: перед отправкой уменьшаем до 3000 px по длинной стороне. */
async function shrink(file: File): Promise<Blob> {
  if (!file.type.startsWith("image/") || file.type === "image/svg+xml") return file;
  try {
    const bmp = await createImageBitmap(file);
    const max = 3000;
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    if (scale === 1 && file.size < 6 * 1024 * 1024) return file;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((res) => canvas.toBlob((b) => res(b ?? file), "image/jpeg", 0.9));
  } catch {
    return file; // формат, который браузер не декодирует (например HEIC) — сервер разберётся сам
  }
}

function upload(fd: FormData, onProgress: (p: number) => void): Promise<{ items: MediaView[]; errors: string[] }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/upload");
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    xhr.onload = () => {
      try {
        const body = JSON.parse(xhr.responseText);
        if (xhr.status >= 400) reject(new Error(body.error ?? `HTTP ${xhr.status}`));
        else resolve(body);
      } catch {
        reject(new Error(`HTTP ${xhr.status}`));
      }
    };
    xhr.onerror = () => reject(new Error("Нет соединения"));
    xhr.send(fd);
  });
}

function Tile({ m, index, onDelete, cover }: { m: MediaView; index: number; onDelete: () => void; cover: boolean }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: m.id });
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn("group relative aspect-[4/3] overflow-hidden rounded-xl bg-ink/5", isDragging && "z-10 opacity-80 shadow-2xl")}
    >
      <Picture media={m} alt="" sizes="240px" className="absolute inset-0" />
      {cover && <span className="absolute left-2 top-2 rounded-full bg-ink px-2 py-0.5 font-mono text-[10px] uppercase text-white">Обложка</span>}
      <span className="absolute bottom-2 left-2 rounded-full bg-white/90 px-2 py-0.5 font-mono text-[10px]">{index + 1}</span>
      <button
        type="button"
        {...attributes}
        {...listeners}
        className="absolute right-2 top-2 grid size-9 cursor-grab touch-none place-items-center rounded-full bg-white/90 active:cursor-grabbing"
        aria-label="Перетащить"
      >
        <GripVertical className="size-4" />
      </button>
      <button
        type="button"
        onClick={onDelete}
        className="absolute bottom-2 right-2 grid size-9 place-items-center rounded-full bg-white/90 text-danger"
        aria-label="Удалить фото"
      >
        <Trash2 className="size-4" />
      </button>
    </div>
  );
}

export function MediaManager({
  propertyId,
  kind,
  initial,
  hint,
}: {
  propertyId: string;
  kind: "photo" | "plan";
  initial: MediaView[];
  hint?: string;
}) {
  const [items, setItems] = useState(initial);
  const [progress, setProgress] = useState<number | null>(null);
  const [drag, setDrag] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const toast = useToast();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const addFiles = async (files: FileList | File[]) => {
    const list = Array.from(files).filter((f) => f.type.startsWith("image/") || /\.(heic|heif)$/i.test(f.name));
    if (!list.length) return;
    setProgress(0);
    try {
      const fd = new FormData();
      fd.set("propertyId", propertyId);
      fd.set("kind", kind);
      for (const f of list) fd.append("files", await shrink(f), f.name.replace(/\.\w+$/, ".jpg"));
      const res = await upload(fd, setProgress);
      setItems((s) => [...s, ...res.items]);
      if (res.items.length) toast(`Загружено: ${res.items.length}`);
      res.errors.forEach((e) => toast(e, "error"));
    } catch (e) {
      toast(e instanceof Error ? e.message : "Ошибка загрузки", "error");
    } finally {
      setProgress(null);
    }
  };

  const onDragEnd = async (e: DragEndEvent) => {
    if (!e.over || e.active.id === e.over.id) return;
    const from = items.findIndex((m) => m.id === e.active.id);
    const to = items.findIndex((m) => m.id === e.over!.id);
    const next = arrayMove(items, from, to);
    setItems(next);
    const r = await reorderMedia(next.map((m) => m.id));
    if (!r.ok) toast(r.error, "error");
  };

  const remove = async (id: string) => {
    if (!confirm("Удалить фото? Это нельзя отменить.")) return;
    const prev = items;
    setItems((s) => s.filter((m) => m.id !== id));
    const r = await deleteMedia(id);
    if (!r.ok) {
      setItems(prev);
      toast(r.error, "error");
    }
  };

  return (
    <div>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={items.map((m) => m.id)} strategy={rectSortingStrategy}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {items.map((m, i) => (
              <Tile key={m.id} m={m} index={i} cover={kind === "photo" && i === 0} onDelete={() => remove(m.id)} />
            ))}
            <button
              type="button"
              onClick={() => input.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDrag(true);
              }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDrag(false);
                addFiles(e.dataTransfer.files);
              }}
              disabled={progress !== null}
              className={cn(
                "relative flex aspect-[4/3] flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border-2 border-dashed text-sm text-ink-3 transition-colors",
                drag ? "border-ink bg-ink/5" : "border-ink/15 hover:border-ink/40",
              )}
            >
              {progress !== null ? (
                <>
                  <span className="absolute inset-x-0 bottom-0 h-1 bg-ink/10">
                    <span className="block h-full bg-ink transition-[width]" style={{ width: `${Math.round(progress * 100)}%` }} />
                  </span>
                  <span>{progress < 1 ? `Загрузка ${Math.round(progress * 100)}%` : "Обработка…"}</span>
                </>
              ) : (
                <>
                  <ImagePlus className="size-6" strokeWidth={1.5} />
                  <span>{kind === "plan" ? "Добавить планировку" : "Добавить фото"}</span>
                </>
              )}
            </button>
          </div>
        </SortableContext>
      </DndContext>
      <input
        ref={input}
        type="file"
        accept="image/*,.heic,.heif"
        multiple
        hidden
        onChange={(e) => {
          if (e.target.files) addFiles(e.target.files);
          e.target.value = "";
        }}
      />
      {hint && <p className="mt-3 text-xs text-ink-3">{hint}</p>}
    </div>
  );
}

/** Одиночное изображение (обложка типа, фото героя). */
export function SingleImage({
  value,
  onChange,
  label,
  aspect = "aspect-[4/3]",
}: {
  value: MediaView | null;
  onChange: (m: MediaView | null) => void;
  label: string;
  aspect?: string;
}) {
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const toast = useToast();
  const pick = async (file: File) => {
    setBusy(true);
    try {
      const fd = new FormData();
      fd.set("kind", "asset");
      fd.append("files", await shrink(file), file.name);
      const res = await upload(fd, () => {});
      if (res.items[0]) onChange(res.items[0]);
      res.errors.forEach((e) => toast(e, "error"));
    } catch (e) {
      toast(e instanceof Error ? e.message : "Ошибка загрузки", "error");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div>
      <p className="mb-1.5 text-sm font-medium text-ink-2">{label}</p>
      <button
        type="button"
        onClick={() => input.current?.click()}
        className={cn("relative w-full overflow-hidden rounded-xl border-2 border-dashed border-ink/15 text-sm text-ink-3", aspect)}
      >
        {value ? <Picture media={value} alt="" sizes="400px" className="absolute inset-0" /> : <span className="grid h-full place-items-center">Выбрать изображение</span>}
        {busy && <span className="absolute inset-0 grid place-items-center bg-white/70">Загрузка…</span>}
        {value && !busy && <span className="absolute bottom-2 right-2 rounded-full bg-white/90 px-3 py-1 text-xs text-ink">Заменить</span>}
      </button>
      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && pick(e.target.files[0])} />
    </div>
  );
}
