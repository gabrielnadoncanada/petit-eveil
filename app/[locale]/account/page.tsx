import {
  ExternalLinkIcon,
  HeartIcon,
  MapPinIcon,
  PackageIcon,
  UserRoundIcon,
} from "lucide-react";
import type { Metadata } from "next";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { cookies } from "next/headers";
import { Suspense } from "react";

import { logout } from "@/components/account/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { CUSTOMER_TOKEN_COOKIE } from "@/lib/account";
import { alternates } from "@/lib/metadata";
import { getCustomer, isShopifyConfigured } from "@/lib/shopify";
import type { Customer, MailingAddress, Order } from "@/lib/shopify/types";
import { formatPrice } from "@/lib/utils";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Account" });

  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: alternates("/account", locale),
    robots: { index: false, follow: false },
  };
}

export default async function AccountPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  // Reading the session cookie is per-visitor by definition, so it happens
  // behind a boundary and the page shell is still prerendered.
  return (
    <Suspense fallback={<AccountSkeleton />}>
      <AccountBody />
    </Suspense>
  );
}

function AccountSkeleton() {
  return (
    <div
      className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8"
      aria-hidden="true"
    >
      <div className="h-10 w-64 animate-pulse rounded-lg bg-secondary/50" />
      <div className="mt-10 h-64 animate-pulse rounded-xl bg-secondary/50" />
    </div>
  );
}

async function AccountBody() {
  const token = (await cookies()).get(CUSTOMER_TOKEN_COOKIE)?.value;

  const customer =
    isShopifyConfigured && token ? await getCustomer(token) : undefined;

  if (!customer) {
    return <SignedOut hasStaleSession={Boolean(token)} />;
  }

  return <SignedIn customer={customer} />;
}

function SignedOut({ hasStaleSession }: { hasStaleSession: boolean }) {
  const t = useTranslations("Account");

  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6 lg:px-8">
      <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-secondary">
        <UserRoundIcon
          className="size-6 text-primary"
          strokeWidth={1.5}
          aria-hidden="true"
        />
      </span>

      <h1 className="mt-6 text-balance">{t("title")}</h1>

      <p className="mt-4 text-pretty leading-relaxed text-muted-foreground">
        {hasStaleSession
          ? t("staleSession")
          : isShopifyConfigured
            ? t("signedOutIntro")
            : t("needsStore")}
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button
          className="h-12 px-6"
          nativeButton={false}
          render={<Link href="/account/login" />}
        >
          {t("signIn")}
        </Button>
        <Button
          variant="outline"
          className="h-12 px-6"
          nativeButton={false}
          render={<Link href="/shop" />}
        >
          {t("continueShopping")}
        </Button>
      </div>
    </div>
  );
}

