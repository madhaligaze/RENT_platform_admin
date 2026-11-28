"use client";

import { useActionState } from "react";
import { login } from "@/lib/actions/admin";
import { Button, Field, Input } from "@/components/admin/ui";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <form action={action} className="mt-8 space-y-4">
      <input type="hidden" name="next" value={next} />
      {/* логин может быть и не email (например, «admin» на время демонстрации): обычное поле, не type=email */}
      <Field label="Логин или email">
        <Input name="email" type="text" autoComplete="username" autoCapitalize="none" spellCheck={false} required autoFocus defaultValue={state?.email} key={state?.email} />
      </Field>
      <Field label="Пароль" error={state?.error}>
        <Input name="password" type="password" autoComplete="current-password" required />
      </Field>
      <Button type="submit" loading={pending} className="mt-2 h-12! w-full">
        Войти
      </Button>
    </form>
  );
}
