import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { getCounters } from "@/lib/admin-data";
import { siteUrl } from "@/lib/api";
import { AdminShell } from "@/components/admin/AdminShell";

export const instant = false;

async function Shell({ children }: { children: React.ReactNode }) {
  const [user, counters] = await Promise.all([requireAdmin(), getCounters()]);
  return (
    <AdminShell user={user} newLeads={counters.newLeads} siteUrl={siteUrl()}>
      {children}
    </AdminShell>
  );
}

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="grid min-h-svh place-items-center text-ink-3">Загрузка…</div>}>
      <Shell>{children}</Shell>
    </Suspense>
  );
}
