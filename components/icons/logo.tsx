import { cn } from "@/lib/utils";

/** The olive sprig that sits after the wordmark. */
function Sprig({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 48"
      fill="none"
      aria-hidden="true"
      className={cn("h-full w-auto", className)}
    >
      <path
        d="M14 46C14 30 18 14 30 4"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M25 12c5-6 12-7 12-7s-1 8-6 11-9 1-9 1 1-3 3-5Z"
        fill="currentColor"
        opacity="0.85"
      />
      <path
        d="M17 26c4-5 11-6 11-6s-1 7-5 10-8 1-8 1 0-3 2-5Z"
        fill="currentColor"
        opacity="0.65"
      />
      <path
        d="M12 39c-4-4-10-4-10-4s2 6 6 8 7 0 7 0 0-2-3-4Z"
        fill="currentColor"
        opacity="0.5"
      />
    </svg>
  );
}

export function Logo({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <span
      className={cn("flex flex-col leading-none text-primary", className)}
      aria-hidden="true"
    >
      <span className="flex items-end gap-1">
        <span
          className={cn(
            "font-display font-bold tracking-tight",
            compact ? "text-xl" : "text-2xl sm:text-[1.75rem]"
          )}
        >
          Petit Éveil
        </span>
        <Sprig className={compact ? "h-4" : "h-5"} />
      </span>
      <span
        className={cn(
          "font-sans font-medium tracking-[0.34em] text-primary/70",
          compact ? "text-[0.5rem]" : "text-[0.55rem] sm:text-[0.6rem]"
        )}
      >
        MONTESSORI
      </span>
    </span>
  );
}
