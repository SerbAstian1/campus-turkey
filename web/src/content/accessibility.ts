/**
 * Public accessibility statement, shared by the designed screen and server HTML.
 * Describe the site's goals without claiming an audit or verified conformance.
 */
export interface AccessibilitySection {
  heading: string;
  paragraphs?: string[];
  list?: string[];
}

export const accessibilityStatement = {
  title: "Accessibility Compliance",
  lead: "Campus Turkey aims to make this website usable by as many people as possible, including people who use assistive technology.",
  sections: [
    {
      heading: "Our accessibility goal",
      paragraphs: [
        "We are working toward the Web Content Accessibility Guidelines (WCAG) 2.2 Level AA. This is an ongoing goal, and this statement is not a claim that every page or feature has been independently audited or verified as conformant.",
        "Some parts of the website may not yet meet this goal. We review reported barriers and use them to guide improvements.",
      ],
    },
    {
      heading: "What we are working to support",
      paragraphs: ["Our accessibility work focuses on making it easier to:"],
      list: [
        "Navigate pages and controls using a keyboard.",
        "Understand the page structure with headings and assistive technology.",
        "Read and use content at different zoom levels and screen sizes.",
        "Identify form fields, instructions, and error messages.",
        "Read text and use controls with clear contrast and visible focus states.",
      ],
    },
    {
      heading: "Tell us about an accessibility barrier",
      paragraphs: [
        "If you have difficulty using any part of this website, contact us and tell us which page you were on, what you were trying to do, and what assistive technology or browser you use if you are comfortable sharing it. Please do not include sensitive personal information.",
        "We will review your message and work with you to provide the information or service you need through an accessible route where possible.",
      ],
    },
  ] satisfies AccessibilitySection[],
} as const;
