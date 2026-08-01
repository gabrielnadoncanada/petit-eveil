"use client";

import { Suspense, useState } from "react";

/**
 * The copyright year, read on the client.
 *
 * A prerendered page has no clock: reading `new Date()` during the build would
 * bake in whatever year the deploy happened, and reading it on the server at
 * request time would cost the footer — and with it every page — its static
 * rendering. The Suspense boundary is what lets the shell be built without the
 * value and fill it in on hydration.
 */
export function CurrentYear() {
  return (
    <Suspense fallback={null}>
      <Year />
    </Suspense>
  );
}

function Year() {
  const [year] = useState(() => new Date().getFullYear());

  return <>{year}</>;
}
