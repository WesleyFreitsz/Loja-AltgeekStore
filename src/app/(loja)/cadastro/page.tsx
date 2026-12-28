import type { Metadata } from "next";
import Link from "next/link";
import { signUpAction } from "@/actions/account";
import { ActionForm, Field, SubmitButton } from "@/components/ActionForm";
import { safeReturnPath } from "@/lib/return-path";

export const metadata: Metadata = { title: "Criar conta" };

export default async function SignUpPage({ searchParams }: PageProps<"/cadastro">) {
  const returnTo = safeReturnPath((await searchParams).voltar);
  return (
    <div className="pt-10 lg:pt-14">
      <div className="name-badge">
        <div className="name-badge-band">
          <h1 className="text-2xl">Criar conta</h1>
        </div>
        <div className="name-badge-body">
          <p>Serve para guardar seus pedidos e favoritos. O e-mail pode ser inventado, a loja não envia mensagem nenhuma.</p>
          <ActionForm action={signUpAction} className="mt-5 grid gap-4">
            <input type="hidden" name="voltar" value={returnTo} />
            <Field name="name" label="Nome" autoComplete="name" required minLength={2} maxLength={60} />
            <Field name="email" label="E-mail" type="email" autoComplete="email" required maxLength={120} />
            <Field name="password" label="Senha (8 caracteres ou mais)" type="password" autoComplete="new-password" required minLength={8} />
            <SubmitButton pendingLabel="Criando" className="btn mt-2">
              Criar conta
            </SubmitButton>
          </ActionForm>
          <div className="perforated mt-7 flex flex-wrap items-center gap-x-4 gap-y-3 pt-5">
            <p>Já tem conta?</p>
            <Link href={`/login?voltar=${encodeURIComponent(returnTo)}`} className="btn btn-quiet btn-small">
              Entrar
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
