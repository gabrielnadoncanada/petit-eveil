import OpengraphImage from "@/components/opengraph-image";
import type { Locale } from "@/i18n/routing";
import { getProduct } from "@/lib/shopify";

export default async function Image({
  params,
}: {
  params: Promise<{ locale: Locale; handle: string }>;
}) {
  const { locale, handle } = await params;
  const product = await getProduct(handle);
  const title = product?.seo.title || product?.title;

  return await OpengraphImage({ locale, title });
}
