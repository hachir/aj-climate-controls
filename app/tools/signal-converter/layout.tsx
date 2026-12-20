import type { ReactNode } from "react";
import { toolPageMetadata } from "@/lib/tool-directory";

export const metadata = toolPageMetadata("/tools/signal-converter");

export default function ToolLayout({ children }: { children: ReactNode }) {
  return children;
}
