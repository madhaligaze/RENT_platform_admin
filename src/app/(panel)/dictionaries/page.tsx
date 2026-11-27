import { getAdminTaxonomy } from "@/lib/admin-data";
import { PageHeader } from "@/components/admin/ui";
import { DictionaryEditor } from "@/components/admin/DictionaryEditor";

// Страница за авторизацией, данные всегда свежие - мгновенная навигация не нужна.
export const instant = false;

export const metadata = { title: "Районы и удобства" };

export default async function DictionariesPage() {
  const { districts, amenities } = await getAdminTaxonomy();
  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title="Районы и удобства" description="Справочники для фильтров каталога и карточек объектов." />
      <DictionaryEditor
        kind="districts"
        title="Районы"
        description="Фильтр «Район» в каталоге. Порядок здесь = порядок в списке на сайте."
        initial={districts.map((d) => ({ id: d.id, name: d.name, city: d.city }))}
      />
      <DictionaryEditor
        kind="amenities"
        title="Удобства"
        description="Отмечаются у каждого объекта: парковка, охрана, лифт…"
        initial={amenities.map((a) => ({ id: a.id, name: a.name }))}
      />
    </div>
  );
}
