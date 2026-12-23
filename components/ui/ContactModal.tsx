"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { Mail } from "lucide-react";
import PillButton from "@/components/ui/PillButton";
import { useContactModal } from "@/components/providers/ContactModalProvider";
import { getEmailJSConfig, PERSONAL_INFO } from "@/lib/constants";

interface SubmissionStatus {
  message: string;
  tone: "error" | "success";
}

export default function ContactModal(): React.ReactElement | null {
  const { isOpen, closeModal } = useContactModal();
  const [shouldRender, setShouldRender] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<SubmissionStatus | null>(null);

  const dialogRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const firstInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      const frame = requestAnimationFrame(() => {
        setIsVisible(true);
        firstInputRef.current?.focus();
      });
      return () => cancelAnimationFrame(frame);
    }

    setIsVisible(false);
    const timer = window.setTimeout(() => {
      setShouldRender(false);
    }, 200);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  // Keyboard Escape + focus trap inside modal
  useEffect(() => {
    if (!shouldRender) return;

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeModal();
        return;
      }

      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [shouldRender, closeModal]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (!formRef.current || isSubmitting) return;

    setIsSubmitting(true);
    setStatus(null);

    const emailConfig = getEmailJSConfig();
    if (!emailConfig.serviceId || !emailConfig.templateId || !emailConfig.publicKey) {
      setStatus({
        message: `Email service is temporarily unavailable. Please email ${PERSONAL_INFO.email} directly.`,
        tone: "error",
      });
      setIsSubmitting(false);
      return;
    }

    try {
      const { default: emailjs } = await import("@emailjs/browser");
      const result = await emailjs.sendForm(
        emailConfig.serviceId,
        emailConfig.templateId,
        formRef.current,
        emailConfig.publicKey,
      );

      if (result.text !== "OK") {
        throw new Error("Email provider did not confirm delivery");
      }

      formRef.current.reset();
      setStatus({ message: "Message sent! I will get back to you shortly.", tone: "success" });
    } catch {
      setStatus({
        message: `Could not send your message right now. Your text is preserved—retry or email ${PERSONAL_INFO.email}.`,
        tone: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!shouldRender) return null;

  return (
    <div
      className={`fixed inset-0 z-[999] flex items-center justify-center p-3 sm:p-6 transition-opacity ${
        isVisible ? "opacity-100 duration-[360ms]" : "opacity-0 duration-[190ms]"
      }`}
      style={{ transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)" }}
      data-lenis-prevent
    >
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={closeModal}
        className="absolute inset-0 bg-[#070707]/75 backdrop-blur-xl"
      />

      {/* Dialog surface matching Elena Voss responsive modal */}
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-modal-title"
        className={`relative z-10 max-h-[92dvh] w-full max-w-5xl overflow-y-auto rounded-3xl border border-white/15 bg-[#121212]/90 p-5 backdrop-blur-xl sm:rounded-[2rem] sm:p-8 lg:p-12 transition-[transform,opacity] ${
          isVisible
            ? "scale-100 opacity-100 duration-[360ms]"
            : "scale-[0.95] opacity-0 duration-[190ms]"
        }`}
        style={{ transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)" }}
      >
        {/* Rotating gradient X button */}
        <button
          type="button"
          onClick={closeModal}
          aria-label="Close contact dialog"
          className="pressable group absolute top-4 right-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-gradient-to-r from-[#F16B0D] to-[#E61416] text-white sm:top-6 sm:right-6 sm:h-11 sm:w-11 lg:h-12 lg:w-12"
        >
          <span
            aria-hidden="true"
            className="absolute h-[1.5px] w-4 rotate-45 bg-white transition-transform duration-500 ease-in-out group-hover:rotate-[225deg] sm:w-5"
          />
          <span
            aria-hidden="true"
            className="absolute h-[1.5px] w-4 -rotate-45 bg-white transition-transform duration-500 ease-in-out group-hover:rotate-[135deg] sm:w-5"
          />
        </button>

        <div className="grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left column */}
          <div className="flex flex-col justify-between gap-5 lg:col-span-5 lg:gap-6">
            <div className="space-y-2.5 pr-12 sm:space-y-3">
              <h2
                id="contact-modal-title"
                className="text-[clamp(1.85rem,7.8vw,2.5rem)] leading-[1.08] font-medium tracking-tight text-white sm:text-4xl lg:text-5xl"
              >
                Get in Touch
              </h2>
              <p className="text-[clamp(0.9rem,3.8vw,1rem)] leading-relaxed text-white/75 sm:text-base">
                Drop a message about a role, product build, or collaboration. I usually reply within
                24 hours.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
              <p className="text-[11px] tracking-[0.16em] text-white/55 uppercase sm:text-xs">
                Direct Email
              </p>
              <a
                href={`mailto:${PERSONAL_INFO.email}`}
                className="under-multi mt-2 inline-flex items-center gap-2 break-all text-sm font-medium text-white sm:break-normal sm:text-base"
              >
                <Mail className="h-4 w-4 shrink-0 text-[#F16B0D]" strokeWidth={1.5} aria-hidden="true" />
                <span>{PERSONAL_INFO.email}</span>
              </a>
              <p className="mt-2 text-xs text-white/55">
                {PERSONAL_INFO.location} · {PERSONAL_INFO.availability}
              </p>
            </div>
          </div>

          {/* Right column EmailJS form (16px mobile inputs prevent iOS zoom) */}
          <form
            ref={formRef}
            onSubmit={handleSubmit}
            className="space-y-3.5 sm:space-y-4 lg:col-span-7"
            aria-describedby={status ? "contact-modal-status" : undefined}
          >
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
              <div>
                <label
                  htmlFor="contact-from-name"
                  className="mb-1.5 block text-xs font-medium text-white/80"
                >
                  Your Name *
                </label>
                <input
                  ref={firstInputRef}
                  id="contact-from-name"
                  name="from_name"
                  type="text"
                  autoComplete="name"
                  required
                  placeholder="Jane Doe"
                  className="min-h-[48px] w-full rounded-full border border-white/15 bg-white/10 px-5 py-3 text-base text-white placeholder:text-white/45 transition-colors duration-200 focus:border-[#FF5F00] focus:outline-none sm:text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-from-email"
                  className="mb-1.5 block text-xs font-medium text-white/80"
                >
                  Email Address *
                </label>
                <input
                  id="contact-from-email"
                  name="from_email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="jane@company.com"
                  className="min-h-[48px] w-full rounded-full border border-white/15 bg-white/10 px-5 py-3 text-base text-white placeholder:text-white/45 transition-colors duration-200 focus:border-[#FF5F00] focus:outline-none sm:text-sm"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-subject"
                className="mb-1.5 block text-xs font-medium text-white/80"
              >
                Subject
              </label>
              <input
                id="contact-subject"
                name="subject"
                type="text"
                placeholder="Front-End / Full-Stack Opportunity"
                className="min-h-[48px] w-full rounded-full border border-white/15 bg-white/10 px-5 py-3 text-base text-white placeholder:text-white/45 transition-colors duration-200 focus:border-[#FF5F00] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="mb-1.5 block text-xs font-medium text-white/80"
              >
                Your Message *
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows={4}
                required
                placeholder="Tell me about the project, timeline, or role..."
                className="w-full resize-y rounded-3xl border border-white/15 bg-white/10 px-5 py-3.5 text-base text-white placeholder:text-white/45 transition-colors duration-200 focus:border-[#FF5F00] focus:outline-none sm:text-sm"
              />
            </div>

            {status && (
              <p
                id="contact-modal-status"
                role="status"
                aria-live="polite"
                className={`status-banner rounded-2xl border px-4 py-3 text-sm ${
                  status.tone === "success"
                    ? "border-emerald-400/30 bg-emerald-500/15 text-emerald-200"
                    : "border-amber-400/30 bg-amber-500/15 text-amber-200"
                }`}
              >
                {status.message}
              </p>
            )}

            <div className="pt-1 sm:pt-2">
              <PillButton
                type="submit"
                variant="gradient"
                disabled={isSubmitting}
                aria-busy={isSubmitting}
                label={isSubmitting ? "Sending..." : "Send Message"}
                className="w-full sm:w-auto"
              />
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
