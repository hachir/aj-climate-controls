import type { Metadata } from "next";
import { AdminRequests } from "@/components/admin/admin-requests";

export const metadata: Metadata = {
  title: "Service requests | EME Mechanical",
  description: "Private page for EME Mechanical staff.",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminRequests />;
}
