"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  Building2,
  ExternalLink,
  FileText,
  Inbox,
  LayoutGrid,
  ListTree,
  LogOut,
  MoreHorizontal,
  Shapes,
  Users,
  X,
} from "lucide-react";
import { logout } from "@/lib/actions/admin";
import { cn } from "@/shared/cn";
import { ToastProvider } from "./ui";

type Props = {
  children: ReactNode;
  user: { name: string; email: string; role: "owner" | "manager" };
  newLeads: number;
  siteUrl: string;
};

const nav = [
  { href: "/", label: "Сводка", icon: LayoutGrid, exact: true, main: true },
  { href: "/objects", label: "Объекты", icon: Building2, main: true },
  { href: "/leads", label: "Заявки", icon: Inbox, main: true, badge: true },
  { href: "/content", label: "Контент сайта", icon: FileText, main: true },
  { href: "/types", label: "Типы помещений", icon: Shapes },
  { href: "/dictionaries", label: "Районы и удобства", icon: ListTree },
  { href: "/users", label: "Доступ", icon: Users },
];

export function AdminShell({ children, user, newLeads, siteUrl }: Props) {
  const pathname = usePathname();
  const [more, setMore] = useState(false);
  const isActive = (href: string, exact?: boolean) => (exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <ToastProvider>
      <div className="min-h-svh lg:grid lg:grid-cols-[248px_1fr]">
        {/* Десктоп: боковое меню */}
        <aside className="sticky top-0 hidden h-svh flex-col border-r border-ink/8 bg-concrete/60 p-4 lg:flex">
          <Link href="/" className="mb-8 px-2 pt-1 text-xl font-medium tracking-[-0.06em]">
            ORYN<span className="align-super text-[0.5em]">®</span>
            <span className="ml-2 align-middle font-mono text-[10px] uppercase tracking-wider text-ink-3">admin</span>
          </Link>
          <nav className="space-y-0.5">
            {nav.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 text-[0.93rem] transition-colors",
                  // выбранный раздел - чертой слева и весом, без залитой плашки
                  isActive(n.href, n.exact) ? "border-l-2 border-ink font-semibold" : "border-l-2 border-transparent text-ink-2 hover:bg-ink/5",
                )}
              >
                <n.icon className="size-[18px]" strokeWidth={1.6} />
                {/* новые заявки - жирной подписью и числом, без цветной плашки */}
                <span className={cn("flex-1", n.badge && newLeads > 0 && "font-semibold")}>{n.label}</span>
                {n.badge && newLeads > 0 && <span className="t-num font-mono text-sm font-semibold">{newLeads}</span>}
              </Link>
            ))}
          </nav>
          <div className="mt-auto space-y-1 border-t border-ink/8 pt-4">
            <a href={`${siteUrl}/ru`} target="_blank" className="flex items-center gap-3 px-3 py-2.5 text-[0.93rem] hover:bg-ink/5">
              <ExternalLink className="size-[18px]" strokeWidth={1.6} /> Открыть сайт
            </a>
            <div className="px-3 py-2">
              <p className="truncate text-sm">{user.name}</p>
              <p className="truncate text-xs text-ink-3">{user.email}</p>
            </div>
            <form action={logout}>
              <button className="flex w-full items-center gap-3 px-3 py-2.5 text-[0.93rem] text-ink-3 hover:bg-ink/5">
                <LogOut className="size-[18px]" strokeWidth={1.6} /> Выйти
              </button>
            </form>
          </div>
        </aside>

        {/* Телефон: шапка */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-ink/8 bg-paper/90 px-4 backdrop-blur lg:hidden">
          <Link href="/" className="text-lg font-medium tracking-[-0.06em]">
            ORYN<span className="ml-1.5 font-mono text-[10px] uppercase tracking-wider text-ink-3">admin</span>
          </Link>
          <a href={`${siteUrl}/ru`} target="_blank" className="flex items-center gap-1.5 text-sm text-ink-3">
            Сайт <ExternalLink className="size-4" />
          </a>
        </header>

        <main className="min-w-0 px-4 pb-32 pt-6 sm:px-6 lg:px-10 lg:pb-16 lg:pt-10">{children}</main>

        {/* Телефон: нижние вкладки */}
        <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-ink/8 bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
          {nav
            .filter((n) => n.main)
            .map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={cn("relative flex flex-col items-center gap-1 py-2.5 text-[10px]", isActive(n.href, n.exact) ? "text-ink" : "text-ink-3")}
              >
                <n.icon className="size-5" strokeWidth={isActive(n.href, n.exact) ? 2 : 1.6} />
                <span className={cn(n.badge && newLeads > 0 && "font-semibold text-ink")}>
                  {n.label.split(" ")[0]}
                  {n.badge && newLeads > 0 && <span className="t-num font-mono"> {newLeads}</span>}
                </span>
              </Link>
            ))}
          <button type="button" onClick={() => setMore(true)} className="flex flex-col items-center gap-1 py-2.5 text-[10px] text-ink-3">
            <MoreHorizontal className="size-5" strokeWidth={1.6} />
            Ещё
          </button>
        </nav>

        {more && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
            <div className="absolute inset-0 bg-stage/40" onClick={() => setMore(false)} />
            <div className="absolute inset-x-0 bottom-0 rounded-t-3xl bg-paper p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <div className="mb-3 flex items-center justify-between px-2">
                <p className="text-sm text-ink-3">{user.email}</p>
                <button type="button" onClick={() => setMore(false)} aria-label="Закрыть" className="grid size-10 place-items-center hover:bg-ink/5">
                  <X className="size-5" />
                </button>
              </div>
              {nav
                .filter((n) => !n.main)
                .map((n) => (
                  <Link key={n.href} href={n.href} onClick={() => setMore(false)} className="flex items-center gap-3 px-3 py-3.5 text-base hover:bg-ink/5">
                    <n.icon className="size-5" strokeWidth={1.6} /> {n.label}
                  </Link>
                ))}
              <form action={logout}>
                <button className="flex w-full items-center gap-3 px-3 py-3.5 text-base text-ink-3">
                  <LogOut className="size-5" strokeWidth={1.6} /> Выйти
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </ToastProvider>
  );
}
