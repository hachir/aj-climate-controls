import type { ReactNode } from "react";
import { toolPageMetadata } from "@/lib/tool-directory";

export const metadata = toolPageMetadata("/tools/voltage-troubleshooter");

export default function ToolLayout({ children }: { children: ReactNode }) {
  return children;
}
