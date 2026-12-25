import type { Metadata } from "next";
import Link from "next/link";
import { signUpAction } from "@/actions/account";
import { ActionForm, Field, SubmitButton } from "@/components/ActionForm";
import { safeReturnPath } from "@/lib/return-path";

export const metadata: Metadata = { title: "Criar conta" };

export default async function SignUpPage({ searchParams }: PageProps<"/cadastro">) {
  const returnTo = safeReturnPath((await searchParams).voltar);
  return (
    <div className="mx-auto w-[min(100%-2rem,26rem)] py-14">
      <h1 className="text-2xl">Criar conta</h1>
      <p className="mt-3">Serve para guardar seus pedidos e favoritos. O e-mail pode ser inventado, a loja não envia mensagem nenhuma.</p>
      <ActionForm action={signUpAction} className="mt-6 grid gap-4">
        <input type="hidden" name="voltar" value={returnTo} />
        <Field name="name" label="Nome" autoComplete="name" required minLength={2} maxLength={60} />
        <Field name="email" label="E-mail" type="email" autoComplete="email" required maxLength={120} />
        <Field name="password" label="Senha (8 caracteres ou mais)" type="password" autoComplete="new-password" required minLength={8} />
        <SubmitButton pendingLabel="Criando">Criar conta</SubmitButton>
      </ActionForm>
      <p className="mt-6">
        Já tem conta?{" "}
        <Link href={`/login?voltar=${encodeURIComponent(returnTo)}`} className="link">
          Entre aqui
        </Link>
      </p>
    </div>
  );
}
