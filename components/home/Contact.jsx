"use client";

import { useState } from "react";
import { FaFacebookF, FaGithub, FaLinkedin, FaTelegramPlane, FaWhatsapp, FaYoutube } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";

import Reveal from "@/components/shared/Reveal";
import Section from "@/components/shared/Section";
import SectionHeading from "@/components/shared/SectionHeading";
import { siteConfig, socialLinks } from "@/lib/data/site";

const initialFormState = {
  name: "",
  email: "",
  message: "",
};

const contactSocialLinks = [
  { name: "LinkedIn", href: siteConfig.linkedInUrl, Icon: FaLinkedin },
  {
    name: "GitHub",
    href: socialLinks.find((link) => link.name === "GitHub")?.href || "https://github.com/Afrid25",
    Icon: FaGithub,
  },
  {
    name: "Facebook",
    href:
      socialLinks.find((link) => link.name === "Facebook")?.href || "https://www.facebook.com",
    Icon: FaFacebookF,
  },
  {
    name: "Twitter",
    href: socialLinks.find((link) => link.name === "Twitter")?.href || "https://x.com",
    Icon: FaXTwitter,
  },
  {
    name: "WhatsApp",
    href: socialLinks.find((link) => link.name === "WhatsApp")?.href || "https://wa.me/8801849667752",
    Icon: FaWhatsapp,
  },
  {
    name: "Telegram",
    href: socialLinks.find((link) => link.name === "Telegram")?.href || "https://t.me/+8801849667752",
    Icon: FaTelegramPlane,
  },
  {
    name: "YouTube",
    href: socialLinks.find((link) => link.name === "YouTube")?.href,
    Icon: FaYoutube,
  },
];

const Contact = () => {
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
      console.error(error);
      setFeedback({
        type: "error",
        message: "Message sending failed. Please try again.",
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
            <span className="text-sm font-semibold uppercase tracking-[0.2em] text-muted">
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
            <span className="text-sm font-semibold uppercase tracking-[0.2em] text-muted">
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
            <span className="text-sm font-semibold uppercase tracking-[0.2em] text-muted">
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
              role='status'
              aria-live='polite'
              className={`text-center text-sm ${
                feedback.type === "success" ? "text-accent" : "text-red-300"
              }`}
            >
              {feedback.message}
            </p>
          ) : null}
        </form>

        <div className="mx-auto mt-10 max-w-xl border-t border-border pt-8 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-muted">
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

