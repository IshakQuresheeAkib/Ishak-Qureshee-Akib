export default function Loading(): React.ReactElement {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-[#060807]">
      <div className="flex flex-col items-center gap-4">
        <div className="h-12 w-12 animate-spin rounded-full border-2 border-brand-primary border-t-transparent" />
        <p className="text-sm tracking-[0.16em] text-white/65 uppercase">Loading</p>
      </div>
    </div>
  );
}
