import { notFound } from "next/navigation";
import { getAdminProperty, getAdminTaxonomy } from "@/lib/admin-data";
import { siteUrl } from "@/lib/api";
import { PropertyEditor } from "@/components/admin/PropertyEditor";

// Страница за авторизацией, данные всегда свежие — мгновенная навигация не нужна.
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/objects/[id]">) {
  const { id } = await params;
  const data = /^[0-9a-f-]{36}$/.test(id) ? await getAdminProperty(id) : null;
  return { title: data ? data.property.code : "Объект" };
}

export default async function EditObjectPage({ params }: PageProps<"/objects/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const [data, { types, districts, amenities }] = await Promise.all([getAdminProperty(id), getAdminTaxonomy()]);
  if (!data) notFound();
  return (
    <PropertyEditor
      // ключ сбрасывает состояние формы при переходе между объектами
      key={data.property.id + data.property.updatedAt}
      property={data.property}
      photos={data.photos}
      plans={data.plans}
      amenityIds={data.amenityIds}
      types={types}
      districts={districts}
      amenities={amenities}
      siteUrl={siteUrl()}
    />
  );
}
