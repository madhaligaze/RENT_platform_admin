"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, Plus, Trash2 } from "lucide-react";
import type { AdminAmenity, AdminDistrict, ExtraSpec, I18nText, AdminProperty, AdminType } from "@/shared/contract";
import type { MediaView } from "@/shared/contract";
import { deleteProperty, saveProperty, type PropertyInputT } from "@/lib/actions/admin";
import { formatMoney } from "@/shared/format";
import { cn } from "@/shared/cn";
import { Button, Field, I18nField, Input, NumberInput, PageHeader, Section, Select, Toggle, statusMeta, useAction } from "./ui";
import { MediaManager } from "./MediaManager";
import { MapPicker } from "./MapPicker";

type Props = {
  property: AdminProperty | null;
  photos: MediaView[];
  plans: MediaView[];
  amenityIds: number[];
  types: (AdminType & { cover: MediaView | null })[];
  districts: AdminDistrict[];
  amenities: AdminAmenity[];
  siteUrl: string;
};

const blank: I18nText = { ru: "", kz: "", en: "" };

function initialState(p: AdminProperty | null, types: AdminType[], amenityIds: number[]): PropertyInputT {
  return {
    id: p?.id,
    slug: p?.slug ?? "",
    status: p?.status ?? "available",
    typeId: p?.typeId ?? types[0]?.id ?? 0,
    districtId: p?.districtId ?? null,
    title: p?.title ?? blank,
    summary: p?.summary ?? blank,
    description: p?.description ?? blank,
    address: p?.address ?? blank,
    lat: p?.lat ?? null,
    lng: p?.lng ?? null,
    area: p?.area ?? 0,
    areaMin: p?.areaMin ?? null,
    floor: p?.floor ?? null,
    floorsTotal: p?.floorsTotal ?? null,
    ceilingHeight: p?.ceilingHeight ?? null,
    priceMode: p?.priceMode ?? "per_m2",
    price: p?.price ?? null,
    vatIncluded: p?.vatIncluded ?? true,
    utilitiesIncluded: p?.utilitiesIncluded ?? false,
    availableFrom: p?.availableFrom ?? null,
    specs: p?.specs ?? {},
    extraSpecs: p?.extraSpecs ?? [],
    amenityIds,
    videoUrl: p?.videoUrl ?? "",
    tourUrl: p?.tourUrl ?? "",
    featured: p?.featured ?? false,
    seoTitle: p?.seoTitle ?? blank,
    seoDescription: p?.seoDescription ?? blank,
  };
}

