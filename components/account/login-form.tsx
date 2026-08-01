"use client";

import { AlertCircleIcon, EyeIcon, EyeOffIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Suspense, useActionState, useId, useState } from "react";

import { login } from "@/components/account/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Link } from "@/i18n/navigation";
import { IDLE_FORM_STATE } from "@/lib/account";

export function LoginForm() {
  return (
    <Suspense fallback={<FormSkeleton />}>
      <LoginFields />
    </Suspense>
  );
}

function FormSkeleton() {
  return (
    <div className="flex flex-col gap-5" aria-hidden="true">
      <div className="h-11 animate-pulse rounded-md bg-secondary/50" />
      <div className="h-11 animate-pulse rounded-md bg-secondary/50" />
      <div className="h-11 animate-pulse rounded-md bg-secondary/50" />
    </div>
  );
}

function LoginFields() {
  const t = useTranslations("Account.login");
  const [state, formAction, isPending] = useActionState(login, IDLE_FORM_STATE);
  const [showPassword, setShowPassword] = useState(false);
  const emailId = useId();
  const passwordId = useId();

  return (
    <form action={formAction} className="flex flex-col gap-5">
      {state.status === "error" ? (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2.5 text-sm text-destructive"
        >
          <AlertCircleIcon
            className="mt-0.5 size-4 shrink-0"
            aria-hidden="true"
          />
          {state.message}
        </p>
      ) : null}

      <div className="flex flex-col gap-2">
        <Label htmlFor={emailId}>{t("email")}</Label>
        <Input
          id={emailId}
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder={t("emailPlaceholder")}
          className="h-11"
        />
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-4">
          <Label htmlFor={passwordId}>{t("password")}</Label>
          <Link
            href="/account/forgot-password"
            className="text-sm text-primary hover:underline"
          >
            {t("forgot")}
          </Link>
        </div>
        <div className="relative">
          <Input
            id={passwordId}
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            minLength={5}
            placeholder="••••••••"
            className="h-11 pr-11"
          />
          <button
            type="button"
            onClick={() => setShowPassword((visible) => !visible)}
            className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-md text-muted-foreground transition-colors hover:text-foreground"
          >
            {showPassword ? (
              <EyeOffIcon className="size-4" />
            ) : (
              <EyeIcon className="size-4" />
            )}
            <span className="sr-only">
              {showPassword ? t("hidePassword") : t("showPassword")}
            </span>
          </button>
        </div>
      </div>

      <Button type="submit" disabled={isPending} className="h-11 w-full">
        {isPending ? <Spinner /> : null}
        {t("submit")}
      </Button>
    </form>
  );
}
