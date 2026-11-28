import { Suspense } from "react";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Вход в личный кабинет" };

/**
 * Вход. Раньше слева была чёрная половина экрана с надписью «Личный кабинет» во всю высоту:
 * шаблонная раскладка, которая ничего не сообщает. Здесь только то, что нужно для входа.
 */
export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className="flex min-h-svh flex-col px-5 py-6 sm:px-10">
      <span className="text-xl font-medium tracking-[-0.03em]">ORYN</span>
      <div className="my-auto w-full max-w-sm self-center py-12">
        <h1 className="text-[2rem] leading-none tracking-[-0.03em]">Личный кабинет</h1>
        <p className="mt-3 text-ink-3">Вход для владельца и менеджеров.</p>
        <Suspense>
          {searchParams.then((sp) => (
            <LoginForm next={typeof sp.next === "string" ? sp.next : "/"} />
          ))}
        </Suspense>
      </div>
    </main>
  );
}
