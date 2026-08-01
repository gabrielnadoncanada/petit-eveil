"use client";

import { CheckCircle2Icon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { CONTACT_EMAIL } from "@/lib/site";

/** The value stays an English key; only the option label is translated. */
const SUBJECT_KEYS = [
  "advice",
  "tracking",
  "return",
  "billing",
  "partnership",
  "other",
] as const;

/**
 * Front-end only for now — wire the submit handler to the helpdesk or mail
 * provider (Shopify Inbox, Front, Resend) when one is chosen. Until then the
 * form makes clear that nothing was actually sent.
 */
export function ContactForm() {
  // `Contact.form` holds a nested `subjects` object, so it is not a leaf
  // namespace: we read from `Contact` and keep the `form.` prefix on each key.
  const t = useTranslations("Contact");
  const [sent, setSent] = useState(false);
  const nameId = useId();
  const emailId = useId();
  const orderId = useId();
  const subjectId = useId();
  const messageId = useId();

  if (sent) {
    return (
      <div
        role="status"
        className="flex items-start gap-3 rounded-xl border border-success/30 bg-success/5 px-4 py-4 text-sm leading-relaxed"
      >
        <CheckCircle2Icon
          className="mt-0.5 size-5 shrink-0 text-success"
          aria-hidden="true"
        />
        <div>
          <p className="font-medium text-foreground">{t("form.sentTitle")}</p>
          <p className="mt-1 text-muted-foreground">
            {t.rich("form.sentDescription", {
              link: () => (
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="font-medium text-primary underline underline-offset-2"
                >
                  {CONTACT_EMAIL}
                </a>
              ),
            })}
          </p>
        </div>
      </div>
    );
  }

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(true);
      }}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor={nameId}>{t("form.name")}</Label>
          <Input
            id={nameId}
            name="name"
            autoComplete="name"
            required
            className="h-11"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor={emailId}>{t("form.email")}</Label>
          <Input
            id={emailId}
            name="email"
            type="email"
            autoComplete="email"
            required
            className="h-11"
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor={subjectId}>{t("form.subject")}</Label>
          <NativeSelect id={subjectId} name="subject" className="h-11 w-full">
            {SUBJECT_KEYS.map((key) => (
              <option key={key} value={key}>
                {t(`form.subjects.${key}`)}
              </option>
            ))}
          </NativeSelect>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor={orderId}>
            {t("form.orderNumber")}{" "}
            <span className="font-normal text-muted-foreground">
              {t("form.optional")}
            </span>
          </Label>
          <Input
            id={orderId}
            name="orderNumber"
            placeholder="1042"
            className="h-11"
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor={messageId}>{t("form.message")}</Label>
        <Textarea
          id={messageId}
          name="message"
          required
          rows={6}
          placeholder={t("form.messagePlaceholder")}
        />
      </div>

      <Button type="submit" className="h-11 w-fit px-8">
        {t("form.submit")}
      </Button>
    </form>
  );
}
