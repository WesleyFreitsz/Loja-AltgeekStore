import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { saveBannerAction } from "@/actions/admin";
import { ActionForm, Checkbox, Field, Select, SubmitButton } from "@/components/ActionForm";
import { AdminTable } from "@/components/AdminTable";
import type { Banner } from "@/generated/prisma/client";
import { Tone } from "@/generated/prisma/enums";
import { BANNER_ART } from "@/lib/artwork";
import { TONES } from "@/lib/catalog";
import { prisma } from "@/server/db";
import { requireAdmin } from "@/server/session";

export const metadata: Metadata = { title: "Banners" };

function BannerForm({ banner }: { banner?: Banner }) {
  return (
    <ActionForm key={banner?.id ?? "novo"} action={saveBannerAction.bind(null, banner?.id ?? null)} className="card mt-4 grid gap-4 p-5">
      <Field name="title" label="Título" defaultValue={banner?.title} required maxLength={40} />
      <Field name="subtitle" label="Texto" defaultValue={banner?.subtitle} required maxLength={120} />
      <Field name="link" label="Endereço na loja" defaultValue={banner?.link ?? "/catalogo"} required />
      <Select name="image" label="Ilustração" defaultValue={banner?.image}>
        {BANNER_ART.map(({ src, label }) => (
          <option key={src} value={src}>
            {label}
          </option>
        ))}
      </Select>
      <Select name="tone" label="Cor de fundo" defaultValue={banner?.tone}>
        {Object.values(Tone).map((tone) => (
          <option key={tone} value={tone}>
            {TONES[tone].label}
          </option>
        ))}
      </Select>
      <Field name="position" label="Posição (0 é o destaque)" type="number" min={0} max={99} defaultValue={banner?.position ?? 0} required />
      <Checkbox name="active" label="Mostrar na página inicial" defaultChecked={banner?.active ?? true} />
      <SubmitButton pendingLabel="Salvando">{banner ? "Salvar banner" : "Criar banner"}</SubmitButton>
    </ActionForm>
  );
}

export default async function AdminBannersPage({ searchParams }: PageProps<"/admin/banners">) {
  await requireAdmin();
  const { id } = await searchParams;
  const banners = await prisma.banner.findMany({ orderBy: [{ position: "asc" }, { createdAt: "asc" }] });
  const editing = banners.find((banner) => banner.id === id);
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_22rem]">
      <section>
        <h1 className="text-xl">Banners</h1>
        <p className="mt-2 text-sm">A página inicial mostra os três primeiros banners ativos.</p>
        <AdminTable label="Banners" columns={["Imagem", "Título", "Posição", "Ativo"]} empty="Nenhum banner.">
          {banners.map((banner) => (
            <tr key={banner.id}>
              <td>
                <Image src={banner.image} alt="" width={72} height={48} className="h-12 w-18 object-contain" />
              </td>
              <td>
                <Link href={`/admin/banners?id=${banner.id}`} className="btn btn-quiet btn-row">
                  {banner.title}
                </Link>
              </td>
              <td>{banner.position}</td>
              <td>{banner.active ? "Sim" : "Não"}</td>
            </tr>
          ))}
        </AdminTable>
      </section>
      <section>
        <h2 className="text-lg">{editing ? "Editar banner" : "Novo banner"}</h2>
        <BannerForm banner={editing} />
        {editing && (
          <Link href="/admin/banners" className="btn btn-quiet btn-small mt-5">
            Criar outro banner
          </Link>
        )}
      </section>
    </div>
  );
}
