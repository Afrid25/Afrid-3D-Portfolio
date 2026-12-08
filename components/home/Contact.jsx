"use client";

import { useState } from "react";
import { FaFacebookF, FaGithub, FaLinkedin, FaTelegramPlane, FaWhatsapp, FaYoutube } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";

import Reveal from "@/components/shared/Reveal";
import Section from "@/components/shared/Section";
import SectionHeading from "@/components/shared/SectionHeading";

const initialFormState = {
  name: "",
  email: "",
  message: "",
};

// Order of the "Follow me" icons; links come from settings.socials (edited in /admin/settings).
const CONTACT_SOCIALS = [
  { key: "linkedin", name: "LinkedIn", Icon: FaLinkedin },
  { key: "github", name: "GitHub", Icon: FaGithub },
  { key: "facebook", name: "Facebook", Icon: FaFacebookF },
  { key: "x", name: "X", Icon: FaXTwitter },
  { key: "whatsapp", name: "WhatsApp", Icon: FaWhatsapp },
  { key: "telegram", name: "Telegram", Icon: FaTelegramPlane },
  { key: "youtube", name: "YouTube", Icon: FaYoutube },
];

const Contact = ({ socials = {} }) => {
  const contactSocialLinks = CONTACT_SOCIALS.filter(({ key }) => socials[key]).map((link) => ({ ...link, href: socials[link.key] }));
  const [form, setForm] = useState(initialFormState);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({ type: "idle", message: "" });

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setFeedback({ type: "idle", message: "" });

    try {
      const { default: emailjs } = await import("@emailjs/browser");
      await emailjs.send(
        process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID,
        process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID,
        {
          from_name: form.name,
          to_name: process.env.NEXT_PUBLIC_EMAILJS_TO_NAME,
          from_email: form.email,
          to_email: process.env.NEXT_PUBLIC_EMAILJS_TO_EMAIL,
          message: form.message,
        },
        process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY
      );

      setForm(initialFormState);
      setFeedback({
        type: "success",
        message: "Your message has been sent successfully.",
      });
    } catch (error) {
      // EmailJS rejects with { status, text } (e.g. 412 when the mail service needs reconnecting).
      console.error("EmailJS send failed:", error?.status ?? "no status", error?.text ?? error?.message ?? error);
      setFeedback({
        type: "error",
        message: "Sorry, your message couldn't be sent. Please try again in a moment, or reach me through the links below.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Section id="contact">
      <SectionHeading eyebrow="Get In Touch" title="Contact." className="text-center" />

      <Reveal
        delay={0.1}
        className="mx-auto mt-10 w-full max-w-3xl rounded-2xl border border-border bg-surface p-6 sm:p-10"
      >
        <form onSubmit={handleSubmit} className='mx-auto flex w-full max-w-xl flex-col gap-6'>
          <label className='flex flex-col gap-3 text-left'>
            <span className="text-sm font-semibold font-mono uppercase tracking-[0.12em] text-muted">
              Name
            </span>
            <input
              type='text'
              name='name'
              value={form.name}
              onChange={handleChange}
              placeholder='Your Name'
              autoComplete='name'
              required
              className="min-h-[52px] rounded-lg border border-border bg-raised px-4 text-base text-text placeholder:text-muted focus:border-accent"
            />
          </label>

          <label className='flex flex-col gap-3 text-left'>
            <span className="text-sm font-semibold font-mono uppercase tracking-[0.12em] text-muted">
              Email
            </span>
            <input
              type='email'
              name='email'
              value={form.email}
              onChange={handleChange}
              placeholder='Your Email'
              autoComplete='email'
              required
              className="min-h-[52px] rounded-lg border border-border bg-raised px-4 text-base text-text placeholder:text-muted focus:border-accent"
            />
          </label>

          <label className='flex flex-col gap-3 text-left'>
            <span className="text-sm font-semibold font-mono uppercase tracking-[0.12em] text-muted">
              Message
            </span>
            <textarea
              name='message'
              rows={6}
              value={form.message}
              onChange={handleChange}
              placeholder='Your Message'
              required
              className="rounded-lg border border-border bg-raised px-4 py-3 text-base text-text placeholder:text-muted focus:border-accent"
            />
          </label>

          <button
            type='submit'
            disabled={loading}
            className="btn-primary w-full"
          >
            {loading ? "Sending..." : "Send Message"}
          </button>

          {feedback.message ? (
            <p
              role={feedback.type === "error" ? "alert" : "status"}
              aria-live={feedback.type === "error" ? "assertive" : "polite"}
              className={`text-center text-sm ${
                feedback.type === "success" ? "text-accent" : "text-red-300"
              }`}
            >
              {feedback.message}
            </p>
          ) : null}
        </form>

        <div className="mx-auto mt-10 max-w-xl border-t border-border pt-8 text-center">
          <p className="text-sm font-semibold font-mono uppercase tracking-[0.12em] text-muted">
            Follow Me
          </p>
          <div className='mt-6 flex flex-wrap items-center justify-center gap-4 sm:gap-6'>
            {contactSocialLinks.map((link) => {
              const SocialIcon = link.Icon;

              return (
                <a
                  key={link.name}
                  href={link.href}
                  target='_blank'
                  rel='noopener noreferrer'
                  aria-label={`Open ${link.name}`}
                  className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-border bg-raised text-text hover:border-accent hover:text-accent"
                >
                  <SocialIcon size={22} aria-hidden="true" />
                </a>
              );
            })}
          </div>
        </div>
      </Reveal>
    </Section>
  );
};

export default Contact;

