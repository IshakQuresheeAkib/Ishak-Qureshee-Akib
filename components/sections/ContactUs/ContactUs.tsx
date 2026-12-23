import Title from "@/components/ui/Title/Title";
import ContactForm from "./ContactForm";

export default function ContactUs(): React.ReactElement {
  return (
    <section
      className="deferred-section scroll-section mx-auto overflow-hidden px-4 pt-16 sm:px-6 sm:pt-24 lg:px-8 lg:pt-40 xl:pt-52"
      id="contactUs"
      aria-labelledby="contact-heading"
    >
      <div className="mx-auto mb-8 w-fit sm:mb-12 lg:mb-16">
        <Title id="contact-heading">Contact Me</Title>
      </div>

      <div className="mx-auto flex max-w-6xl flex-col items-center justify-center gap-8 lg:flex-row lg:gap-14">
        <div
          aria-hidden="true"
          className="flex w-full max-w-sm flex-1 items-center justify-center sm:max-w-md lg:max-w-xl"
        >
          <div className="grid aspect-square w-full max-w-72 place-items-center rounded-full border border-blue-200/20 bg-gradient-to-br from-blue-300/10 via-slate-950/30 to-blue-950/50 shadow-[0_24px_80px_rgba(2,8,23,0.35)] sm:max-w-80 lg:max-w-96">
            <span className="font-auto_wide text-8xl text-blue-200/85 sm:text-9xl">@</span>
          </div>
        </div>

        <div className="w-full flex-1 md:w-3/4">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
