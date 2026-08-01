"use client";

import { MDXContent } from "@content-collections/mdx/react";
import Image from "next/image";
import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";

import { cn } from "@/lib/utils";

/**
 * MDX renderer for article bodies. The element map mirrors `components/prose`
 * so hand-written articles and merchant-authored HTML share one rhythm.
 */
const components = {
  h2: ({ className, ...props }: ComponentPropsWithoutRef<"h2">) => (
    <h2
      className={cn("mt-10 mb-3 font-display text-2xl font-bold", className)}
      {...props}
    />
  ),
  h3: ({ className, ...props }: ComponentPropsWithoutRef<"h3">) => (
    <h3
      className={cn("mt-8 mb-2 font-display text-xl font-semibold", className)}
      {...props}
    />
  ),
  p: ({ className, ...props }: ComponentPropsWithoutRef<"p">) => (
    <p className={cn("mb-4 leading-relaxed", className)} {...props} />
  ),
  ul: ({ className, ...props }: ComponentPropsWithoutRef<"ul">) => (
    <ul className={cn("mb-5 flex flex-col gap-2", className)} {...props} />
  ),
  ol: ({ className, ...props }: ComponentPropsWithoutRef<"ol">) => (
    <ol
      className={cn("mb-5 flex list-decimal flex-col gap-2 pl-5", className)}
      {...props}
    />
  ),
  li: ({ className, ...props }: ComponentPropsWithoutRef<"li">) => (
    <li
      className={cn(
        "relative pl-5 leading-relaxed",
        "before:absolute before:top-[0.6em] before:left-0 before:size-1.5 before:rounded-full before:bg-sage before:content-['']",
        "[ol_&]:pl-0 [ol_&]:before:hidden",
        className
      )}
      {...props}
    />
  ),
  strong: ({ className, ...props }: ComponentPropsWithoutRef<"strong">) => (
    <strong className={cn("font-medium text-foreground", className)} {...props} />
  ),
  blockquote: ({ className, ...props }: ComponentPropsWithoutRef<"blockquote">) => (
    <blockquote
      className={cn(
        "my-8 border-l-2 border-sage pl-5 font-display text-lg italic text-foreground",
        className
      )}
      {...props}
    />
  ),
  a: ({ href = "", className, ...props }: ComponentPropsWithoutRef<"a">) => {
    const isInternal = href.startsWith("/");
    const classes = cn(
      "font-medium text-primary underline underline-offset-2",
      className
    );

    return isInternal ? (
      <Link href={href} className={classes} {...props} />
    ) : (
      <a
        href={href}
        target="_blank"
        rel="noreferrer noopener"
        className={classes}
        {...props}
      />
    );
  },
  img: ({ src, alt, className }: ComponentPropsWithoutRef<"img">) => (
    <span className="relative my-8 block aspect-16/9 overflow-hidden rounded-xl bg-secondary/50">
      <Image
        src={typeof src === "string" ? src : ""}
        alt={alt ?? ""}
        fill
        sizes="(min-width: 768px) 48rem, 100vw"
        className={cn("object-cover", className)}
      />
    </span>
  ),
  hr: ({ className, ...props }: ComponentPropsWithoutRef<"hr">) => (
    <hr className={cn("my-10 border-border", className)} {...props} />
  ),
};

export function ArticleBody({ code }: { code: string }) {
  return (
    <div className="text-muted-foreground">
      <MDXContent code={code} components={components} />
    </div>
  );
}
