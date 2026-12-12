import type { CSSProperties } from "react";
import {
  Cable,
  Cpu,
  Factory,
  Fan,
  Flame,
  Gauge,
  Mail,
  MapPin,
  Network,
  Phone,
  Search,
  Settings2,
  Siren,
  SlidersHorizontal,
  Waves,
  Zap,
} from "lucide-react";
import { EquipmentGrid } from "@/components/site/equipment-grid";
import { ServiceRequestForm } from "@/components/site/service-request-form";
import { SiteHeader } from "@/components/site/site-header";
import styles from "@/components/site/site.module.css";
import { about, company, process, services, systems } from "@/lib/site-content";
import { SUPPORT_EMAIL, SUPPORT_EMAIL_HREF } from "@/lib/support";
import { toolDirectory } from "@/lib/tool-directory";

const serviceIcons = { Cpu, Gauge, Network, SlidersHorizontal, Factory, Search };
const toolIcons = { Cable, Fan, Flame, Gauge, Settings2, Siren, Waves, Zap };

export default function HomePage() {
  return (
    <div className={styles.site}>
      <a className={styles.skipLink} href="#main">Skip to content</a>
      <SiteHeader />

      <main id="main">
        <section className={styles.hero} aria-labelledby="hero-title">
          <div className={styles.heroText}>
            <h1 id="hero-title">We wire, program and commission the controls that run your building.</h1>
            <p>
              AJ EME handles building automation, VFD startups, BACnet integration and controls
              troubleshooting for developers, builders, building owners and property managers
              across the Wasatch Front.
            </p>
            <div className={styles.heroActions}>
              <a className={styles.buttonPrimary} href="#request">Request service</a>
              <a className={styles.buttonGhost} href={company.phoneHref}>
                <Phone aria-hidden="true" /> Call {company.phone}
              </a>
            </div>
          </div>
          <figure className={styles.heroPanel}>
            <img
              src="/gallery/prolon.webp"
              alt="Building automation controllers wired on a control panel backplate"
              width="1200"
              height="900"
              fetchPriority="high"
            />
          </figure>

          <div className={styles.rail} aria-label="Systems we work with">
            <p>Systems we work with</p>
            <ul>
              {systems.map((system, index) => (
                <li key={system} style={{ "--i": index } as CSSProperties}>
                  <span aria-hidden="true" className={styles.screw} />
                  {system}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="services" className={styles.section} aria-labelledby="services-title">
          <div className={styles.sectionHead}>
            <h2 id="services-title">What we do</h2>
            <p>
              Controls work from the first wire to the final checkout, on new construction,
              retrofits and service calls.
            </p>
          </div>
          <ul className={styles.services}>
            {services.map((service) => {
              const Icon = serviceIcons[service.icon];
              return (
                <li key={service.id}>
                  <Icon aria-hidden="true" />
                  <h3>{service.title}</h3>
                  <p>{service.summary}</p>
                  <ul>
                    {service.work.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                </li>
              );
            })}
          </ul>
        </section>

        <section className={`${styles.section} ${styles.processSection}`} aria-labelledby="process-title">
          <div className={styles.sectionHead}>
            <h2 id="process-title">How a job runs</h2>
          </div>
          <ol className={styles.process}>
            {process.map((step, index) => (
              <li key={step.title}>
                <span className={styles.terminal} aria-hidden="true">{index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="about" className={`${styles.section} ${styles.about}`} aria-labelledby="about-title">
          <h2 id="about-title">About AJ EME</h2>
          <div className={styles.aboutText}>
            <p className={styles.lead}>{about.intro}</p>
            <h3>Our story</h3>
            <p>{about.story}</p>
          </div>
        </section>

        <section id="equipment" className={styles.section} aria-labelledby="equipment-title">
          <div className={styles.sectionHead}>
            <h2 id="equipment-title">Equipment we work on</h2>
            <p>Controllers, drives, actuators, rooftop units and plant equipment we install, wire and service.</p>
          </div>
          <EquipmentGrid />
        </section>

        <section className={`${styles.section} ${styles.tools}`} aria-labelledby="tools-title">
          <div className={styles.toolsIntro}>
            <h2 id="tools-title">Field tools for technicians</h2>
            <p>
              Free checkout guides and calculators for VFDs, BACnet MS/TP, boilers, rooftop units
              and control signals. Made for a phone in a mechanical room, with no sign-up.
            </p>
            <a className={styles.buttonGhost} href="/tools">Open field tools</a>
          </div>
          <ul className={styles.toolList}>
            {toolDirectory.map((tool) => {
              const Icon = toolIcons[tool.icon];
              const href = tool.href.startsWith("#") ? `/tools${tool.href}` : tool.href;
              return (
                <li key={tool.href}>
                  <a href={href}>
                    <Icon aria-hidden="true" />
                    <span>{tool.title}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </section>

        <section id="request" className={`${styles.section} ${styles.request}`} aria-labelledby="request-title">
          <div id="contact" className={styles.requestInfo}>
            <h2 id="request-title">Request service</h2>
            <p>Tell us about the building and the problem. We reply by email to plan the next step.</p>
            <ol className={styles.nextSteps}>
              <li>Send the request with as much detail as you have.</li>
              <li>We review it and reply with questions or a time to visit.</li>
              <li>We come out, find the cause and fix it.</li>
            </ol>
            <dl className={styles.contact}>
              <div>
                <dt><Phone aria-hidden="true" /> Phone</dt>
                <dd><a href={company.phoneHref}>{company.phone}</a></dd>
              </div>
              <div>
                <dt><Mail aria-hidden="true" /> Email</dt>
                <dd><a href={SUPPORT_EMAIL_HREF}>{SUPPORT_EMAIL}</a></dd>
              </div>
              <div>
                <dt><MapPin aria-hidden="true" /> Office</dt>
                <dd><a href={company.mapHref} target="_blank" rel="noreferrer">{company.address}</a></dd>
              </div>
            </dl>
          </div>
          <div className={styles.formPanel}>
            <ServiceRequestForm />
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerBrand}>
            <img src="/logo-mark.svg" alt="" width="44" height="44" />
            <div>
              <strong>{company.name}</strong>
              <p>HVAC controls and building automation for commercial buildings across {company.serviceArea}.</p>
            </div>
          </div>
          <nav aria-label="Footer">
            <h2>Services</h2>
            {services.map((service) => <a key={service.id} href="#services">{service.title}</a>)}
          </nav>
          <nav aria-label="Company">
            <h2>Company</h2>
            <a href="#about">About</a>
            <a href="#equipment">Equipment</a>
            <a href="/tools">Field tools</a>
            <a href="#request">Request service</a>
          </nav>
          <div>
            <h2>Contact</h2>
            <a href={company.phoneHref}>{company.phone}</a>
            <a href={SUPPORT_EMAIL_HREF}>{SUPPORT_EMAIL}</a>
            <a href={company.mapHref} target="_blank" rel="noreferrer">{company.address}</a>
          </div>
        </div>
        <p className={styles.copyright}>© {new Date().getFullYear()} {company.name}. All rights reserved.</p>
      </footer>
    </div>
  );
}
