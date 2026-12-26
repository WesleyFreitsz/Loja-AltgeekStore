import type { Metadata } from "next";
import Image from "next/image";
import { sendContactAction } from "@/actions/contact";
import { ActionForm, Field, SubmitButton, TextArea } from "@/components/ActionForm";

export const metadata: Metadata = { title: "Contato" };

export default function ContactPage() {
  return (
    <div className="mx-auto w-[min(100%-2rem,58rem)] pt-10 lg:pt-14">
      <div className="airmail">
        <div className="airmail-paper grid gap-x-10 gap-y-6 sm:p-8 md:grid-cols-[1fr_1.35fr]">
          <div className="flex items-start justify-between gap-5 md:flex-col-reverse md:justify-end md:gap-8">
            <div>
              <h1 className="title-cut text-2xl">Escreva para mim</h1>
              <p className="mt-5">A mensagem fica guardada no painel da loja. Se quiser resposta, deixe um e-mail que você lê.</p>
            </div>
            <div aria-hidden="true" className="stamp-lift shrink-0 max-sm:hidden">
              <div className="stamp">
                <div className="grid h-full place-items-center bg-hoodie">
                  <Image src="/products/art/camiseta-kitsune-da-lua-rosa.webp" alt="" width={90} height={90} />
                </div>
              </div>
            </div>
          </div>
          <ActionForm action={sendContactAction} className="perforated grid gap-4 pt-6 md:border-t-0 md:border-l-3 md:border-dotted md:border-[#bda8d3] md:pt-0 md:pl-10">
            <Field name="name" label="Nome" autoComplete="name" required maxLength={60} />
            <Field name="email" label="E-mail" type="email" autoComplete="email" required maxLength={120} />
            <TextArea name="message" label="Mensagem" rows={6} required minLength={10} maxLength={2000} />
            <div hidden>
              <label>
                Deixe em branco
                <input name="website" tabIndex={-1} autoComplete="off" />
              </label>
            </div>
            <SubmitButton pendingLabel="Enviando" className="btn mt-2">
              Enviar mensagem
            </SubmitButton>
          </ActionForm>
        </div>
      </div>
    </div>
  );
}