export function PropertyEditor({ property, photos, plans, amenityIds, types, districts, amenities, siteUrl }: Props) {
  const [s, setS] = useState<PropertyInputT>(() => initialState(property, types, amenityIds));
  const [dirty, setDirty] = useState(false);
  const { run, pending } = useAction();
  const router = useRouter();
  const isNew = !property;

  const set = <K extends keyof PropertyInputT>(k: K, v: PropertyInputT[K]) => {
    setS((p) => ({ ...p, [k]: v }));
    setDirty(true);
  };
  const type = types.find((t) => t.id === s.typeId);

  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const total = useMemo(() => {
    if (s.price == null || s.priceMode === "on_request" || !s.area) return null;
    return s.priceMode === "per_m2" ? s.price * s.area : s.price;
  }, [s.price, s.priceMode, s.area]);

  const save = async () => {
    const r = await run(() => saveProperty(s), isNew ? "Объект создан — теперь добавьте фото" : "Сохранено");
    if (r.ok && r.data) {
      setDirty(false);
      if (isNew) router.replace(`/objects/${r.data.id}#photos`);
      else {
        setS((p) => ({ ...p, slug: r.data!.slug }));
        router.refresh();
      }
    }
  };

  const remove = async () => {
    if (!property || !confirm(`Удалить объект ${property.code} вместе с фото? Это нельзя отменить.`)) return;
    const r = await run(() => deleteProperty(property.id), "Объект удалён");
    if (r.ok) {
      setDirty(false);
      router.replace("/objects");
    }
  };

  const setSpec = (key: string, v: string | number | boolean | null) => {
    const next = { ...s.specs };
    if (v === null || v === "") delete next[key];
    else next[key] = v;
    set("specs", next);
  };

  const extra = s.extraSpecs as ExtraSpec[];

  return (
    <div className="max-w-4xl pb-24">
      <PageHeader
        title={isNew ? "Новый объект" : `${property.code}`}
        description={isNew ? "Заполните основное и сохраните — после этого можно загрузить фото." : s.title.ru}
        actions={
          property && (
            <a href={`${siteUrl}/ru/objects/${property.slug}`} target="_blank" className="inline-flex h-11 items-center gap-2 rounded-full border border-ink/20 px-5 text-[0.92rem]">
              На сайте <ExternalLink className="size-4" />
            </a>
          )
        }
      />

      <div className="space-y-5">
        <Section title="Основное">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Тип помещения" hint="Тип определяет набор характеристик ниже">
              <Select value={s.typeId} onChange={(e) => set("typeId", Number(e.target.value))}>
                {types.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name.ru}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Свободно с" hint="Необязательно: для брони или будущего освобождения">
              <Input type="date" value={s.availableFrom ?? ""} onChange={(e) => set("availableFrom", e.target.value || null)} />
            </Field>
          </div>
          <div>
            <p className="mb-1.5 text-sm font-medium text-ink-2">Статус</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(Object.keys(statusMeta) as (keyof typeof statusMeta)[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => set("status", k)}
                  className={cn(
                    "flex h-11 items-center justify-center gap-2 rounded-xl border text-sm transition-colors",
                    s.status === k ? "border-ink bg-ink text-white" : "border-ink/12 bg-white hover:border-ink/40",
                  )}
                >
                  <span className={cn("size-2 rounded-full", statusMeta[k].dot)} />
                  {statusMeta[k].label}
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-xs text-ink-3">«Скрыто» — объект не показывается на сайте, но остаётся в админке.</p>
          </div>
          <Toggle checked={s.featured ?? false} onChange={(v) => set("featured", v)} label="Избранный объект" hint="Показывается в ленте на главной странице" />
        </Section>

        <Section title="Название и описание" description="Русский обязателен. Пустые KZ/EN на сайте заменяются русским текстом.">
          <I18nField label="Название" required value={s.title} onChange={(v) => set("title", v)} placeholder="Офис 182 м² с видом на горы" />
          <I18nField label="Короткое описание" hint="Одна-две фразы для карточки в каталоге" value={s.summary} onChange={(v) => set("summary", v)} multiline rows={2} />
          <I18nField label="Подробное описание" hint="Пустая строка — новый абзац" value={s.description} onChange={(v) => set("description", v)} multiline rows={7} />
        </Section>

        <Section title="Площадь и цена">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <Field label="Площадь, м² *">
              <NumberInput value={s.area || null} onChange={(v) => set("area", v ?? 0)} />
            </Field>
            <Field label="Делится от, м²" hint="Если сдаётся частями">
              <NumberInput value={s.areaMin ?? null} onChange={(v) => set("areaMin", v)} />
            </Field>
            <Field label="Потолки, м">
              <NumberInput value={s.ceilingHeight ?? null} onChange={(v) => set("ceilingHeight", v)} />
            </Field>
            <Field label="Этаж">
              <NumberInput value={s.floor ?? null} onChange={(v) => set("floor", v == null ? null : Math.round(v))} />
            </Field>
            <Field label="Этажей в здании">
              <NumberInput value={s.floorsTotal ?? null} onChange={(v) => set("floorsTotal", v == null ? null : Math.round(v))} />
            </Field>
          </div>
          <div>
            <p className="mb-1.5 text-sm font-medium text-ink-2">Как указана цена</p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ["per_m2", "За м² в месяц"],
                  ["total", "За всё в месяц"],
                  ["on_request", "По запросу"],
                ] as const
              ).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => set("priceMode", k)}
                  className={cn("h-11 rounded-xl border text-sm", s.priceMode === k ? "border-ink bg-ink text-white" : "border-ink/12 bg-white")}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          {s.priceMode !== "on_request" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={s.priceMode === "per_m2" ? "Цена за м², ₸" : "Цена в месяц, ₸"} hint={total != null ? `Итого в месяц: ${formatMoney(total, "ru")}` : undefined}>
                <NumberInput value={s.price ?? null} onChange={(v) => set("price", v)} />
              </Field>
            </div>
          )}
          <div className="grid gap-2 sm:grid-cols-2">
            <Toggle checked={s.vatIncluded ?? true} onChange={(v) => set("vatIncluded", v)} label="Цена с НДС" />
            <Toggle checked={s.utilitiesIncluded ?? false} onChange={(v) => set("utilitiesIncluded", v)} label="Коммунальные включены" />
          </div>
        </Section>

        <Section
          title="Характеристики"
          description={type ? `Набор полей для типа «${type.name.ru}» настраивается в разделе «Типы помещений».` : undefined}
        >
          {type && type.specTemplate.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2">
              {type.specTemplate.map((f) => {
                const v = s.specs[f.key];
                const label = `${f.label.ru}${f.unit ? `, ${f.unit}` : ""}`;
                if (f.kind === "bool")
                  return <Toggle key={f.key} checked={v === true} onChange={(x) => setSpec(f.key, x)} label={f.label.ru} />;
                if (f.kind === "select")
                  return (
                    <Field key={f.key} label={label}>
                      <Select value={typeof v === "string" ? v : ""} onChange={(e) => setSpec(f.key, e.target.value || null)}>
                        <option value="">— не указано —</option>
                        {f.options?.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label.ru}
                          </option>
                        ))}
                      </Select>
                    </Field>
                  );
                if (f.kind === "number")
                  return (
                    <Field key={f.key} label={label}>
                      <NumberInput value={typeof v === "number" ? v : null} onChange={(x) => setSpec(f.key, x)} />
                    </Field>
                  );
                return (
                  <Field key={f.key} label={label}>
                    <Input value={typeof v === "string" ? v : ""} onChange={(e) => setSpec(f.key, e.target.value)} />
                  </Field>
                );
              })}
            </div>
          )}
          <div className="border-t border-ink/8 pt-5">
            <p className="text-sm font-medium text-ink-2">Дополнительные строки</p>
            <p className="mb-3 text-xs text-ink-3">Любой параметр только для этого объекта: «Вход с торца», «Своя подстанция» и т. п.</p>
            <div className="space-y-4">
              {extra.map((row, i) => (
                <div key={i} className="grid gap-3 rounded-xl border border-ink/8 p-3 sm:grid-cols-[1fr_1fr_auto] sm:items-start">
                  <I18nField
                    label="Параметр"
                    value={row.label}
                    onChange={(v) => set("extraSpecs", extra.map((r, k) => (k === i ? { ...r, label: v } : r)))}
                  />
                  <I18nField
                    label="Значение"
                    value={row.value}
                    onChange={(v) => set("extraSpecs", extra.map((r, k) => (k === i ? { ...r, value: v } : r)))}
                  />
                  <Button variant="danger" size="sm" className="sm:mt-7" onClick={() => set("extraSpecs", extra.filter((_, k) => k !== i))} aria-label="Удалить строку">
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              ))}
            </div>
            <Button variant="line" size="sm" className="mt-3" onClick={() => set("extraSpecs", [...extra, { label: { ...blank }, value: { ...blank } }])}>
              <Plus className="size-4" /> Добавить строку
            </Button>
          </div>
        </Section>

        <Section title="Удобства">
          <div className="flex flex-wrap gap-2">
            {amenities.map((a) => {
              const on = (s.amenityIds ?? []).includes(a.id);
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => set("amenityIds", on ? s.amenityIds!.filter((x) => x !== a.id) : [...(s.amenityIds ?? []), a.id])}
                  className={cn("h-10 rounded-full border px-4 text-sm transition-colors", on ? "border-ink bg-ink text-white" : "border-ink/12 bg-white")}
                >
                  {a.name.ru}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-ink-3">Список удобств редактируется в разделе «Районы и удобства».</p>
        </Section>

        <Section id="photos" title="Фотографии" description="Первое фото — обложка в каталоге. Порядок меняется перетаскиванием (на телефоне — удерживайте значок ⠿).">
          {property ? (
            <MediaManager propertyId={property.id} kind="photo" initial={photos} hint="JPG, PNG, WebP, HEIC до 25 МБ. Фото автоматически сжимаются и нарезаются под экраны." />
          ) : (
            <p className="rounded-xl bg-ink/5 p-4 text-sm text-ink-3">Сохраните объект — после этого здесь появится загрузка фото.</p>
          )}
        </Section>

        <Section title="Планировки" description="Схемы и чертежи. На сайте открываются во весь экран.">
          {property ? (
            <MediaManager propertyId={property.id} kind="plan" initial={plans} />
          ) : (
            <p className="rounded-xl bg-ink/5 p-4 text-sm text-ink-3">Доступно после сохранения.</p>
          )}
        </Section>

        <Section title="Расположение">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Район">
              <Select value={s.districtId ?? ""} onChange={(e) => set("districtId", e.target.value ? Number(e.target.value) : null)}>
                <option value="">— не указан —</option>
                {districts.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name.ru}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <I18nField label="Адрес" value={s.address} onChange={(v) => set("address", v)} placeholder="пр. Аль-Фараби, 17" />
          <div>
            <p className="mb-1.5 text-sm font-medium text-ink-2">Точка на карте</p>
            <MapPicker lat={s.lat ?? null} lng={s.lng ?? null} color={type?.color ?? "#141413"} onChange={(lat, lng) => setS((p) => (setDirty(true), { ...p, lat, lng }))} />
            <div className="mt-3 grid grid-cols-2 gap-3">
              <Field label="Широта">
                <NumberInput key={`lat-${s.lat}`} value={s.lat ?? null} onChange={(v) => set("lat", v)} />
              </Field>
              <Field label="Долгота">
                <NumberInput key={`lng-${s.lng}`} value={s.lng ?? null} onChange={(v) => set("lng", v)} />
              </Field>
            </div>
          </div>
        </Section>

        <Section title="Видео и 3D-тур" description="Ссылки на YouTube, Matterport и т. п.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Видео">
              <Input type="url" value={s.videoUrl ?? ""} onChange={(e) => set("videoUrl", e.target.value)} placeholder="https://…" />
            </Field>
            <Field label="3D-тур">
              <Input type="url" value={s.tourUrl ?? ""} onChange={(e) => set("tourUrl", e.target.value)} placeholder="https://…" />
            </Field>
          </div>
        </Section>

        <Section title="Поисковики (SEO)" description="Необязательно. Если пусто — используются название и короткое описание.">
          <Field label="Адрес страницы" hint="Латиница и дефисы. Пусто — сформируется из названия.">
            <Input value={s.slug ?? ""} onChange={(e) => set("slug", e.target.value)} placeholder="ofis-182-m2-al-farabi" />
          </Field>
          <I18nField label="Заголовок для поисковиков" value={s.seoTitle ?? blank} onChange={(v) => set("seoTitle", v)} />
          <I18nField label="Описание для поисковиков" value={s.seoDescription ?? blank} onChange={(v) => set("seoDescription", v)} multiline rows={2} />
        </Section>

        {property && (
          <Section title="Удаление">
            <Button variant="danger" onClick={remove} className="border border-danger/30">
              <Trash2 className="size-4" /> Удалить объект
            </Button>
          </Section>
        )}
      </div>

      {/* Панель сохранения */}
      <div className="fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-30 px-4 lg:bottom-6 lg:left-[248px] lg:px-10">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 rounded-full border border-ink/10 bg-white/95 py-2 pl-5 pr-2 shadow-[0_12px_40px_-16px_rgba(0,0,0,.35)] backdrop-blur lg:mx-0">
          <span className="truncate text-sm text-ink-3">{dirty ? "Есть несохранённые изменения" : isNew ? "Новый объект" : "Все изменения сохранены"}</span>
          <Button onClick={save} loading={pending} disabled={!dirty && !isNew}>
            {isNew ? "Создать" : "Сохранить"}
          </Button>
        </div>
      </div>
    </div>
  );
}
