import type { Metadata } from "next";
import Link from "next/link";
import { logInAction } from "@/actions/account";
import { ActionForm, Field, SubmitButton } from "@/components/ActionForm";
import { safeReturnPath } from "@/lib/return-path";

export const metadata: Metadata = { title: "Entrar" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const returnTo = safeReturnPath((await searchParams).voltar);
  return (
    <div className="mx-auto w-[min(100%-2rem,26rem)] py-14">
      <h1 className="text-2xl">Entrar</h1>
      <ActionForm action={logInAction} className="mt-6 grid gap-4">
        <input type="hidden" name="voltar" value={returnTo} />
        <Field name="email" label="E-mail" type="email" autoComplete="email" required />
        <Field name="password" label="Senha" type="password" autoComplete="current-password" required />
        <SubmitButton pendingLabel="Entrando">Entrar</SubmitButton>
      </ActionForm>
      <p className="mt-6">
        Primeira vez?{" "}
        <Link href={`/cadastro?voltar=${encodeURIComponent(returnTo)}`} className="link">
          Crie uma conta
        </Link>
      </p>
    </div>
  );
}
