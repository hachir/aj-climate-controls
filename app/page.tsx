import type { CSSProperties } from "react";
import {
  Cable,
  Fan,
  Flame,
  Gauge,
  Mail,
  MapPin,
  Phone,
  Settings2,
  Siren,
  Waves,
  Wrench,
  Zap,
} from "lucide-react";
import { EquipmentGrid } from "@/components/site/equipment-grid";
import { HeroSlider } from "@/components/site/hero-slider";
import { Motion } from "@/components/site/motion";
import { ServiceRequestForm } from "@/components/site/service-request-form";
import { SiteHeader } from "@/components/site/site-header";
import styles from "@/components/site/site.module.css";
import { about, company, process, services, systemGroups } from "@/lib/site-content";
import { localBusinessJsonLd, serializeJsonLd } from "@/lib/structured-data";
import { SUPPORT_EMAIL, SUPPORT_EMAIL_HREF } from "@/lib/support";
import { toolDirectory } from "@/lib/tool-directory";

const toolIcons = { Cable, Fan, Flame, Gauge, Settings2, Siren, Waves, Zap };

export default function HomePage() {
  return (
    <div className={styles.site} data-motion-root>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(localBusinessJsonLd) }} />
      <Motion />
      <a className={styles.skipLink} href="#main">Skip to content</a>
      <SiteHeader />

      <main id="main">
        <section className={styles.hero} aria-labelledby="hero-title">
          <div className={styles.heroText}>
            <h1 id="hero-title">Plumbing, ductwork and controls for commercial buildings.</h1>
            <p>
              EME Mechanical installs and services plumbing, sheet metal ductwork and building controls,
              and installs chillers, boilers and rooftop units, for developers, builders,
              building owners and property managers across the Wasatch Front.
            </p>
            <div className={styles.heroActions}>
              <a className={`${styles.buttonPrimary} ${styles.cta}`} href="#request">
                <Wrench aria-hidden="true" /> Request service
              </a>
              <a className={styles.buttonGhost} href={company.phoneHref}>
                <Phone aria-hidden="true" /> Call {company.phone}
              </a>
            </div>
          </div>
          <HeroSlider />

          <div className={styles.rail}>
            {/* Scrolls sideways on phones, so it takes focus for arrow-key scrolling. */}
            <div className={styles.railTrack} role="region" aria-label="What we work on" tabIndex={0}>
              {systemGroups.map((group, groupIndex) => {
                const offset = systemGroups.slice(0, groupIndex).reduce((total, item) => total + item.items.length, 0);
                return (
                  <div className={styles.railGroup} key={group.trade}>
                    <p>{group.trade}</p>
                    <ul>
                      {group.items.map((item, index) => (
                        <li key={item} style={{ "--i": offset + index } as CSSProperties}>
                          <span aria-hidden="true" className={styles.screw} />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section id="services" className={styles.section} aria-labelledby="services-title">
          <div className={styles.sectionHead} data-reveal>
            <h2 id="services-title">What we do</h2>
            <p>
              Plumbing, ductwork, controls and equipment installation for commercial
              buildings, on new construction, remodels and service calls.
            </p>
          </div>
          <ul className={styles.services} data-reveal="stagger">
            {services.map((service) => (
              <li key={service.id}>
                <article className={styles.serviceCard} data-tilt>
                  <div className={styles.serviceImage}>
                    <img src={`/gallery/${service.image}.webp`} alt={service.imageAlt} loading="lazy" decoding="async" />
                  </div>
                  <div className={styles.serviceBody}>
                    <h3>{service.title}</h3>
                    <p>{service.summary}</p>
                    <ul>
                      {service.work.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </section>

        <section className={`${styles.section} ${styles.processSection}`} aria-labelledby="process-title">
          <div className={styles.sectionHead} data-reveal>
            <h2 id="process-title">How a job runs</h2>
          </div>
          <ol className={styles.process} data-reveal="stagger">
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
          <div className={styles.aboutAside}>
            <h2 id="about-title" data-reveal>About EME Mechanical</h2>
            <figure className={styles.emeLogo} data-reveal>
              <svg viewBox="0 0 360 170" role="img" aria-label="EME">
                <defs>
                  <clipPath id="eme-letters">
                    <polygon points="10,10 100,10 100,34 36,34 36,58 90,58 90,82 36,82 36,106 100,106 100,130 10,130" />
                    <polygon points="120,130 120,10 148,10 180,62 212,10 240,10 240,130 214,130 214,56 186,100 174,100 146,56 146,130" />
                    <polygon points="260,10 350,10 350,34 286,34 286,58 340,58 340,82 286,82 286,106 350,106 350,130 260,130" />
                  </clipPath>
                  <linearGradient id="eme-sheen" x1="0" x2="1" y1="0" y2="0">
                    <stop offset="0" stopColor="#fff" stopOpacity="0" />
                    <stop offset="0.5" stopColor="#fff" stopOpacity="0.7" />
                    <stop offset="1" stopColor="#fff" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <g className={styles.emeLetters}>
                  <polygon style={{ "--k": 0 } as CSSProperties} pathLength={1} points="10,10 100,10 100,34 36,34 36,58 90,58 90,82 36,82 36,106 100,106 100,130 10,130" />
                  <polygon style={{ "--k": 1 } as CSSProperties} pathLength={1} points="120,130 120,10 148,10 180,62 212,10 240,10 240,130 214,130 214,56 186,100 174,100 146,56 146,130" />
                  <polygon style={{ "--k": 2 } as CSSProperties} pathLength={1} points="260,10 350,10 350,34 286,34 286,58 340,58 340,82 286,82 286,106 350,106 350,130 260,130" />
                </g>
                <g clipPath="url(#eme-letters)">
                  <rect className={styles.emeSheen} x="-90" y="0" width="80" height="140" fill="url(#eme-sheen)" />
                </g>
                <rect className={styles.emeRule} x="10" y="150" width="340" height="6" rx="1" />
              </svg>
              <figcaption>Plumbing, ductwork &amp; controls</figcaption>
            </figure>
          </div>
          <div className={styles.aboutText} data-reveal>
            <p className={styles.lead}>{about.intro}</p>
            <h3>Our story</h3>
            <p>{about.story}</p>
          </div>
        </section>

        <section id="equipment" className={styles.section} aria-labelledby="equipment-title">
          <div className={styles.sectionHead} data-reveal>
            <h2 id="equipment-title">Equipment we work on</h2>
            <p>Piping, ductwork, controls and the equipment they serve.</p>
          </div>
          <div data-reveal>
            <EquipmentGrid />
          </div>
        </section>

        <section className={`${styles.section} ${styles.tools}`} aria-labelledby="tools-title">
          <div className={styles.toolsIntro} data-reveal>
            <h2 id="tools-title">Field tools for technicians</h2>
            <p>
              Free checkout guides and calculators for VFDs, BACnet MS/TP, boilers, rooftop units
              and control signals. Made for a phone in a mechanical room, with no sign-up.
            </p>
            <a className={styles.buttonGhost} href="/tools">Open field tools</a>
          </div>
          <ul className={styles.toolList} data-reveal="stagger">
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
          <div id="contact" className={styles.requestInfo} data-reveal>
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
          <div className={styles.formPanel} data-reveal>
            <ServiceRequestForm />
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerBrand}>
            <img src="/logo-mark.svg" alt="" width="44" height="44" />
            <div>
              <strong><span className={styles.brandEme}>EME</span> Mechanical</strong>
              <p>Plumbing, ductwork, controls and equipment installation for commercial buildings across {company.serviceArea}.</p>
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
