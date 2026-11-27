import { getAdminTaxonomy } from "@/lib/admin-data";
import { siteUrl } from "@/lib/api";
import { PropertyEditor } from "@/components/admin/PropertyEditor";

// Страница за авторизацией, данные всегда свежие - мгновенная навигация не нужна.
export const instant = false;

export const metadata = { title: "Новый объект" };

export default async function NewObjectPage() {
  const { types, districts, amenities } = await getAdminTaxonomy();
  if (!types.length) {
    return <p className="text-ink-3">Сначала создайте хотя бы один тип помещения в разделе «Типы помещений».</p>;
  }
  return (
    <PropertyEditor
      property={null}
      photos={[]}
      plans={[]}
      amenityIds={[]}
      types={types}
      districts={districts}
      amenities={amenities}
      siteUrl={siteUrl()}
    />
  );
}