function SignedIn({ customer }: { customer: Customer }) {
  const t = useTranslations("Account");
  const firstName = customer.firstName?.trim() || customer.displayName;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
            {t("eyebrow")}
          </p>
          <h1 className="mt-3 text-balance">
            {t("greeting", { name: firstName })}
          </h1>
          {customer.email ? (
            <p className="mt-2 text-muted-foreground">{customer.email}</p>
          ) : null}
        </div>

        <form action={logout}>
          <Button type="submit" variant="outline">
            {t("signOut")}
          </Button>
        </form>
      </div>

      <Separator className="my-10" />

      <div className="grid gap-10 lg:grid-cols-[1fr_18rem] lg:gap-14">
        <section aria-labelledby="orders-title">
          <h2 id="orders-title" className="flex items-center gap-2 text-2xl">
            <PackageIcon
              className="size-5 text-primary"
              strokeWidth={1.6}
              aria-hidden="true"
            />
            {t("ordersTitle")}
          </h2>

          {customer.orders.length === 0 ? (
            <Card className="mt-6">
              <CardContent className="flex flex-col items-start gap-4 py-8">
                <p className="text-muted-foreground">{t("noOrders")}</p>
                <Button nativeButton={false} render={<Link href="/shop" />}>
                  {t("browseShop")}
                </Button>
              </CardContent>
            </Card>
          ) : (
            <ul className="mt-6 flex flex-col gap-4">
              {customer.orders.map((order) => (
                <li key={order.id}>
                  <OrderCard order={order} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside className="flex flex-col gap-6">
          <section aria-labelledby="address-title">
            <h2
              id="address-title"
              className="flex items-center gap-2 font-display text-lg font-semibold"
            >
              <MapPinIcon
                className="size-4 text-primary"
                strokeWidth={1.6}
                aria-hidden="true"
              />
              {t("addressTitle")}
            </h2>

            <Card className="mt-3">
              <CardContent className="py-5 text-sm leading-relaxed text-muted-foreground">
                {customer.defaultAddress ? (
                  <AddressLines address={customer.defaultAddress} />
                ) : (
                  <p>{t("noAddress")}</p>
                )}
              </CardContent>
            </Card>
          </section>

          <section aria-labelledby="favourites-title">
            <h2
              id="favourites-title"
              className="flex items-center gap-2 font-display text-lg font-semibold"
            >
              <HeartIcon
                className="size-4 text-primary"
                strokeWidth={1.6}
                aria-hidden="true"
              />
              {t("favouritesTitle")}
            </h2>

            <Card className="mt-3">
              <CardContent className="py-5 text-sm leading-relaxed text-muted-foreground">
                {t("favouritesNote")}
              </CardContent>
            </Card>
          </section>
        </aside>
      </div>
    </div>
  );
}

function AddressLines({ address }: { address: MailingAddress }) {
  const name = [address.firstName, address.lastName].filter(Boolean).join(" ");
  const cityLine = [address.city, address.province, address.zip]
    .filter(Boolean)
    .join(", ");

  return (
    <address className="not-italic">
      {name ? <span className="block text-foreground">{name}</span> : null}
      {address.company ? <span className="block">{address.company}</span> : null}
      {address.address1 ? (
        <span className="block">{address.address1}</span>
      ) : null}
      {address.address2 ? (
        <span className="block">{address.address2}</span>
      ) : null}
      {cityLine ? <span className="block">{cityLine}</span> : null}
      {address.country ? <span className="block">{address.country}</span> : null}
      {address.phone ? (
        <span className="mt-1 block">{address.phone}</span>
      ) : null}
    </address>
  );
}

/**
 * Shopify returns these as SCREAMING_SNAKE enums. Narrowing to the set we
 * translated keeps the message key statically checkable, and lets an enum we
 * have never seen fall through to its raw value rather than to a warning.
 */
const FULFILLMENT_KEYS = [
  "FULFILLED",
  "IN_PROGRESS",
  "PARTIALLY_FULFILLED",
  "UNFULFILLED",
  "RESTOCKED",
] as const;

const FINANCIAL_KEYS = [
  "PAID",
  "PARTIALLY_PAID",
  "PENDING",
  "REFUNDED",
  "PARTIALLY_REFUNDED",
  "VOIDED",
] as const;

function knownKey<T extends readonly string[]>(
  keys: T,
  value: string | null | undefined
): T[number] | undefined {
  return value && (keys as readonly string[]).includes(value)
    ? (value as T[number])
    : undefined;
}

function OrderCard({ order }: { order: Order }) {
  const t = useTranslations("Account");
  const locale = useLocale();
  const format = useFormatter();

  const fulfillmentKey = knownKey(FULFILLMENT_KEYS, order.fulfillmentStatus);
  const financialKey = knownKey(FINANCIAL_KEYS, order.financialStatus);

  const fulfillment = fulfillmentKey
    ? t(`fulfillment.${fulfillmentKey}`)
    : (order.fulfillmentStatus ?? undefined);
  const financial = financialKey
    ? t(`financial.${financialKey}`)
    : (order.financialStatus ?? undefined);

  return (
    <Card>
      <CardContent className="flex flex-col gap-4 py-5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <div>
            <p className="font-medium">
              {t("orderNumber", { number: order.orderNumber })}
            </p>
            <p className="text-sm text-muted-foreground">
              <time dateTime={order.processedAt}>
                {/* A real timestamp, so it is read in the shop's time zone. */}
                {format.dateTime(new Date(order.processedAt), "instant")}
              </time>
            </p>
          </div>
          <p className="font-medium">
            {formatPrice(order.totalPrice.amount, locale, {
              currencyCode: order.totalPrice.currencyCode,
              withCurrencyCode: true,
            })}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {fulfillment ? <Badge variant="secondary">{fulfillment}</Badge> : null}
          {financial ? <Badge variant="outline">{financial}</Badge> : null}
        </div>

        <ul className="flex flex-col gap-1 text-sm text-muted-foreground">
          {order.lineItems.map((item, index) => (
            <li key={`${order.id}-${index}`}>
              {item.quantity} × {item.title}
            </li>
          ))}
        </ul>

        <a
          href={order.statusUrl}
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-primary hover:underline"
        >
          {t("trackOrder")}
          <ExternalLinkIcon className="size-3.5" aria-hidden="true" />
        </a>
      </CardContent>
    </Card>
  );
}
