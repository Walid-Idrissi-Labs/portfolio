import { colors } from "../../lib/colors";
import GradientText from "./gradienttext-bit";

const headingColors = [colors.beige_dark, colors.slate, colors.beige_bright];

export function SectionHeading({
  children,
  animationSpeed,
  align = "start",
  sizeClassName = "text-[3rem]",
}: {
  children: React.ReactNode;
  animationSpeed: number;
  align?: "start" | "end";
  sizeClassName?: string;
}) {
  const alignClassName = align === "end" ? "md:justify-end" : "md:justify-start";
  return (
    <div
      className={`relative w-full flex justify-center ${alignClassName} text-center md:text-left ${sizeClassName} sm:text-[3.6rem] md:text-[3.8rem] lg:text-[4.4] xl:text-[4.7rem] font-unbounded z-1 outline-red-600`}
    >
      {/* No `glass` here: the bordered variant is fully opaque, so a backdrop
          blur behind it would be paid for every frame and never seen. */}
      <GradientText colors={headingColors} animationSpeed={animationSpeed} showBorder={true} className="custom-class">
        {children}
      </GradientText>
    </div>
  );
}
