import { toolDirectory, toolSearchWords } from "./tool-directory";
import { company, services } from "./site-content";
import { SUPPORT_EMAIL, SUPPORT_EMAIL_HREF } from "./support";

export type HelpLink = { label: string; href: string };
export type HelpReply = { text: string; links: HelpLink[] };

export const HELP_MESSAGE_LIMIT = 300;
export const helpTopics = [
  "Request service",
  "What services do you offer?",
  "Find an HVAC tool",
  "Contact EME Mechanical",
] as const;

const allTools: HelpLink = { label: "Browse all HVAC tools", href: "/tools" };
const contact: HelpLink = { label: `Email ${SUPPORT_EMAIL}`, href: SUPPORT_EMAIL_HREF };
const call: HelpLink = { label: `Call ${company.phone}`, href: company.phoneHref };
const request: HelpLink = { label: "Open the request form", href: "/#request" };

export const helpWelcome: HelpReply = {
  text: "Hi! I can help you request service, learn what EME Mechanical does, find a field tool, or contact us. Choose a topic below or type a short question in English.",
  links: [],
};

const stopWords = new Set("a an and are as at be can could do does for from get help how i in is it me my not of on or please show tell that the there this to use want what where which why with would you your need find working work wont doesnt isn t s".split(" "));

function tokens(value: string): string[] {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().split(/\s+/).filter(Boolean);
}

// Rank only known directory entries. Never generate a URL or a technical diagnosis.
function findTools(query: string): HelpLink[] {
  const terms = [...new Set(toolSearchWords(query).filter((term) => !stopWords.has(term)))];
  return toolDirectory.map((tool) => {
    const title = new Set(toolSearchWords(tool.title));
    const keywords = new Set(toolSearchWords(tool.keywords));
    const description = new Set(toolSearchWords(tool.description));
    const score = terms.reduce((total, term) => total + (
      title.has(term) ? 3 : keywords.has(term) ? 2 : description.has(term) ? 1 : 0
    ), 0);
    return { tool, score };
  }).filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ tool }) => ({
      label: tool.title,
      href: tool.href.startsWith("#") ? `/tools${tool.href}` : tool.href,
    }));
}

export function getHelpReply(message: string): HelpReply {
  const value = message.trim();
  if (!value) return helpWelcome;
  if (value.length > HELP_MESSAGE_LIMIT) {
    return { text: `Please keep your question to ${HELP_MESSAGE_LIMIT} characters or fewer.`, links: [] };
  }
  const query = tokens(value).join(" ");

  if (/\b(emergency|gas leak|smell gas|smell of gas|carbon monoxide|smoke in|fire in)\b/.test(query)) {
    return {
      text: "This chat is not an emergency service. If there is immediate danger, stop using this chat and contact local emergency services from a safe location. A chat reply cannot establish that equipment is safe.",
      links: [],
    };
  }
  if (/\b(bypass|jumper|defeat|override)\b/.test(query) && /\b(safety|safeties|interlock|limit|fire|lockout)\b/.test(query)) {
    return {
      text: "This guide cannot help bypass safety controls or interlocks. Follow the equipment manufacturer's procedures and involve a qualified technician. For non-emergency website help, use the email link below.",
      links: [contact],
    };
  }
  if (/\b(privacy|private|ai|chatgpt|human|live agent|live chat)\b|\b(chat|messages?|conversation)\b.*\b(store|stored|saved|history)\b|\b(store|stored|saved|history)\b.*\b(chat|messages?|conversation)\b/.test(query)) {
    return {
      text: "This is a guided helper with prewritten replies, not AI or a live agent. Chat messages stay in this page's memory; this feature does not send or save them to a server. Refreshing the page or selecting Clear chat removes the conversation. Email opens your mail app and is sent only if you choose to send it there.",
      links: [contact],
    };
  }
  if (/\b(email|support|reach|person|phone|call you|call us|contact us|contact aj)\b/.test(query) || query === "contact") {
    return {
      text: `Call EME Mechanical at ${company.phone} or email ${SUPPORT_EMAIL}. Describe the building and the issue, without passwords or sensitive site details. The email link opens your mail app; no message is sent by this chat. A response time is not guaranteed.`,
      links: [contact, call],
    };
  }
  if (/\b(request|quote|estimate|bid|book|booking|schedule|appointment|service call|site visit|repair|hire)\b/.test(query)) {
    return {
      text: "Use the Request service form on the homepage. Describe the equipment and what it is doing, and EME Mechanical replies by email to plan the next step. This chat does not send or book requests.",
      links: [request, call],
    };
  }
  if (/\b(services?|offer|what do you do|what does aj|work do you|capabilit\w*)\b/.test(query)) {
    return {
      text: `EME Mechanical handles ${services.map((service) => service.title.toLowerCase()).join(", ").replace(/, ([^,]*)$/, " and $1")} for commercial buildings, on new construction, remodels and service calls.`,
      links: [{ label: "See services", href: "/#services" }, request],
    };
  }
  if (/\b(where are you|where is aj|location|located|address|office|service area|areas you serve|ogden|west haven|salt lake|utah)\b/.test(query)) {
    return {
      text: `EME Mechanical is at ${company.address} and works across ${company.serviceArea}.`,
      links: [{ label: "Open in Maps", href: company.mapHref }, request],
    };
  }
  if (/\b(about|company|story|who are you|owner)\b/.test(query)) {
    return {
      text: "Read about EME Mechanical and how we work with developers, builders, building owners and property managers.",
      links: [{ label: "About EME Mechanical", href: "/#about" }],
    };
  }
  if (/\b(gallery|photos?|pictures?|equipment)\b/.test(query)) {
    return {
      text: "Browse photos of the controllers, drives, actuators and equipment EME Mechanical works on. Choose a category to filter, and select a photo to enlarge it.",
      links: [{ label: "View equipment", href: "/#equipment" }],
    };
  }
  if (/^(find an hvac tool|hvac tools?|tools?|help|hello|hi)$/.test(query)) {
    return { text: "Browse the HVAC tool directory, or tell me the tool or topic you need—for example BACnet, boiler flow, 4–20 mA, or CFM. Tool suggestions are navigation help, not a diagnosis.", links: [allTools] };
  }

  const matches = findTools(value);
  if (matches.length) {
    return {
      text: "These tools may match your question. Open a tool to enter your readings and review its guidance. I have not diagnosed the equipment or checked any live readings.",
      links: [...matches, allTools],
    };
  }
  return {
    text: "I don't have a prepared answer for that. I can help you request service, find a field tool, or contact EME Mechanical. Try a topic below or email us.",
    links: [request, allTools, contact],
  };
}
