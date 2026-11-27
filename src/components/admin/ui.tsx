"use client";

import {
  createContext,
  use,
  useCallback,
  useId,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import type { I18nText } from "@/shared/contract";
import { cn } from "@/shared/cn";

/* ---------- кнопки ---------- */

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "line" | "ghost" | "danger";
  size?: "sm" | "md";
  loading?: boolean;
};

export function Button({ variant = "primary", size = "md", loading, className, children, disabled, ...rest }: BtnProps) {
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center gap-2 font-medium transition-colors disabled:opacity-50",
        size === "md" ? "h-11 px-5 text-[0.92rem]" : "h-9 px-3.5 text-sm",
        variant === "primary" && "bg-ink text-white hover:bg-stage-3",
        variant === "line" && "border border-ink/20 hover:border-ink",
        variant === "ghost" && "hover:bg-ink/5",
        variant === "danger" && "text-danger hover:bg-danger/10",
        className,
      )}
    >
      {loading && <span className="size-4 animate-spin border-2 border-current border-t-transparent" />}
      {children}
    </button>
  );
}

/* ---------- поля ---------- */

const fieldBase =
  "w-full border border-ink/12 bg-white px-3.5 text-[0.95rem] outline-none transition-colors placeholder:text-ink-3/70 focus:border-ink";

export function Field({ label, hint, error, children, className }: { label?: ReactNode; hint?: ReactNode; error?: string; children: ReactNode; className?: string }) {
  return (
    <label className={cn("block", className)}>
      {label && <span className="mb-1.5 block text-sm font-medium text-ink-2">{label}</span>}
      {children}
      {hint && !error && <span className="mt-1.5 block text-xs text-ink-3">{hint}</span>}
      {error && <span className="mt-1.5 block text-xs text-danger">{error}</span>}
    </label>
  );
}

export function Input({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...rest} className={cn(fieldBase, "h-11", className)} />;
}

export function Textarea({ className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...rest} className={cn(fieldBase, "min-h-24 py-2.5 leading-relaxed", className)} />;
}

export function Select({ className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select {...rest} className={cn(fieldBase, "h-11 appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%2212%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23141413%22 stroke-width=%222%22><path d=%22M6 9l6 6 6-6%22/></svg>')] bg-[length:12px] bg-[right_14px_center] bg-no-repeat pr-9", className)}>
      {children}
    </select>
  );
}

/** Число: пустая строка → null. */
export function NumberInput({
  value,
  onChange,
  step,
  ...rest
}: Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> & { value: number | null; onChange: (v: number | null) => void }) {
  const [text, setText] = useState(value == null ? "" : String(value).replace(".", ","));
  return (
    <Input
      {...rest}
      inputMode="decimal"
      step={step}
      value={text}
      onChange={(e) => {
        const t = e.target.value.replace(/[^\d.,-]/g, "");
        setText(t);
        const n = parseFloat(t.replace(",", "."));
        onChange(t === "" || Number.isNaN(n) ? null : n);
      }}
    />
  );
}

export function Toggle({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: ReactNode; hint?: ReactNode }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 py-1">
      <span className={cn("relative mt-0.5 h-6 w-11 shrink-0 transition-colors", checked ? "bg-ink" : "bg-ink/15")}>
        <span className={cn("absolute top-0.5 size-5 bg-white shadow transition-transform", checked ? "translate-x-[22px]" : "translate-x-0.5")} />
      </span>
      <input type="checkbox" className="sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>
        <span className="block text-[0.95rem]">{label}</span>
        {hint && <span className="block text-xs text-ink-3">{hint}</span>}
      </span>
    </label>
  );
}

/* ---------- текст на трёх языках ---------- */

const LANGS = [
  { key: "ru", label: "RU" },
  { key: "kz", label: "KZ" },
  { key: "en", label: "EN" },
] as const;

