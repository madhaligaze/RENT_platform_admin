import { getLeads } from "@/lib/admin-data";
import { siteUrl } from "@/lib/api";
import { PageHeader } from "@/components/admin/ui";
import { LeadsBoard } from "@/components/admin/LeadsBoard";

// Страница за авторизацией, данные всегда свежие - мгновенная навигация не нужна.
export const instant = false;

export const metadata = { title: "Заявки" };

export default async function LeadsPage() {
  const leads = await getLeads();
  return (
    <div className="max-w-5xl">
      <PageHeader title="Заявки" description="Все обращения с сайта. Новые также приходят в Telegram и на почту, если они настроены." />
      <LeadsBoard leads={leads} siteUrl={siteUrl()} />
    </div>
  );
}
