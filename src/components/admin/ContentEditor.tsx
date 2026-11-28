"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Send, Trash2 } from "lucide-react";
import type { SiteSettings } from "@/shared/contract";
import type { MediaView } from "@/shared/contract";
import { saveSite, testTelegram } from "@/lib/actions/admin";
import { Button, Field, I18nField, Input, Section, useAction } from "./ui";
import { SingleImage } from "./MediaManager";

const blank = () => ({ ru: "", kz: "", en: "" });

const toc = [
  ["brand", "Бренд"],
  ["hero", "Главный экран"],
  ["home", "Тексты главной"],
  ["contacts", "Контакты"],
  ["notify", "Уведомления"],
  ["seo", "SEO"],
] as const;

export function ContentEditor({
  initial,
  heroDesktop,
  heroMobile,
  telegramConfigured,
  smtpConfigured,
}: {
  initial: SiteSettings;
  heroDesktop: MediaView | null;
  heroMobile: MediaView | null;
  telegramConfigured: boolean;
  smtpConfigured: boolean;
}) {
  const [s, setS] = useState(initial);
  const [desk, setDesk] = useState(heroDesktop);
  const [mob, setMob] = useState(heroMobile);
  const [dirty, setDirty] = useState(false);
  const { run, pending } = useAction();
  const test = useAction();
  const router = useRouter();

  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  /** Обновление вложенного раздела настроек. */
  const patch = <K extends keyof SiteSettings>(k: K, v: Partial<SiteSettings[K]>) => {
    setS((p) => ({ ...p, [k]: { ...p[k], ...v } }));
    setDirty(true);
  };

  const save = async () => {
    const r = await run(
      () => saveSite({ ...s, hero: { ...s.hero, desktopMediaId: desk?.id ?? null, mobileMediaId: mob?.id ?? null } }),
      "Сайт обновлён",
    );
    if (r.ok) {
      setDirty(false);
      router.refresh();
    }
  };

  return (
    <div className="pb-24 lg:grid lg:grid-cols-[180px_1fr] lg:gap-8">
      <nav className="sticky top-6 hidden h-fit space-y-1 text-sm lg:block">
        {toc.map(([id, label]) => (
          <a key={id} href={`#${id}`} className="block px-3 py-2 text-ink-3 hover:bg-ink/5 hover:text-ink">
            {label}
          </a>
        ))}
      </nav>
      <div className="max-w-3xl space-y-5">
        <Section id="brand" title="Бренд">
          <Field label="Название" hint="Показывается в шапке и подвале">
            <Input value={s.brand.name} onChange={(e) => patch("brand", { name: e.target.value })} />
          </Field>
          <I18nField label="Подзаголовок бренда" value={s.brand.tagline} onChange={(tagline) => patch("brand", { tagline })} />
        </Section>

        <Section id="hero" title="Главный экран" description="Первое, что видит посетитель. Заголовок лучше делать фактом (что сдаётся и где), а не слоганом: его читают при каждом визите. Строки переносятся сами по ширине экрана.">
          <I18nField label="Надпись над заголовком" value={s.hero.kicker} onChange={(kicker) => patch("hero", { kicker })} />
          <I18nField label="Заголовок" multiline rows={2} value={s.hero.title} onChange={(title) => patch("hero", { title })} />
          <I18nField label="Подзаголовок" multiline rows={3} value={s.hero.subtitle} onChange={(subtitle) => patch("hero", { subtitle })} />
          <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
            <SingleImage
              label="Фото для компьютера: панорама на всю ширину под заголовком"
              value={desk}
              onChange={(m) => {
                setDesk(m);
                setDirty(true);
              }}
              aspect="aspect-[21/9]"
            />
            <SingleImage
              label="Фото для телефона: вертикальное, 4 к 5"
              value={mob}
              onChange={(m) => {
                setMob(m);
                setDirty(true);
              }}
              aspect="aspect-[4/5]"
            />
          </div>
        </Section>

        <Section id="home" title="Тексты главной">
          <I18nField label="Условия работы: заголовок" multiline rows={2} value={s.home.manifestoTitle} onChange={(manifestoTitle) => patch("home", { manifestoTitle })} />
          <I18nField label="Условия работы: пояснение" multiline rows={3} value={s.home.manifestoText} onChange={(manifestoText) => patch("home", { manifestoText })} />
          <div>
            <p className="mb-2 text-sm font-medium text-ink-2">Шаги аренды (список рядом с условиями)</p>
            <div className="space-y-3">
              {s.home.steps.map((st, i) => (
                <div key={i} className="space-y-3 border border-ink/8 bg-white p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-ink-3">Шаг {i + 1}</span>
                    <Button variant="danger" size="sm" onClick={() => patch("home", { steps: s.home.steps.filter((_, k) => k !== i) })} aria-label="Удалить шаг">
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                  <I18nField label="Заголовок" value={st.title} onChange={(title) => patch("home", { steps: s.home.steps.map((x, k) => (k === i ? { ...x, title } : x)) })} />
                  <I18nField label="Текст" multiline rows={2} value={st.text} onChange={(text) => patch("home", { steps: s.home.steps.map((x, k) => (k === i ? { ...x, text } : x)) })} />
                </div>
              ))}
            </div>
            <Button variant="line" size="sm" className="mt-3" onClick={() => patch("home", { steps: [...s.home.steps, { title: blank(), text: blank() }] })}>
              <Plus className="size-4" /> Добавить шаг
            </Button>
          </div>
          <I18nField label="Блок заявки: заголовок" value={s.home.ctaTitle} onChange={(ctaTitle) => patch("home", { ctaTitle })} />
          <I18nField label="Блок заявки: текст" multiline rows={2} value={s.home.ctaText} onChange={(ctaText) => patch("home", { ctaText })} />
        </Section>

        <Section id="contacts" title="Контакты" description="Телефон и WhatsApp используются в кнопках связи по всему сайту.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Телефон">
              <Input type="tel" value={s.contacts.phone} onChange={(e) => patch("contacts", { phone: e.target.value })} placeholder="+7 700 000 00 00" />
            </Field>
            <Field label="WhatsApp" hint="Номер, на который откроется чат">
              <Input type="tel" value={s.contacts.whatsapp} onChange={(e) => patch("contacts", { whatsapp: e.target.value })} />
            </Field>
            <Field label="Email">
              <Input type="email" value={s.contacts.email} onChange={(e) => patch("contacts", { email: e.target.value })} />
            </Field>
            <Field label="Telegram" hint="@username, необязательно">
              <Input value={s.contacts.telegram} onChange={(e) => patch("contacts", { telegram: e.target.value })} />
            </Field>
            <Field label="Instagram" hint="@username, необязательно">
              <Input value={s.contacts.instagram} onChange={(e) => patch("contacts", { instagram: e.target.value })} />
            </Field>
          </div>
          <I18nField label="Адрес офиса" value={s.contacts.address} onChange={(address) => patch("contacts", { address })} />
          <I18nField label="Часы работы" value={s.contacts.hours} onChange={(hours) => patch("contacts", { hours })} />
        </Section>

        <Section id="notify" title="Уведомления о заявках" description="Каждая заявка сохраняется в разделе «Заявки» и дублируется сюда.">
          <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
            <Field
              label="Telegram: ID чата или группы"
              hint={
                telegramConfigured
                  ? "Добавьте бота в группу, напишите в ней любое сообщение и укажите ID группы (начинается с -100)."
                  : "Бот не подключён: администратор сервера должен задать TELEGRAM_BOT_TOKEN."
              }
            >
              <Input value={s.notify.telegramChatId} onChange={(e) => patch("notify", { telegramChatId: e.target.value })} placeholder="-1001234567890" />
            </Field>
            <Button
              variant="line"
              className="sm:mb-6"
              loading={test.pending}
              disabled={!s.notify.telegramChatId}
              onClick={() => test.run(() => testTelegram(s.notify.telegramChatId), "Тестовое сообщение отправлено")}
            >
              <Send className="size-4" /> Отправить тест
            </Button>
          </div>
          <Field label="Email для заявок" hint={smtpConfigured ? "Несколько адресов через запятую" : "Почта не подключена: нужны настройки SMTP на сервере."}>
            <Input value={s.notify.emails} onChange={(e) => patch("notify", { emails: e.target.value })} placeholder="owner@example.kz, manager@example.kz" />
          </Field>
          <I18nField
            label="Текст сообщения в WhatsApp"
            hint="Подстановки: {code} код объекта, {title} название, {url} ссылка"
            multiline
            rows={2}
            value={s.notify.whatsappTemplate}
            onChange={(whatsappTemplate) => patch("notify", { whatsappTemplate })}
          />
        </Section>

        <Section id="seo" title="Поисковики (SEO)" description="Заголовок и описание главной страницы в Google и Яндексе.">
          <I18nField label="Заголовок" value={s.seo.title} onChange={(title) => patch("seo", { title })} />
          <I18nField label="Описание" multiline rows={2} value={s.seo.description} onChange={(description) => patch("seo", { description })} />
        </Section>
      </div>

      <div className="fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-30 px-4 lg:bottom-6 lg:left-[248px] lg:px-10">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 border border-ink/10 bg-white/95 py-2 pl-5 pr-2 shadow-[0_12px_40px_-16px_rgba(0,0,0,.35)] backdrop-blur lg:ml-[212px]">
          <span className="truncate text-sm text-ink-3">{dirty ? "Есть несохранённые изменения" : "Все изменения сохранены"}</span>
          <Button onClick={save} loading={pending} disabled={!dirty}>
            Опубликовать
          </Button>
        </div>
      </div>
    </div>
  );
}
