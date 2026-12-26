import { Piece } from "@/components/showcase/pictures";
import { ButtonLink } from "@/components/ui/button";
import { PAGES } from "@/config/pages";
import { getPage } from "@/i18n/server";

export default async function NotFound() {
  const { locale, messages: m } = await getPage();
  return (
    <div className="page section grid items-center gap-10 md:grid-cols-2">
      <div>
        <h1 className="text-display">{m.notFound.title}</h1>
        <p className="mt-6 text-lead text-secondary">{m.notFound.text}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink look="primary" href={`/${locale}`}>
            {m.notFound.home}
          </ButtonLink>
          <ButtonLink href={`/${locale}${PAGES.features}`}>{m.notFound.features}</ButtonLink>
        </div>
      </div>
      <div className="flex aspect-4/3 items-center justify-center rounded-image bg-tile">
        <Piece id="beanie" sizes="288px" className="w-2/5 -rotate-12" />
      </div>
    </div>
  );
}
