"use client";

import { LockIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

/**
 * Front-end only for now — wire the submit handler to the email provider
 * (Klaviyo, Mailchimp, Shopify Marketing) when one is chosen.
 */
export function NewsletterForm({
  className,
  buttonClassName,
  showDisclaimer = true,
}: {
  className?: string;
  buttonClassName?: string;
  showDisclaimer?: boolean;
}) {
  const t = useTranslations("Newsletter");
  const [email, setEmail] = useState("");
  // The footer and the home section both render this form, so a fixed id
  // would be duplicated in the same document.
  const emailId = useId();

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <form
        className="flex flex-col gap-2 sm:flex-row"
        onSubmit={(event) => {
          event.preventDefault();
          setEmail("");
          toast.add({
            title: t("successTitle"),
            description: t("successDescription"),
            type: "success",
          });
        }}
      >
        <label htmlFor={emailId} className="sr-only">
          {t("label")}
        </label>
        <Input
          id={emailId}
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder={t("placeholder")}
          className="h-11 rounded-md bg-card"
        />
        <Button
          type="submit"
          className={cn("h-11 shrink-0 px-6", buttonClassName)}
        >
          {t("submit")}
        </Button>
      </form>

      {showDisclaimer ? (
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <LockIcon className="size-3 shrink-0" aria-hidden="true" />
          {t("disclaimer")}
        </p>
      ) : null}
    </div>
  );
}
