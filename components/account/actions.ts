"use server";

import { getLocale, getTranslations } from "next-intl/server";
import { cookies } from "next/headers";

import { redirect } from "@/i18n/navigation";
import {
  CUSTOMER_TOKEN_COOKIE,
  IDLE_FORM_STATE,
  type FormState,
} from "@/lib/account";
import {
  createCustomer,
  createCustomerAccessToken,
  isShopifyConfigured,
  recoverCustomer,
} from "@/lib/shopify";

function readEmail(formData: FormData) {
  return String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
}

/** Stores the token and returns whether the session could be opened. */
async function openSession(email: string, password: string) {
  const { token } = await createCustomerAccessToken({ email, password });
  if (!token) return false;

  (await cookies()).set(CUSTOMER_TOKEN_COOKIE, token.accessToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    expires: new Date(token.expiresAt),
    path: "/",
  });

  return true;
}

export async function login(
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const t = await getTranslations("Account.errors");
  const locale = await getLocale();

  const email = readEmail(formData);
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { status: "error", message: t("missingCredentials") };
  }

  if (!isShopifyConfigured) {
    return { status: "error", message: t("needsStore") };
  }

  try {
    // Shopify distinguishes unknown accounts from wrong passwords; the UI
    // deliberately does not, so the form cannot be used to enumerate emails.
    if (!(await openSession(email, password))) {
      return { status: "error", message: t("badCredentials") };
    }
  } catch {
    return { status: "error", message: t("loginFailed") };
  }

  // Outside the try/catch: `redirect` signals by throwing. The locale-aware
  // redirect keeps the shopper in the language they signed in with. Unlike the
  // one from `next/navigation`, next-intl's is not typed as `never`, so the
  // unreachable return is there to satisfy the signature.
  redirect({ href: "/account", locale });
  return IDLE_FORM_STATE;
}

export async function register(
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const t = await getTranslations("Account");
  const locale = await getLocale();

  const email = readEmail(formData);
  const password = String(formData.get("password") ?? "");
  const firstName = String(formData.get("firstName") ?? "").trim();
  const lastName = String(formData.get("lastName") ?? "").trim();
  const acceptsMarketing = formData.get("acceptsMarketing") === "on";

  if (!email || !password) {
    return { status: "error", message: t("errors.missingRegistration") };
  }

  if (password.length < 8) {
    return { status: "error", message: t("errors.passwordTooShort") };
  }

  if (!isShopifyConfigured) {
    return { status: "error", message: t("errors.needsStore") };
  }

  try {
    const { created, errors } = await createCustomer({
      email,
      password,
      firstName: firstName || undefined,
      lastName: lastName || undefined,
      acceptsMarketing,
    });

    if (!created) {
      const taken = errors.some((error) => error.code === "TAKEN");

      return {
        status: "error",
        message: taken
          ? t("errors.emailTaken")
          : // A message from Shopify comes back in the store's language, which
            // is not necessarily this shopper's; ours always is.
            t("errors.registerFailed"),
      };
    }

    // The account exists but has no session yet; sign in straight away. If the
    // shop requires email confirmation this fails, and the customer is sent to
    // the login page instead of being left on a blank form.
    if (!(await openSession(email, password))) {
      return { status: "success", message: t("success.confirmEmail") };
    }
  } catch {
    return { status: "error", message: t("errors.registerFailed") };
  }

  redirect({ href: "/account", locale });
  return IDLE_FORM_STATE;
}

export async function requestPasswordReset(
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const t = await getTranslations("Account");
  const email = readEmail(formData);

  if (!email) {
    return { status: "error", message: t("errors.missingEmail") };
  }

  if (!isShopifyConfigured) {
    return { status: "error", message: t("errors.needsStore") };
  }

  // Always answered the same way, whether or not the account exists.
  const confirmation: FormState = {
    status: "success",
    message: t("success.resetSent", { email }),
  };

  try {
    await recoverCustomer(email);
  } catch {
    return { status: "error", message: t("errors.resetFailed") };
  }

  return confirmation;
}

export async function logout() {
  const locale = await getLocale();
  (await cookies()).delete(CUSTOMER_TOKEN_COOKIE);
  redirect({ href: "/", locale });
}
