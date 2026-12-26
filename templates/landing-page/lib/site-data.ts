// Single source of truth for the page's content. The visible page, JSON-LD,
// llms.txt and the markdown mirror are ALL generated from this file, so they
// cannot drift apart. Replace every [PLACEHOLDER] with client-confirmed content
// (list gaps in docs/CONTENT.md). Never invent facts, stats, testimonials,
// guarantees or credentials. The QA and AI-search gates fail while any
// [PLACEHOLDER] or [Client] text remains.
export const business = {
  name: "[Client]",
  offer: "[Offer]",
  summary: "[PLACEHOLDER: one-sentence description of the offer, confirmed by the client]",
  audience: "[PLACEHOLDER: who this is for]",
  location: "[PLACEHOLDER: city, country, or 'online']",
  contactEmail: "[PLACEHOLDER: public contact email]"
};

export const home = {
  eyebrow: "[PLACEHOLDER: eyebrow line]",
  headline: "[PLACEHOLDER: headline stating the offer]",
  subhead: "[PLACEHOLDER: one or two sentences on who this is for and what they get]",
  cta: "[PLACEHOLDER: CTA]",
  afterSignup: "[PLACEHOLDER: what happens after sign-up, confirmed by client]",
  heroImage: "[PLACEHOLDER: hero image]",
  proofPoints: [
    { value: "[PLACEHOLDER]", label: "[PLACEHOLDER: verified fact, source confirmed by client]" },
    { value: "[PLACEHOLDER]", label: "[PLACEHOLDER: verified fact, source confirmed by client]" },
    { value: "[PLACEHOLDER]", label: "[PLACEHOLDER: verified fact, source confirmed by client]" }
  ],
  sectionHeading: "[PLACEHOLDER: section heading]",
  reasons: [
    { title: "[PLACEHOLDER: reason 1]", body: "[PLACEHOLDER: one or two sentences, confirmed by client]" },
    { title: "[PLACEHOLDER: reason 2]", body: "[PLACEHOLDER: one or two sentences, confirmed by client]" },
    { title: "[PLACEHOLDER: reason 3]", body: "[PLACEHOLDER: one or two sentences, confirmed by client]" }
  ],
  closingHeading: "[PLACEHOLDER: closing headline]",
  closingBody: "[PLACEHOLDER: closing sentence, confirmed by client]"
};

// Real questions people ask about this offer, with short factual answers
// (2-4 sentences). At least 3 are required by the AI-search gate. Each pair is
// rendered visibly on the page AND emitted as FAQPage JSON-LD.
export const faq = [
  { question: "[PLACEHOLDER: question 1]", answer: "[PLACEHOLDER: answer 1, confirmed by client]" },
  { question: "[PLACEHOLDER: question 2]", answer: "[PLACEHOLDER: answer 2, confirmed by client]" },
  { question: "[PLACEHOLDER: question 3]", answer: "[PLACEHOLDER: answer 3, confirmed by client]" }
];

// Privacy policy content. Legal wording MUST come from the client or their
// lawyer. Do not invent legal or compliance claims (GDPR, NDPA, CCPA, etc.).
export const privacy = {
  title: "Privacy Policy",
  intro: "[PLACEHOLDER: one-sentence summary of this policy, confirmed by the client]",
  sections: [
    { heading: "Who we are", body: "[PLACEHOLDER: legal business name, address and contact, confirmed by client]" },
    { heading: "What personal data we collect", body: "[PLACEHOLDER: list the data collected, for example the email address entered in the sign-up form]" },
    { heading: "Why we use it", body: "[PLACEHOLDER: purposes and legal basis, confirmed by client or their lawyer]" },
    { heading: "Who we share it with", body: "[PLACEHOLDER: processors and third parties, for example the email or form provider]" },
    { heading: "How long we keep it", body: "[PLACEHOLDER: retention period, confirmed by client]" },
    { heading: "Your rights", body: "[PLACEHOLDER: rights and how to exercise them, as required for the client's markets]" },
    { heading: "Cookies and analytics", body: "[PLACEHOLDER: cookies and analytics actually used, and the consent choice offered]" },
    { heading: "Contact", body: "[PLACEHOLDER: privacy contact email, confirmed by client]" }
  ]
};

// Every public route. Add an entry (and a mirror route) for each new page; the
// sitemap, llms.txt and the checker use this list.
export const pages = [
  { path: "/", title: "Home", description: business.summary },
  { path: "/privacy", title: privacy.title, description: privacy.intro }
];
