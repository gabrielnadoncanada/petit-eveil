import { cn } from "@/lib/utils";

/**
 * Payment marks are drawn as flat wordmarks rather than the official logos, so
 * the footer carries no third-party brand assets.
 */
const METHODS = [
  { label: "VISA", className: "text-[#1a1f71] font-bold tracking-tight" },
  { label: "Mastercard", className: "text-[#4b4b4b] font-semibold text-[9px]" },
  { label: "AMEX", className: "text-[#1f6fb2] font-bold tracking-tight" },
  { label: "Pay", className: "text-charcoal font-semibold" },
  { label: "G Pay", className: "text-[#4b4b4b] font-semibold" },
];

export function PaymentMethods({ className }: { className?: string }) {
  return (
    <ul className={cn("flex flex-wrap items-center gap-2", className)}>
      {METHODS.map((method) => (
        <li
          key={method.label}
          className="flex h-7 w-12 items-center justify-center rounded-md border border-border bg-white text-[10px] leading-none"
        >
          <span className={method.className}>{method.label}</span>
        </li>
      ))}
    </ul>
  );
}
