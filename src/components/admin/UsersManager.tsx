"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { changePassword, createUser, deleteUser } from "@/lib/actions/admin";
import { Button, Field, Input, Section, Select, useAction } from "./ui";

type U = { id: string; email: string; name: string; role: "owner" | "manager" };

export function UsersManager({ me, users }: { me: U; users: U[] }) {
  const router = useRouter();
  const pw = useAction();
  const add = useAction();
  const [cur, setCur] = useState("");
  const [next, setNext] = useState("");
  const [nu, setNu] = useState({ email: "", name: "", password: "", role: "manager" as U["role"] });

  return (
    <div className="max-w-3xl space-y-5">
      <Section title="Мой пароль" description="После смены пароля остальные устройства выйдут из админки.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Текущий пароль">
            <Input type="password" autoComplete="current-password" value={cur} onChange={(e) => setCur(e.target.value)} />
          </Field>
          <Field label="Новый пароль" hint="Минимум 8 символов">
            <Input type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} />
          </Field>
        </div>
        <Button
          loading={pw.pending}
          disabled={!cur || next.length < 8}
          onClick={async () => {
            const r = await pw.run(() => changePassword({ current: cur, next }), "Пароль изменён");
            if (r.ok) {
              setCur("");
              setNext("");
            }
          }}
        >
          Сменить пароль
        </Button>
      </Section>

      <Section title="Пользователи" description={me.role === "owner" ? "Менеджеры работают с объектами и заявками. Владелец дополнительно управляет доступом." : "Добавлять пользователей может только владелец."}>
        <ul className="divide-y divide-ink/8 rounded-xl border border-ink/8 bg-white">
          {users.map((u) => (
            <li key={u.id} className="flex items-center gap-3 p-3">
              <span className="min-w-0 flex-1">
                <span className="block truncate">
                  {u.name} {u.id === me.id && <span className="text-ink-3">(вы)</span>}
                </span>
                <span className="block truncate text-sm text-ink-3">{u.email}</span>
              </span>
              <span className="rounded-full bg-ink/5 px-2.5 py-1 font-mono text-[11px] uppercase">{u.role === "owner" ? "владелец" : "менеджер"}</span>
              {me.role === "owner" && u.id !== me.id && (
                <Button
                  variant="danger"
                  size="sm"
                  aria-label="Удалить"
                  onClick={async () => {
                    if (!confirm(`Удалить доступ для ${u.email}?`)) return;
                    const r = await add.run(() => deleteUser(u.id), "Доступ удалён");
                    if (r.ok) router.refresh();
                  }}
                >
                  <Trash2 className="size-4" />
                </Button>
              )}
            </li>
          ))}
        </ul>
        {me.role === "owner" && (
          <div className="space-y-4 rounded-xl border border-dashed border-ink/15 p-4">
            <p className="text-sm font-medium">Добавить пользователя</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Имя">
                <Input value={nu.name} onChange={(e) => setNu({ ...nu, name: e.target.value })} />
              </Field>
              <Field label="Email">
                <Input type="email" value={nu.email} onChange={(e) => setNu({ ...nu, email: e.target.value })} />
              </Field>
              <Field label="Временный пароль" hint="Передайте лично; пользователь сменит его сам">
                <Input value={nu.password} onChange={(e) => setNu({ ...nu, password: e.target.value })} />
              </Field>
              <Field label="Роль">
                <Select value={nu.role} onChange={(e) => setNu({ ...nu, role: e.target.value as U["role"] })}>
                  <option value="manager">Менеджер</option>
                  <option value="owner">Владелец</option>
                </Select>
              </Field>
            </div>
            <Button
              loading={add.pending}
              onClick={async () => {
                const r = await add.run(() => createUser(nu), "Пользователь добавлен");
                if (r.ok) {
                  setNu({ email: "", name: "", password: "", role: "manager" });
                  router.refresh();
                }
              }}
            >
              Добавить
            </Button>
          </div>
        )}
      </Section>
    </div>
  );
}
