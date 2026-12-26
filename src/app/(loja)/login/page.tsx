import type { Metadata } from "next";
import Link from "next/link";
import { logInAction } from "@/actions/account";
import { ActionForm, Field, SubmitButton } from "@/components/ActionForm";
import { safeReturnPath } from "@/lib/return-path";

export const metadata: Metadata = { title: "Entrar" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const returnTo = safeReturnPath((await searchParams).voltar);
  return (
    <div className="pt-10 lg:pt-14">
      <div className="name-badge">
        <div className="name-badge-band">
          <h1 className="text-2xl">Entrar</h1>
        </div>
        <div className="name-badge-body">
          <ActionForm action={logInAction} className="grid gap-4">
            <input type="hidden" name="voltar" value={returnTo} />
            <Field name="email" label="E-mail" type="email" autoComplete="email" required />
            <Field name="password" label="Senha" type="password" autoComplete="current-password" required />
            <SubmitButton pendingLabel="Entrando" className="btn mt-2">
              Entrar
            </SubmitButton>
          </ActionForm>
          <div className="perforated mt-7 flex flex-wrap items-center gap-x-4 gap-y-3 pt-5">
            <p>Primeira vez?</p>
            <Link href={`/cadastro?voltar=${encodeURIComponent(returnTo)}`} className="btn btn-quiet btn-small">
              Criar uma conta
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