export function I18nField({
  label,
  value,
  onChange,
  multiline = false,
  rows = 4,
  required = false,
  hint,
  placeholder,
}: {
  label: ReactNode;
  value: I18nText;
  onChange: (v: I18nText) => void;
  multiline?: boolean;
  rows?: number;
  required?: boolean;
  hint?: ReactNode;
  placeholder?: string;
}) {
  const [lang, setLang] = useState<"ru" | "kz" | "en">("ru");
  const id = useId();
  const current = value[lang] ?? "";
  const set = (v: string) => onChange({ ...value, [lang]: v });
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-ink-2">
          {label}
          {required && <span className="text-danger"> *</span>}
        </label>
        <div className="flex gap-1 text-xs" role="tablist">
          {LANGS.map((l) => {
            const filled = !!value[l.key]?.trim();
            return (
              <button
                key={l.key}
                type="button"
                role="tab"
                aria-selected={lang === l.key}
                onClick={() => setLang(l.key)}
                title={filled ? "заполнено" : "пусто - на сайте будет русский текст"}
                className={cn(
                  "px-2.5 py-1 font-mono transition-colors",
                  lang === l.key ? "border-b-2 border-ink" : "border-b-2 border-transparent",
                  // заполненность - весом подписи: пустой язык тонкий и зачёркнут
                  filled ? "font-semibold text-ink" : "text-ink-3 line-through decoration-1",
                )}
              >
                {l.label}
              </button>
            );
          })}
        </div>
      </div>
      {multiline ? (
        <Textarea id={id} rows={rows} value={current} onChange={(e) => set(e.target.value)} placeholder={lang === "ru" ? placeholder : value.ru || placeholder} />
      ) : (
        <Input id={id} value={current} onChange={(e) => set(e.target.value)} placeholder={lang === "ru" ? placeholder : value.ru || placeholder} />
      )}
      <div className="mt-1.5 flex items-center justify-between gap-3 text-xs text-ink-3">
        <span>{lang !== "ru" && !current ? "Пусто - на сайте покажется русский текст" : hint}</span>
        {lang !== "ru" && !current && value.ru && (
          <button type="button" className="shrink-0 underline underline-offset-2" onClick={() => set(value.ru)}>
            Скопировать из RU
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------- компоновка ---------- */

export function Section({ title, description, children, actions, id }: { title: ReactNode; description?: ReactNode; children: ReactNode; actions?: ReactNode; id?: string }) {
  return (
    <section id={id} className="scroll-mt-24 border border-ink/8 bg-white/70 p-4 sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-medium tracking-[-0.02em]">{title}</h2>
          {description && <p className="mt-1 max-w-[60ch] text-sm text-ink-3">{description}</p>}
        </div>
        {actions}
      </div>
      <div className="space-y-5">{children}</div>
    </section>
  );
}

export function PageHeader({ title, description, actions }: { title: ReactNode; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 lg:mb-8">
      <div>
        <h1 className="text-[1.9rem] font-light leading-none tracking-[-0.045em] lg:text-[2.6rem]">{title}</h1>
        {description && <p className="mt-2 max-w-[60ch] text-ink-3">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export { statusMeta, leadStatusMeta } from "./meta";

/* ---------- уведомления ---------- */

type Toast = { id: number; text: string; tone: "ok" | "error" };
const ToastCtx = createContext<(text: string, tone?: Toast["tone"]) => void>(() => {});
export const useToast = () => use(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Toast[]>([]);
  const push = useCallback((text: string, tone: Toast["tone"] = "ok") => {
    const id = Math.random();
    setItems((s) => [...s, { id, text, tone }]);
    setTimeout(() => setItems((s) => s.filter((t) => t.id !== id)), 3500);
  }, []);
  return (
    <ToastCtx value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[100] flex flex-col items-center gap-2 px-4 lg:bottom-6" aria-live="polite">
        {items.map((t) => (
          <div
            key={t.id}
            className={cn(
              "pointer-events-auto px-5 py-3 text-sm shadow-[0_12px_30px_-12px_rgba(0,0,0,.45)] animate-in",
              t.tone === "ok" ? "bg-ink text-white" : "bg-danger text-white",
            )}
          >
            {t.text}
          </div>
        ))}
      </div>
    </ToastCtx>
  );
}

/** Вызов server action с индикатором и тостом. */
export function useAction() {
  const toast = useToast();
  const [pending, setPending] = useState(false);
  const run = useCallback(
    async <T,>(fn: () => Promise<{ ok: true; data?: T } | { ok: false; error: string }>, okText?: string) => {
      setPending(true);
      try {
        const r = await fn();
        if (r.ok) {
          if (okText) toast(okText);
          return r;
        }
        toast(r.error, "error");
        return r;
      } catch (e) {
        toast("Не удалось сохранить - проверьте соединение", "error");
        throw e;
      } finally {
        setPending(false);
      }
    },
    [toast],
  );
  return { run, pending };
}
