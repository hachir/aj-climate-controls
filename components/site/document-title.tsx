"use client";

import { useEffect } from "react";

// Sets the browser tab title on pages whose <head> cannot carry their own title,
// such as the 404 page (vinext builds its <head> from the root layout only).
export function DocumentTitle({ title }: { title: string }) {
  useEffect(() => {
    document.title = title;
  }, [title]);
  return null;
}
