import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";

export type FaqEntry = {
  id: string;
  question: string;
  answer: string;
};

/**
 * Takes already-resolved question/answer pairs rather than reaching for a
 * namespace itself, because the shop-wide questions and a page's own set live
 * under different keys. Callers use `faqEntries` below.
 */
export function Faq({
  entries,
  className,
}: {
  entries: FaqEntry[];
  className?: string;
}) {
  return (
    <Accordion className={cn("w-full", className)}>
      {entries.map((entry) => (
        <AccordionItem key={entry.id} value={entry.id}>
          {/* The trigger renders an <h3>, which the base styles set in the
              display face — questions belong in the UI face. */}
          <AccordionTrigger className="py-4 font-sans text-base font-medium">
            {entry.question}
          </AccordionTrigger>
          <AccordionContent className="pb-5 text-muted-foreground">
            <p className="max-w-3xl leading-relaxed">{entry.answer}</p>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

/**
 * Resolves `<key>.question` / `<key>.answer` pairs from any translator, so a
 * question reused by several pages is still translated exactly once.
 */
export function faqEntries<P extends string, K extends string>(
  t: (key: `${P}.${K}.question` | `${P}.${K}.answer`) => string,
  prefix: P,
  keys: readonly K[]
): FaqEntry[] {
  return keys.map((key) => ({
    id: key,
    question: t(`${prefix}.${key}.question`),
    answer: t(`${prefix}.${key}.answer`),
  }));
}
