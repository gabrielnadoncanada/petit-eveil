"use client";

import { FileTextIcon, RulerIcon, SparklesIcon, TruckIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { Prose } from "@/components/prose";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function ProductDetailsTabs({
  descriptionHtml,
  dimensionsHtml,
}: {
  descriptionHtml: string;
  dimensionsHtml?: string;
}) {
  const t = useTranslations("Product");

  // Shipping and care are shop-wide policy, so they are copy, not product
  // data; a merchant-authored dimensions block wins over the generic one.
  const dimensions = dimensionsHtml ?? t("dimensionsFallback");

  return (
    <Tabs
      defaultValue="description"
      orientation="vertical"
      className="flex-col gap-6 lg:flex-row lg:gap-10"
    >
      <TabsList
        variant="line"
        className="h-fit w-full shrink-0 flex-row overflow-x-auto lg:w-56 lg:flex-col"
      >
        <TabsTrigger value="description" className="justify-start gap-2">
          <FileTextIcon />
          {t("tabs.description")}
        </TabsTrigger>
        <TabsTrigger value="dimensions" className="justify-start gap-2">
          <RulerIcon />
          {t("tabs.dimensions")}
        </TabsTrigger>
        <TabsTrigger value="shipping" className="justify-start gap-2">
          <TruckIcon />
          {t("tabs.shipping")}
        </TabsTrigger>
        <TabsTrigger value="care" className="justify-start gap-2">
          <SparklesIcon />
          {t("tabs.care")}
        </TabsTrigger>
      </TabsList>

      <TabsContent value="description">
        <Prose html={descriptionHtml} />
      </TabsContent>
      <TabsContent value="dimensions">
        <Prose html={dimensions} />
      </TabsContent>
      <TabsContent value="shipping">
        <Prose html={t("shippingCopy")} />
      </TabsContent>
      <TabsContent value="care">
        <Prose html={t("careCopy")} />
      </TabsContent>
    </Tabs>
  );
}
