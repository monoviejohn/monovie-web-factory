import { FaqSection } from "@/components/faq-section";
import { JsonLd } from "@/components/json-ld";
import { homeSchema } from "@/lib/schema";
const projects = [
  { title: "Riverside House", year: "2025", tag: "Interiors" },
  { title: "Adaeze — brand identity", year: "2024", tag: "Branding" },
  { title: "Quiet Hours", year: "2024", tag: "Editorial" },
  { title: "Market Street signage", year: "2023", tag: "Environmental" }
];

export default function Home() {
  return (
    <main>
      <JsonLd data={homeSchema()} />
      <header className="container flex items-center justify-between py-8">
        <span className="font-display text-xl italic">Your Name</span>
        <nav className="flex gap-6 text-sm text-muted-foreground">
          <a href="#work" className="hover:text-foreground">
            Work
          </a>
          <a href="#about" className="hover:text-foreground">
            About
          </a>
          <a href="#contact" className="hover:text-foreground">
            Contact
          </a>
        </nav>
      </header>

      <section className="container py-16 md:py-24">
        <h1 className="font-display max-w-2xl text-5xl leading-tight md:text-7xl">
          I make things that hold up to a second look.
        </h1>
      </section>

      <section id="work" className="border-t border-border">
        <div className="container grid gap-px bg-border py-px sm:grid-cols-2">
          {projects.map((project) => (
            <a
              key={project.title}
              href="#"
              className="group flex aspect-[4/3] flex-col justify-end bg-background p-6"
            >
              <div className="mb-3 aspect-[3/2] w-full bg-secondary transition-opacity group-hover:opacity-80" />
              <h2 className="font-display text-2xl">{project.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {project.tag} · {project.year}
              </p>
            </a>
          ))}
        </div>
      </section>

      <section id="about" className="container grid gap-10 border-t border-border py-20 md:grid-cols-[1fr_1.3fr]">
        <h2 className="font-display text-3xl italic">About</h2>
        <p className="max-w-md text-lg leading-relaxed text-muted-foreground">
          I&apos;m a designer working across brand, interiors, and print. I care
          about restraint — leaving a piece alone once it&apos;s said what it
          needs to say. Based wherever the project needs me to be.
        </p>
      </section>

      <section id="contact" className="border-t border-border">
        <div className="container flex flex-col items-start justify-between gap-6 py-16 md:flex-row md:items-center">
          <h2 className="font-display text-3xl italic">Let&apos;s talk about your project.</h2>
          <a
            href="mailto:hello@example.com"
            className="text-lg underline decoration-accent decoration-2 underline-offset-4"
          >
            hello@example.com
          </a>
        </div>
      </section>
      <FaqSection />
    </main>
  );
}
