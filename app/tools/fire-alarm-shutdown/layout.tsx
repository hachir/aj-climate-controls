import type { ReactNode } from "react";
import { toolPageMetadata } from "@/lib/tool-directory";

export const metadata = toolPageMetadata("/tools/fire-alarm-shutdown");

export default function ToolLayout({ children }: { children: ReactNode }) {
  return children;
}
