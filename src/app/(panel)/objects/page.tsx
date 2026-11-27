import Link from "next/link";
import { Plus } from "lucide-react";
import { getAdminProperties, getAdminTaxonomy } from "@/lib/admin-data";
import { siteUrl } from "@/lib/api";
import { PageHeader } from "@/components/admin/ui";
import { ObjectsTable } from "@/components/admin/ObjectsTable";

// Страница за авторизацией, данные всегда свежие — мгновенная навигация не нужна.
export const instant = false;

export const metadata = { title: "Объекты" };

export default async function ObjectsPage() {
  const [rows, { types }] = await Promise.all([getAdminProperties(), getAdminTaxonomy()]);
  return (
    <div className="max-w-6xl">
      <PageHeader
        title="Объекты"
        description="Статус меняется прямо в списке — сайт обновляется сразу."
        actions={
          <Link href="/objects/new" className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[0.92rem] font-medium text-white">
            <Plus className="size-4" /> Добавить
          </Link>
        }
      />
      <ObjectsTable rows={rows} types={types.map((t) => ({ id: t.id, name: t.plural.ru, color: t.color }))} siteUrl={siteUrl()} />
    </div>
  );
}
