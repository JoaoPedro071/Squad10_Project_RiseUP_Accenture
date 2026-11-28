import CreateAction from "@/components/CreateAction";
import ImageList from "@/components/ImageList";
import PageHeader from "@/components/PageHeader";
import { fetchImages, fetchSettings } from "@/services/api";
import { canManage } from "@/lib/permissions";
import { currentUser, withSession } from "@/services/session";

export const dynamic = "force-dynamic";

export default async function ImagesPage() {
  const [images, settings] = await withSession((cookie) =>
    Promise.all([fetchImages(cookie), fetchSettings(cookie)]),
  );
  const manage = canManage(await currentUser());

  return (
    <section>
      <PageHeader
        title="Imagens"
        subtitle="Imagens para exibir nas telas ou usar como stand-by."
      />
      {/* Sempre montada (mesmo sem imagens): o botão de criar fica na linha
          da busca. */}
      <ImageList
        images={images}
        standbyImageId={settings.standbyImageId}
        canManage={manage}
        action={manage && <CreateAction label="Nova imagem" href="/images/new" />}
      />
    </section>
  );
}
