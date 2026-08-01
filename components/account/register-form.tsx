"use client";

import {
  AlertCircleIcon,
  CheckCircle2Icon,
  EyeIcon,
  EyeOffIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Suspense, useActionState, useId, useState } from "react";

import { register } from "@/components/account/actions";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { IDLE_FORM_STATE } from "@/lib/account";

export function RegisterForm() {
  return (
    <Suspense fallback={<FormSkeleton />}>
      <RegisterFields />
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

function RegisterFields() {
  const t = useTranslations("Account.register");
  const login = useTranslations("Account.login");
  const [state, formAction, isPending] = useActionState(
    register,
    IDLE_FORM_STATE
  );
  const [showPassword, setShowPassword] = useState(false);
  const firstNameId = useId();
  const lastNameId = useId();
  const emailId = useId();
  const passwordId = useId();
  const marketingId = useId();

  if (state.status === "success") {
    return (
      <div
        role="status"
        className="flex items-start gap-3 rounded-xl border border-success/30 bg-success/5 px-4 py-4 text-sm leading-relaxed"
      >
        <CheckCircle2Icon
          className="mt-0.5 size-5 shrink-0 text-success"
          aria-hidden="true"
        />
        <p>{state.message}</p>
      </div>
    );
  }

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

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor={firstNameId}>{t("firstName")}</Label>
          <Input
            id={firstNameId}
            name="firstName"
            autoComplete="given-name"
            placeholder="Camille"
            className="h-11"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor={lastNameId}>{t("lastName")}</Label>
          <Input
            id={lastNameId}
            name="lastName"
            autoComplete="family-name"
            placeholder="Fortin"
            className="h-11"
          />
        </div>
      </div>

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
        <Label htmlFor={passwordId}>{t("password")}</Label>
        <div className="relative">
          <Input
            id={passwordId}
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            required
            minLength={8}
            placeholder={t("passwordPlaceholder")}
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
              {showPassword ? login("hidePassword") : login("showPassword")}
            </span>
          </button>
        </div>
        <p className="text-xs text-muted-foreground">{t("passwordHint")}</p>
      </div>

      <div className="flex items-start gap-3">
        <Checkbox id={marketingId} name="acceptsMarketing" className="mt-0.5" />
        <Label
          htmlFor={marketingId}
          className="text-sm leading-relaxed font-normal text-muted-foreground"
        >
          {t("marketing")}
        </Label>
      </div>

      <Button type="submit" disabled={isPending} className="h-11 w-full">
        {isPending ? <Spinner /> : null}
        {t("submit")}
      </Button>
    </form>
  );
}
