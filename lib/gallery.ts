type Category = {
  title: string;
  color: string;
  images: [file: string, caption: string, fill?: boolean][];
};

// Ordered by company priority: plumbing, ductwork, then controls and equipment.
export const categories: Category[] = [
  {
    title: "Plumbing", color: "#066450",
    images: [
      ["plumbing-check", "Mechanical room inspection", true],
      ["piping", "Copper and PVC piping", true],
      ["backflow", "Backflow prevention assembly", true],
      ["manifold", "Hydronic distribution manifold", true],
      ["plumbing-service", "Valve and piping service", true],
    ],
  },
  {
    title: "HVAC Ductwork", color: "#334f62",
    images: [
      ["duct-install", "Commercial duct installation", true],
      ["duct-round", "Exposed round ductwork", true],
      ["duct-branches", "Rectangular and flexible branches", true],
      ["duct-rectangular", "Sheet metal supply ducts", true],
      ["duct-diffusers", "Ceiling diffusers and spiral ducts", true],
    ],
  },
  {
    title: "Controls", color: "#9e3027",
    images: [
      ["prolon", "Prolon building automation controls", true],
      ["smartx", "Schneider Electric SmartX controller"],
      ["panel", "Prolon control panel"],
      ["network", "Prolon network controller"],
      ["zone", "VAV zone controller"],
      ["contactor", "TeSys contactor"],
      ["monitors", "Phase monitoring relays"],
    ],
  },
  {
    title: "Belimo & Actuators", color: "#a74409",
    images: [
      ["damper", "Motorized air damper"],
      ["belimo-lf", "Belimo LF24-3 actuator"],
      ["belimo-lmx", "Belimo LMX24-3-S actuator"],
      ["valve", "Three-way valve with actuator"],
      ["belimo-spring", "Belimo damper actuator"],
      ["wiring", "Actuator dimensions and wiring diagram"],
    ],
  },
  {
    title: "Sensors & Instrumentation", color: "#086576",
    images: [
      ["instruments", "Measurement and control devices"],
      ["gauges", "Temperature probes and thermocouples"],
      ["probes", "Dwyer pressure instruments"],
      ["transmitters", "Industrial switches and transmitters"],
      ["differential", "Low differential pressure sensor"],
    ],
  },
  {
    title: "Functional Devices & Relays", color: "#39424d",
    images: [["power", "Power supplies and interface relays"], ["relay", "RIBL4C relay module"]],
  },
  {
    title: "Variable Frequency Drives", color: "#795213",
    images: [["delta", "Delta MS300 variable frequency drive"], ["drives", "VFDs for motor speed control"]],
  },
  {
    title: "Rooftop Units", color: "#234775",
    images: [
      ["rooftop-city", "Packaged rooftop unit (RTU)", true],
      ["rtu-cutaway", "Inside a rooftop unit"],
      ["lennox", "Lennox rooftop unit", true],
      ["rooftop-ducts", "Rooftop unit with duct connections", true],
      ["york", "York rooftop unit", true],
      ["rooftop-package", "Twin-fan rooftop unit", true],
    ],
  },
  {
    title: "Chillers", color: "#135a85",
    images: [
      ["trane", "Trane air-cooled chiller"],
      ["chiller", "Outdoor chiller installation"],
      ["chiller-range", "Air-cooled chiller designs"],
    ],
  },
  {
    title: "HVAC Parts", color: "#27545a",
    images: [["parts", "Motors, fans, valves and replacement parts"]],
  },
];

export function autoplayDirection(position: number) {
  return position % 2 ? "previous" : "next";
}
