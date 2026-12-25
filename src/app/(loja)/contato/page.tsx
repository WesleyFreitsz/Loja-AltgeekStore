import type { Metadata } from "next";
import { sendContactAction } from "@/actions/contact";
import { ActionForm, Field, SubmitButton, TextArea } from "@/components/ActionForm";

export const metadata: Metadata = { title: "Contato" };

export default function ContactPage() {
  return (
    <div className="mx-auto w-[min(100%-2rem,34rem)] py-14">
      <h1 className="text-2xl">Escreva para mim</h1>
      <p className="mt-3">A mensagem fica guardada no painel da loja. Se quiser resposta, deixe um e-mail que você lê.</p>
      <ActionForm action={sendContactAction} className="mt-6 grid gap-4">
        <Field name="name" label="Nome" autoComplete="name" required maxLength={60} />
        <Field name="email" label="E-mail" type="email" autoComplete="email" required maxLength={120} />
        <TextArea name="message" label="Mensagem" rows={6} required minLength={10} maxLength={2000} />
        <div hidden>
          <label>
            Deixe em branco
            <input name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        <SubmitButton pendingLabel="Enviando">Enviar mensagem</SubmitButton>
      </ActionForm>
    </div>
  );
}
