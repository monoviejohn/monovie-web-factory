// Single source of truth for site-wide facts used by structured data, the FAQ
// and the sitemap. Replace every [PLACEHOLDER] with client-confirmed content
// (list gaps in docs/CONTENT.md). Never invent facts, stats, testimonials,
// guarantees or credentials. The QA and AI-search gates fail while any
// [PLACEHOLDER] or [Client] text remains.
export const business = {
  name: "[Client]",
  offer: "[Offer]",
  summary: "[PLACEHOLDER: one-sentence description of the business, confirmed by the client]"
};

// Real questions people ask, with short factual answers (2-4 sentences). At
// least 3 are required by the AI-search gate. Each pair is rendered visibly on
// the home page AND emitted as FAQPage JSON-LD.
export const faq = [
  { question: "[PLACEHOLDER: question 1]", answer: "[PLACEHOLDER: answer 1, confirmed by client]" },
  { question: "[PLACEHOLDER: question 2]", answer: "[PLACEHOLDER: answer 2, confirmed by client]" },
  { question: "[PLACEHOLDER: question 3]", answer: "[PLACEHOLDER: answer 3, confirmed by client]" }
];

// Every public, indexable route. Add an entry for each new page.
export const pages: { path: string; title: string; description: string }[] = [
  { path: "/", title: "Home", description: business.summary },
  { path: "/booking", title: "Book an appointment", description: "[PLACEHOLDER: booking page description]" }
];
