import { useState, type FormEvent } from "react";
import ScrollFloat from "./ScrollFloat";

const CONTACT_EMAIL = "rabhadibyajyoti05@gmail.com";

export default function ContactSection() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [hasOpenedDraft, setHasOpenedDraft] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const subject = `Portfolio enquiry from ${name.trim()}`;
    const body = `${message.trim()}\n\n— ${name.trim()}\n${email.trim()}`;
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setHasOpenedDraft(true);
  };

  return (
    <section
      id="contact"
      className="agency-section relative w-full border-t border-white/10 px-6 pt-16 pb-24 text-[#f3f3ee] md:px-12 md:pt-20"
    >
      <header className="mx-auto mb-16 flex w-full max-w-7xl items-end justify-between border-b border-white/15 pb-6">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-white">05 / Contact</span>
          <ScrollFloat containerClassName="mt-4 max-w-2xl font-display text-4xl tracking-tight sm:text-5xl">
            Good things start with hello.
          </ScrollFloat>
        </div>
        <span className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-white/35 md:block">
          Open to select collaborations
        </span>
      </header>

      <div className="mx-auto grid w-full max-w-7xl gap-16 lg:grid-cols-2 lg:gap-24">
        <article>
          <p className="max-w-lg text-lg leading-8 text-white/65">
            Have a thoughtful project, a creative idea, or a question? I’m available for select
            freelance and collaboration opportunities.
          </p>
          <address className="mt-10 border-y border-white/15 py-6 not-italic">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">Direct line</p>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="mt-3 inline-block break-all text-xl text-white underline decoration-white/35 underline-offset-4 transition hover:decoration-white sm:text-2xl"
            >
              {CONTACT_EMAIL}
            </a>
            <p className="mt-5 text-sm text-white/50">Guwahati, Assam, India</p>
          </address>
          <nav aria-label="Social profiles" className="mt-7 flex gap-7 text-sm text-white/60">
            <a href="https://github.com/AAB-I-XES" target="_blank" rel="noreferrer" className="hover:text-white">
              GitHub
            </a>
            <a
              href="https://www.linkedin.com/in/dibyajyoti-rabha-250671391"
              target="_blank"
              rel="noreferrer"
              className="hover:text-white"
            >
              LinkedIn
            </a>
          </nav>
        </article>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid gap-8 sm:grid-cols-2">
            <label htmlFor="contact-name" className="block">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/45">Your name</span>
              <input
                id="contact-name"
                type="text"
                autoComplete="name"
                required
                maxLength={100}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Name"
                className="mt-2 w-full border-0 border-b border-white/25 bg-transparent py-3 text-sm text-white placeholder:text-white/25 focus:border-white focus:outline-none"
              />
            </label>
            <label htmlFor="contact-email" className="block">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/45">Email address</span>
              <input
                id="contact-email"
                type="email"
                autoComplete="email"
                required
                maxLength={254}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="mt-2 w-full border-0 border-b border-white/25 bg-transparent py-3 text-sm text-white placeholder:text-white/25 focus:border-white focus:outline-none"
              />
            </label>
          </div>
          <label htmlFor="contact-message" className="block">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/45">What’s on your mind?</span>
            <textarea
              id="contact-message"
              rows={5}
              required
              maxLength={5000}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Tell me a little about it..."
              className="mt-2 w-full resize-y border-0 border-b border-white/25 bg-transparent py-3 text-sm leading-6 text-white placeholder:text-white/25 focus:border-white focus:outline-none"
            />
          </label>
          <div className="flex flex-col items-start justify-between gap-5 border-t border-white/15 pt-5 sm:flex-row sm:items-center">
            <p className="max-w-sm text-xs leading-5 text-white/40">
              Your message opens as a draft in your email app and is not stored on this site.
            </p>
            <button
              type="submit"
              className="border-b border-white pb-2 text-sm text-white transition hover:text-white/65"
            >
              {hasOpenedDraft ? "Draft requested" : "Open email draft"}
            </button>
          </div>
          {hasOpenedDraft && (
            <p role="status" className="text-xs text-white/60">
              Your email app should open with the message ready. If it didn’t, email {CONTACT_EMAIL}.
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
