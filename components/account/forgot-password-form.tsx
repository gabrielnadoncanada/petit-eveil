"use client";

import { AlertCircleIcon, CheckCircle2Icon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Suspense, useActionState, useId } from "react";

import { requestPasswordReset } from "@/components/account/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { IDLE_FORM_STATE } from "@/lib/account";

export function ForgotPasswordForm() {
  return (
    <Suspense fallback={<FormSkeleton />}>
      <ForgotPasswordFields />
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

function ForgotPasswordFields() {
  const t = useTranslations("Account.forgotPassword");
  const [state, formAction, isPending] = useActionState(
    requestPasswordReset,
    IDLE_FORM_STATE
  );
  const emailId = useId();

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

      <Button type="submit" disabled={isPending} className="h-11 w-full">
        {isPending ? <Spinner /> : null}
        {t("submit")}
      </Button>
    </form>
  );
}
