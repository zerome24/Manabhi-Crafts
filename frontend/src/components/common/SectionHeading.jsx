import { Reveal } from "../animations/Reveal";
import { TextReveal } from "../animations/TextReveal";

export function SectionHeading({
  eyebrow,
  title,
  italicWord,
  subtitle,
  align = "left",
  className = "",
}) {
  const alignClass = align === "center" ? "text-center mx-auto" : "text-left";

  return (
    <div className={`max-w-3xl ${alignClass} ${className}`}>
      {eyebrow && (
        <Reveal y={14} duration={0.6}>
          <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.26em] text-[#B99A62]">
            {eyebrow}
          </p>
        </Reveal>
      )}
      <TextReveal
        as="h2"
        className="font-editorial text-4xl leading-[1.12] font-normal text-[#4A3028] sm:text-5xl lg:text-[3.5rem]"
      >
        <span>{title}</span>
        {italicWord && (
          <>
            {" "}
            <span className="font-editorial-italic font-normal text-[#4A3028]/90">
              {italicWord}
            </span>
          </>
        )}
      </TextReveal>
      {subtitle && (
        <Reveal delay={0.14} y={16}>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#81766F] sm:text-base">
            {subtitle}
          </p>
        </Reveal>
      )}
    </div>
  );
}
