import { setRequestLocale } from "next-intl/server";
import { Executive360PageClient } from "./Executive360PageClient";

export default async function Executive360Page({
  params,
}: PageProps<"/[locale]/executive-360">) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <Executive360PageClient />;
}