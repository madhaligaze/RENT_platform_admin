import { getUsers } from "@/lib/admin-data";
import { PageHeader } from "@/components/admin/ui";
import { UsersManager } from "@/components/admin/UsersManager";

// Страница за авторизацией, данные всегда свежие - мгновенная навигация не нужна.
export const instant = false;

export const metadata = { title: "Доступ" };

export default async function UsersPage() {
  const { me, users } = await getUsers();
  return (
    <div>
      <PageHeader title="Доступ" description="Кто может входить в личный кабинет." />
      <UsersManager me={me} users={users} />
    </div>
  );
}
