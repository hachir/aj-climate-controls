// Customer-facing copy for the AJ EME homepage. Keep claims factual: no invented
// years in business, project counts, certifications or testimonials.

export const company = {
  name: "AJ EME",
  tagline: "HVAC controls & building automation",
  phone: "(801) 746-2828",
  phoneHref: "tel:+18017462828",
  address: "4608 S 3500 W, West Haven, UT 84401",
  mapHref: "https://maps.google.com/?q=4608+S+3500+W,+West+Haven,+UT+84401",
  serviceArea: "West Haven, Ogden, Salt Lake City and the Wasatch Front",
};

// Company copy supplied by AJ EME. Keep the wording as written.
export const about = {
  intro:
    "Whether you are a developer, builder, building owner, or property manager, we are here to serve. We are versatile, competent, affordable, and fair. We are not home run hitters; rather, single hitters. Meaning we are in this to serve your needs. If we perform to your satisfaction, you will ask us to come back as the need arises. We believe in life-long relationships with our customers. Your financial health and stability are our financial health and stability.",
  story:
    "We are serious about our legacy. Our path to success runs directly through our culture of mentoring our team to take our place as we move up in the company or on to our ultimate goal - to hand the torch to our successors, while we pursue different means of serving others.",
};

export type Service = {
  id: string;
  icon: "Cpu" | "Gauge" | "Network" | "SlidersHorizontal" | "Factory" | "Search";
  title: string;
  summary: string;
  work: string[];
};

export const services: Service[] = [
  {
    id: "ddc",
    icon: "Cpu",
    title: "Building automation & DDC",
    summary:
      "Controller installation, programming and point-to-point checkout for air handlers, rooftop units, VAV boxes and central plants.",
    work: [
      "Schneider Electric SmartX and Prolon controllers",
      "Sequence of operation testing",
      "Sensor, relay and power supply replacement",
    ],
  },
  {
    id: "vfd",
    icon: "Gauge",
    title: "VFD startup & commissioning",
    summary:
      "Drive setup, motor data, BAS start/stop and speed reference, with safeties and fire shutdown checked before handover.",
    work: [
      "Mitsubishi FR-series and Delta drives",
      "Hand/Off/Auto and remote run checks",
      "0–10 VDC and 4–20 mA speed reference",
    ],
  },
  {
    id: "bacnet",
    icon: "Network",
    title: "BACnet integration",
    summary:
      "MS/TP trunks and BACnet/IP devices brought online, addressed and documented so the front end sees every point.",
    work: [
      "MAC address and device instance planning",
      "Baud rate, termination and biasing checks",
      "Third-party equipment on the network",
    ],
  },
  {
    id: "actuators",
    icon: "SlidersHorizontal",
    title: "Actuators, dampers & valves",
    summary:
      "Belimo actuators and control valves selected, mounted, wired and stroke-tested against the BAS command.",
    work: [
      "Damper and valve actuator replacement",
      "Spring-return and fail-safe checks",
      "Feedback signal verification",
    ],
  },
  {
    id: "equipment",
    icon: "Factory",
    title: "Equipment & plant integration",
    summary:
      "Rooftop units, air handlers, boilers and chillers tied into the building automation system, including Carrier ComfortLink chillers.",
    work: [
      "Chiller and boiler enable and status",
      "RTU and AHU sequences",
      "Fire alarm shutdown interlocks",
    ],
  },
  {
    id: "service",
    icon: "Search",
    title: "Troubleshooting & service calls",
    summary:
      "When a unit won't run or a point reads wrong, we trace the signal from the controller to the device and fix the cause.",
    work: [
      "Analog and digital signal tracing",
      "Network and communication faults",
      "Written notes on what was found and fixed",
    ],
  },
];

export const systems = [
  "BACnet MS/TP",
  "BACnet/IP",
  "DDC controllers",
  "VFDs",
  "Belimo actuators",
  "0–10 VDC",
  "4–20 mA",
  "24 VAC",
  "Point-to-point",
  "Fire shutdown",
];

export const process = [
  { title: "Site walk", text: "We look at the equipment, the drawings and what isn't working." },
  { title: "Install & wire", text: "Controllers, drives, actuators and sensors mounted and wired to the drawings." },
  { title: "Program & commission", text: "Sequences loaded, points checked end to end, network brought online." },
  { title: "Hand over", text: "Final checks with you, plus notes on what was installed and tested." },
];
