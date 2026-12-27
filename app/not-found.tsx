import PillButton from "@/components/ui/PillButton";

export default function NotFound(): React.ReactElement {
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#060807] px-6 text-center text-white">
      <p className="text-xs font-medium tracking-[0.18em] text-brand-accent uppercase">404</p>
      <h1 className="mt-3 text-5xl font-medium tracking-tight sm:text-6xl">Page Not Found</h1>
      <p className="mt-4 max-w-md text-base text-white/70">
        The page you are looking for does not exist or has moved.
      </p>
      <div className="mt-8">
        <PillButton variant="light" href="/" label="Back to Portfolio" />
      </div>
    </div>
  );
}
