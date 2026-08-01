import OpengraphImage from "@/components/opengraph-image";
import type { Locale } from "@/i18n/routing";

export default async function Image({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;

  return await OpengraphImage({ locale });
}
