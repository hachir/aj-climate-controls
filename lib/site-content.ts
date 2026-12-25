// Customer-facing copy for the EME Mechanical homepage. Keep claims factual: no invented
// years in business, project counts, certifications or testimonials.

const office = { street: "4608 S 3500 W", city: "West Haven", region: "UT", postalCode: "84401" };

export const company = {
  name: "EME Mechanical",
  // The site's former name, kept so search engines connect the two.
  formerName: "AJ EME",
  tagline: "Plumbing, ductwork & controls",
  // Public address of the live site, used for absolute links such as the share image.
  // Update it if the site moves to its own domain.
  siteUrl: "https://aj-climate-controls.ha1991ha.workers.dev",
  phone: "(801) 746-2828",
  phoneHref: "tel:+18017462828",
  office,
  address: `${office.street}, ${office.city}, ${office.region} ${office.postalCode}`,
  mapHref: "https://maps.google.com/?q=4608+S+3500+W,+West+Haven,+UT+84401",
  serviceArea: "West Haven, Ogden, Salt Lake City and the Wasatch Front",
};

// Company copy supplied by the owner. Keep the wording as written.
export const about = {
  intro:
    "Whether you are a developer, builder, building owner, or property manager, we are here to serve. We are versatile, competent, affordable, and fair. We are not home run hitters; rather, single hitters. Meaning we are in this to serve your needs. If we perform to your satisfaction, you will ask us to come back as the need arises. We believe in life-long relationships with our customers. Your financial health and stability are our financial health and stability.",
  story:
    "We are serious about our legacy. Our path to success runs directly through our culture of mentoring our team to take our place as we move up in the company or on to our ultimate goal - to hand the torch to our successors, while we pursue different means of serving others.",
};

export type Service = {
  id: string;
  title: string;
  image: string;
  imageAlt: string;
  summary: string;
  work: string[];
};

// Ordered by company priority: plumbing, ductwork, controls, then equipment installation.
export const services: Service[] = [
  {
    id: "plumbing",
    title: "Plumbing",
    image: "piping",
    imageAlt: "Copper and PVC piping on a mechanical room wall",
    summary:
      "Commercial plumbing and mechanical piping for new construction, remodels and service work.",
    work: [
      "Copper and PVC piping",
      "Backflow prevention assemblies",
      "Hydronic piping and manifolds",
      "Valve and piping repair",
    ],
  },
  {
    id: "ductwork",
    title: "Ductwork",
    image: "duct-rectangular",
    imageAlt: "Sheet metal supply ducts hung from a warehouse ceiling",
    summary:
      "Sheet metal ductwork installed and modified for supply, return and exhaust systems.",
    work: [
      "Rectangular and spiral duct",
      "Flex branches, diffusers and grilles",
      "Duct changes for remodels and retrofits",
    ],
  },
  {
    id: "controls",
    title: "Controls & building automation",
    image: "prolon",
    imageAlt: "Building automation controllers wired on a control panel backplate",
    summary:
      "DDC controls, VFDs and BACnet networks installed, programmed and commissioned, and traced down when something stops working.",
    work: [
      "Schneider Electric and Prolon controllers",
      "VFD startup and BACnet integration",
      "Belimo actuators, valves and dampers",
      "Controls troubleshooting and service calls",
    ],
  },
  {
    id: "equipment",
    title: "Chillers, boilers & rooftop units",
    image: "rooftop-city",
    imageAlt: "Packaged rooftop unit installed on a commercial roof",
    summary:
      "Installation of chillers, boilers and rooftop units, with the piping, ductwork and controls that go with them.",
    work: [
      "Air-cooled chillers",
      "Boilers and hydronic systems",
      "Packaged rooftop units (RTUs)",
      "Controls tie-in at startup",
    ],
  },
];

export const systemGroups = [
  { trade: "Plumbing", items: ["Copper pipe", "PVC pipe", "Backflow", "Hydronic"] },
  { trade: "Ductwork", items: ["Rectangular", "Spiral", "Diffusers & grilles"] },
  { trade: "Controls", items: ["DDC", "VFDs", "BACnet", "Actuators"] },
  { trade: "Equipment", items: ["Chillers", "Boilers", "RTUs"] },
];

export const process = [
  { title: "Site walk", text: "We look at the building, the drawings and what needs to be done." },
  { title: "Install", text: "Piping, ductwork, equipment and controls installed to the drawings." },
  { title: "Test & start up", text: "Piping tested, equipment started up and controls commissioned end to end." },
  { title: "Hand over", text: "Final walk-through with you, plus notes on what was installed and tested." },
];
