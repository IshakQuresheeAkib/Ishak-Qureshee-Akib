"use client";

import { type FormEvent, useRef, useState } from "react";
import { RiSendPlaneFill } from "react-icons/ri";
import CustomButton from "@/components/ui/CustomButton/CustomButton";
import { getEmailJSConfig } from "@/lib/constants";

interface SubmissionStatus {
  message: string;
  tone: "error" | "success";
}

export default function ContactForm(): React.ReactElement {
  const formRef = useRef<HTMLFormElement>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<SubmissionStatus | null>(null);

  const sendEmail = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();

    if (!formRef.current || isSubmitting) return;

    setIsSubmitting(true);
    setStatus(null);

    const emailConfig = getEmailJSConfig();

    if (!emailConfig.serviceId || !emailConfig.templateId || !emailConfig.publicKey) {
      setStatus({
        message: "Email is temporarily unavailable. Please contact me directly instead.",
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
      setStatus({ message: "Email sent successfully!", tone: "success" });
    } catch {
      setStatus({
        message: "I couldn't send your message. Please try again or contact me directly.",
        tone: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      ref={formRef}
      className="space-y-5 sm:space-y-6 lg:space-y-8"
      onSubmit={sendEmail}
      aria-describedby={status ? "contact-form-status" : undefined}
    >
      <div>
        <label
          htmlFor="from_name"
          className="mt-4 mb-1.5 block px-1 text-base font-medium text-white sm:mt-6 sm:mb-2 sm:text-lg lg:mt-10 3xl:text-xl"
        >
          Name
        </label>
        <input
          type="text"
          id="from_name"
          name="from_name"
          autoComplete="name"
          className="block w-full border-b border-white/90 bg-transparent px-1 py-2 text-sm text-white/80 outline-none focus:border-primary-500 focus:ring-primary-500 sm:py-2.5 sm:text-base 3xl:text-lg"
          placeholder="Name"
          required
        />
      </div>

      <div className="text-white/80">
        <label
          htmlFor="from_email"
          className="mt-4 mb-1.5 block px-1 text-base font-medium text-white sm:mt-6 sm:mb-2 sm:text-lg lg:mt-10 3xl:text-xl"
        >
          Your email
        </label>
        <input
          type="email"
          id="from_email"
          name="from_email"
          autoComplete="email"
          className="block w-full border-b border-white/90 bg-transparent px-1 py-2 text-sm outline-none focus:border-primary-500 focus:ring-primary-500 sm:py-2.5 sm:text-base 3xl:text-lg"
          placeholder="name@gmail.com"
          required
        />
      </div>

      <div className="sm:col-span-2">
        <label
          htmlFor="message"
          className="mt-4 mb-1.5 block px-1 text-base font-medium text-white sm:mt-6 sm:mb-2 sm:text-lg lg:mt-10 3xl:text-xl"
        >
          Your message
        </label>
        <textarea
          id="message"
          name="message"
          rows={4}
          className="block w-full resize-none border-b border-white/90 bg-transparent px-1 py-2 text-sm text-white/80 outline-none focus:border-primary-500 focus:ring-primary-500 sm:py-2.5 sm:text-base 3xl:text-lg"
          placeholder="Leave a comment..."
          required
        />
      </div>

      {status && (
        <p
          id="contact-form-status"
          role="status"
          aria-live="polite"
          className={status.tone === "success" ? "text-emerald-300" : "text-amber-200"}
        >
          {status.message}
        </p>
      )}

      <CustomButton
        type="submit"
        variant="primary"
        before={<RiSendPlaneFill className="text-lg sm:text-xl 3xl:text-2xl" aria-hidden="true" />}
        disabled={isSubmitting}
        aria-busy={isSubmitting}
        content={isSubmitting ? "Sending..." : "Send"}
      />
    </form>
  );
}
