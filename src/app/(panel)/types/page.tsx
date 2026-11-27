import { getAdminProperties, getAdminTaxonomy } from "@/lib/admin-data";
import { PageHeader } from "@/components/admin/ui";
import { TypesEditor } from "@/components/admin/TypesEditor";

// Страница за авторизацией, данные всегда свежие - мгновенная навигация не нужна.
export const instant = false;

export const metadata = { title: "Типы помещений" };

export default async function TypesPage() {
  const [{ types }, props] = await Promise.all([getAdminTaxonomy(), getAdminProperties()]);
  const rows = types.map((t) => ({ ...t, count: props.filter((p) => p.typeId === t.id).length }));
  return (
    <div className="max-w-4xl">
      <PageHeader
        title="Типы помещений"
        description="Офисы, склады, торговые… У каждого типа своя обложка и набор характеристик. Порядок здесь такой же, как на сайте."
      />
      <TypesEditor types={rows} />
    </div>
  );
}
