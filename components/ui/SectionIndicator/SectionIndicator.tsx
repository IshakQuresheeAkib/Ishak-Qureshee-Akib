"use client";

import { useScrollSnap } from "@/context/ScrollSnapContext";
import "./SectionIndicator.css";

export default function SectionIndicator(): React.ReactElement {
  const { activeSection, sections, scrollToSection } = useScrollSnap();

  return (
    <nav className="indicator" aria-label="Section navigation" data-active={activeSection}>
      {sections.map((section, index) => (
        <label
          key={section.id}
          className={`indicator-item ${activeSection === index ? "active" : ""}`}
          title={section.title}
        >
          <input
            type="radio"
            name="section-indicator"
            checked={activeSection === index}
            onChange={() => scrollToSection(index)}
            className="sr-only"
          />
          <span className="indicator-dot" />
          <span className="indicator-label">{section.title}</span>
        </label>
      ))}
    </nav>
  );
}
