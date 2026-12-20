import type { ReactNode } from "react";
import { toolPageMetadata } from "@/lib/tool-directory";

export const metadata = toolPageMetadata("/tools/hydronic-terminal-checkout");

export default function ToolLayout({ children }: { children: ReactNode }) {
  return children;
}
