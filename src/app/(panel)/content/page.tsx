import { getSiteForAdmin } from "@/lib/admin-data";
import { PageHeader } from "@/components/admin/ui";
import { ContentEditor } from "@/components/admin/ContentEditor";

// Страница за авторизацией, данные всегда свежие — мгновенная навигация не нужна.
export const instant = false;

export const metadata = { title: "Контент сайта" };

export default async function ContentPage() {
  const { site, heroDesktop, heroMobile } = await getSiteForAdmin();
  return (
    <div>
      <PageHeader title="Контент сайта" description="Тексты, фото главного экрана, контакты и уведомления. Изменения появляются на сайте сразу после публикации." />
      <ContentEditor
        initial={site}
        heroDesktop={heroDesktop}
        heroMobile={heroMobile}
        telegramConfigured={!!process.env.TELEGRAM_BOT_TOKEN}
        smtpConfigured={!!process.env.SMTP_HOST}
      />
    </div>
  );
}
