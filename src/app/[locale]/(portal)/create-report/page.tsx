import { setRequestLocale } from "next-intl/server";
import { CreateReportPageClient } from "./CreateReportPageClient";

export default async function CreateReportPage({
  params,
}: PageProps<"/[locale]/create-report">) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <CreateReportPageClient />;
}