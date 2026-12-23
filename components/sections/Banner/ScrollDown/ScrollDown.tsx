export default function ScrollDown(): React.ReactElement {
  return (
    <a
      href="#projects"
      aria-label="Scroll to Projects section"
      className="absolute bottom-1 left-1/2 hidden -translate-x-1/2 flex-col items-center justify-center opacity-80 transition-opacity hover:opacity-100 lg:flex"
    >
      <span
        className="relative h-15 w-7.5 rounded-2xl border-2 border-white"
        aria-hidden="true"
      >
        <span className="absolute left-1/2 top-1.5 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-white" />
      </span>
    </a>
  );
}
