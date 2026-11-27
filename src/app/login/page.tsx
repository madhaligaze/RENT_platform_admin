import { Suspense } from "react";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Вход" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className="grid min-h-svh lg:grid-cols-2">
      <div className="on-stage relative hidden flex-col justify-between overflow-hidden bg-stage p-10 text-white lg:flex">
        <span className="text-xl font-medium tracking-[-0.06em]">ORYN®</span>
        <p className="t-display text-[clamp(4rem,9vw,9rem)]!">Админка</p>
        <p className="t-label opacity-50">Объекты · Заявки · Контент</p>
      </div>
      <div className="flex flex-col justify-center px-5 py-12 sm:px-12">
        <div className="mx-auto w-full max-w-sm">
          <h1 className="text-[2.2rem] font-light leading-none tracking-[-0.045em]">Вход</h1>
          <p className="mt-3 text-ink-3">Для владельца и менеджеров.</p>
          <Suspense>
            {searchParams.then((sp) => (
              <LoginForm next={typeof sp.next === "string" ? sp.next : "/"} />
            ))}
          </Suspense>
        </div>
      </div>
    </main>
  );
}
