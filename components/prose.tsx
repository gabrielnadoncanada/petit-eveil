import { cn } from "@/lib/utils";

/**
 * Renders merchant-authored HTML (Shopify product descriptions and pages).
 * Styling is written out explicitly rather than pulling in the typography
 * plugin, so the rhythm matches the rest of the design system.
 */
export function Prose({
  html,
  className,
}: {
  html: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "max-w-3xl text-sm leading-relaxed text-muted-foreground",
        "[&_h2]:mt-8 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:text-foreground",
        "[&_h3]:mt-6 [&_h3]:mb-2 [&_h3]:text-lg [&_h3]:text-foreground",
        "[&_p]:mb-4 [&_p:last-child]:mb-0",
        "[&_strong]:font-medium [&_strong]:text-foreground",
        "[&_a]:font-medium [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2",
        "[&_ul]:mb-4 [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-2",
        "[&_ol]:mb-4 [&_ol]:flex [&_ol]:list-decimal [&_ol]:flex-col [&_ol]:gap-2 [&_ol]:pl-5",
        "[&_ul>li]:relative [&_ul>li]:pl-5",
        "[&_ul>li]:before:absolute [&_ul>li]:before:top-[0.55em] [&_ul>li]:before:left-0 [&_ul>li]:before:size-1.5 [&_ul>li]:before:rounded-full [&_ul>li]:before:bg-sage [&_ul>li]:before:content-['']",
        // Spec tables (dimensions, configurations). Declared `block` with its
        // own horizontal scroll: a four-column table does not fit a phone, and
        // without this the whole page scrolls sideways instead.
        "[&_table]:my-4 [&_table]:block [&_table]:w-full [&_table]:overflow-x-auto [&_table]:border-collapse",
        "[&_th]:border-b [&_th]:border-border [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:font-medium [&_th]:whitespace-nowrap [&_th]:text-foreground",
        "[&_td]:border-b [&_td]:border-border/60 [&_td]:px-3 [&_td]:py-2 [&_td]:align-top",
        "[&_tbody_tr:last-child>td]:border-b-0",
        "[&_img]:my-6 [&_img]:rounded-xl",
        "[&_blockquote]:my-6 [&_blockquote]:border-l-2 [&_blockquote]:border-sage [&_blockquote]:pl-4 [&_blockquote]:italic",
        className
      )}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
