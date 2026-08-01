import { ImageResponse } from "next/og";
import { getTranslations } from "next-intl/server";

import type { Locale } from "@/i18n/routing";
import { SITE_NAME } from "@/lib/site";

export type Props = {
  locale: Locale;
  title?: string;
  subtitle?: string;
};

/**
 * Social card. Drawn with plain layout primitives and the runtime's default
 * font so no font binary has to ship with the app.
 */
export default async function OpengraphImage(
  props: Props
): Promise<ImageResponse> {
  const t = await getTranslations({ locale: props.locale, namespace: "Site" });

  const title = props.title ?? SITE_NAME;
  const subtitle = props.subtitle ?? t("ogSubtitle");

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          height: "100%",
          width: "100%",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#F7F4EE",
          padding: 80,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              display: "flex",
              height: 72,
              width: 72,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 36,
              backgroundColor: "#4E5A43",
              color: "#F7F4EE",
              fontSize: 36,
            }}
          >
            PÉ
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 32, color: "#4E5A43" }}>Petit Éveil</span>
            <span style={{ fontSize: 18, color: "#8FA086", letterSpacing: 6 }}>
              MONTESSORI
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <p
            style={{
              fontSize: 68,
              lineHeight: 1.1,
              color: "#2B2B2B",
              margin: 0,
            }}
          >
            {title}
          </p>
          <p style={{ fontSize: 30, color: "#6F6B62", margin: 0 }}>
            {subtitle}
          </p>
        </div>

        <div
          style={{
            display: "flex",
            height: 10,
            width: "100%",
            borderRadius: 5,
            backgroundColor: "#C86E4A",
          }}
        />
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
