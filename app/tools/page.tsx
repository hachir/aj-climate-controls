import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ToolDirectory } from "@/components/tool-directory";
import { HvacTools } from "@/components/hvac-tools";

export const metadata = {
  title: "HVAC Tools | EME Mechanical",
  description: "Field calculators and checkout tools for boiler flow and ignition, hydronic terminals, fire alarm shutdown, RTU/AHU, VFD, BACnet MS/TP and control signals.",
};

export default function ToolsPage() {
  return (
    <main className="dashboard-app">
      <header className="main-navbar">
        <div className="navbar-inner hvac-navbar">
          <Link className="dashboard-brand" href="/" aria-label="EME Mechanical, Plumbing, ductwork &amp; controls, home">
            <img className="brand-mark" src="/logo-mark.svg" alt="" width="48" height="48" />
            <div><strong><span className="brand-eme">EME</span> Mechanical</strong> <small>Plumbing, ductwork &amp; controls</small></div>
          </Link>
          <Link className="hvac-back-link" href="/"><ArrowLeft aria-hidden="true" /><span>Back to home</span></Link>
        </div>
      </header>
      <div className="dashboard-content hvac-page">
        <div className="page-heading"><div>
          <span className="page-eyebrow">Service toolkit</span>
          <h1>HVAC tools</h1>
          <p>Enter your field readings. Get clear calculations in the units you use.</p>
        </div></div>
        <ToolDirectory />
        <section id="field-calculators" aria-label="Field calculators" style={{ scrollMarginTop: 100 }}>
          <HvacTools />
        </section>
      </div>
    </main>
  );
}
