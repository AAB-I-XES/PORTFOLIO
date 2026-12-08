import { useState, type FormEvent } from "react";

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
      aria-label="Contact"
      className="agency-section relative flex min-h-screen min-h-[100svh] w-full flex-col justify-between px-[clamp(20px,4vw,56px)] pt-[14vh] pb-[calc(6vh+env(safe-area-inset-bottom,0px))] font-[family-name:var(--font-grotesk)] text-[#f1f3f6]"
    >
      <div className="grid gap-14 border-t border-[#f1f3f6]/12 pt-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20">
        <div>
          <h2 className="m-0 text-[15px] font-medium text-[#8b95a3]">Get in touch</h2>
          <p className="mt-5 max-w-md text-[17px] leading-[1.6] text-[#f1f3f6]/85">
            Available for select collaborations, creative frontend builds, and product design work.
          </p>
          <div className="mt-8 flex flex-wrap gap-x-7 gap-y-2 text-[15px] font-medium text-[#8b95a3]">
            <a
              href="https://github.com/AAB-I-XES"
              target="_blank"
              rel="noreferrer"
              className="transition hover:text-[#f1f3f6]"
            >
              GitHub ↗
            </a>
            <a
              href="https://www.linkedin.com/in/dibyajyoti-rabha-250671391"
              target="_blank"
              rel="noreferrer"
              className="transition hover:text-[#f1f3f6]"
            >
              LinkedIn ↗
            </a>
            <a
              href="https://x.com/RabhaDibya77515"
              target="_blank"
              rel="noreferrer"
              className="transition hover:text-[#f1f3f6]"
            >
              X ↗
            </a>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <label htmlFor="contact-name" className="block">
              <span className="text-[13px] font-medium text-[#8b95a3]">Your name</span>
              <input
                id="contact-name"
                type="text"
                autoComplete="name"
                required
                maxLength={100}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Name"
                className="mt-2 w-full border-0 border-b border-[#f1f3f6]/18 bg-transparent py-2.5 text-[15px] text-[#f1f3f6] placeholder:text-[#8b95a3]/50 focus:border-[#f1f3f6] focus:outline-none"
              />
            </label>
            <label htmlFor="contact-email" className="block">
              <span className="text-[13px] font-medium text-[#8b95a3]">Email address</span>
              <input
                id="contact-email"
                type="email"
                autoComplete="email"
                required
                maxLength={254}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="mt-2 w-full border-0 border-b border-[#f1f3f6]/18 bg-transparent py-2.5 text-[15px] text-[#f1f3f6] placeholder:text-[#8b95a3]/50 focus:border-[#f1f3f6] focus:outline-none"
              />
            </label>
          </div>
          <label htmlFor="contact-message" className="block">
            <span className="text-[13px] font-medium text-[#8b95a3]">Project or note</span>
            <textarea
              id="contact-message"
              rows={3}
              required
              maxLength={5000}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Tell me a little about it…"
              className="mt-2 w-full resize-y border-0 border-b border-[#f1f3f6]/18 bg-transparent py-2.5 text-[15px] leading-6 text-[#f1f3f6] placeholder:text-[#8b95a3]/50 focus:border-[#f1f3f6] focus:outline-none"
            />
          </label>
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <span className="text-[13px] text-[#8b95a3]">
              Opens cleanly as a draft in your email app.
            </span>
            <button
              type="submit"
              className="border-b border-[#f1f3f6] pb-1 text-[15px] font-medium text-[#f1f3f6] transition hover:text-[#8b95a3]"
            >
              {hasOpenedDraft ? "Draft opened ↗" : "Send message ↗"}
            </button>
          </div>
          {hasOpenedDraft && (
            <p role="status" className="text-[13px] text-[#8b95a3]">
              If your email client didn’t open, write directly to {CONTACT_EMAIL}.
            </p>
          )}
        </form>
      </div>

      <div className="mt-20">
        <p className="mb-4 text-[15px] font-medium text-[#8b95a3]">Direct mail</p>
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="inline-block max-w-full break-all text-[clamp(20px,4.5vw,76px)] font-extrabold leading-none tracking-[-0.04em] uppercase text-white mix-blend-difference transition-opacity hover:opacity-80"
        >
          {CONTACT_EMAIL}
        </a>
        <small className="mt-5 block text-[15px] text-[#8b95a3]">
          Experiments, products and portfolio work · Guwahati, Assam, India
        </small>
      </div>
    </section>
  );
}
