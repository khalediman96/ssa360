import { setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";

/** RBAC role gateway disabled — open Executive 360 directly as Executive Director. */
// import { RoleGatewayPage } from "@/components/role-gateway/RoleGatewayPage";

export default async function LocaleHomePage({
  params,
}: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale);

  redirect(`/${locale}/executive-360`);

  // return <RoleGatewayPage />;
}