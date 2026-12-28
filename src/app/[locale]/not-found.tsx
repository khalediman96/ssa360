import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/Button";

export default async function LocaleNotFound() {
  const t = await getTranslations("notFound");

  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <h1 className="text-2xl font-semibold text-[var(--ssa-earth)]">
        {t("title")}
      </h1>
      <p className="mt-2 max-w-md text-[var(--ssa-muted)]">{t("description")}</p>
      <Link href="/" className="mt-6">
        <Button variant="primary">{t("back")}</Button>
      </Link>
    </div>
  );
}