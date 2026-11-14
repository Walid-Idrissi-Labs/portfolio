"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "../../lib/utils";
// The brand icons below are inlined verbatim from the `dicons` library
// (which shipped a ~3.3 MB bundle). Keeping the exact paths/fills/colors means
// the UI is unchanged while dropping that dependency.
function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" className={className}>
      <rect strokeWidth={0} fill="#ffffff" x="2.96" y="3.11" width="18.09" height="17.79" />
      <path strokeWidth={0} fill="#2867b2" d="M12,2.01c2.84,0,5.68,0,8.52,0,.76,0,1.37.54,1.47,1.2.01.07.02.15.02.22v17.14c0,.76-.6,1.38-1.36,1.42-.05,0-.1,0-.15,0H3.5c-.71,0-1.25-.38-1.44-1.03-.04-.14-.06-.28-.06-.42,0-5.69,0-11.39,0-17.08,0-.81.61-1.44,1.42-1.45.69,0,1.37,0,2.06,0h6.51ZM12.67,10.79c0-.4,0-.74,0-1.08,0-.17-.04-.23-.22-.22-.82,0-1.63.01-2.45,0-.19,0-.24.06-.24.25,0,3.04,0,6.07,0,9.11,0,.19.05.25.24.25.85,0,1.7,0,2.54,0,.19,0,.24-.05.24-.25,0-1.53,0-3.06,0-4.58,0-.32.02-.64.08-.95.12-.65.41-1.17,1.1-1.34.21-.05.44-.06.67-.06.69,0,1.14.34,1.3,1.01.09.39.12.8.13,1.2.01,1.57,0,3.14,0,4.71,0,.18.05.25.24.25.85,0,1.7,0,2.54,0,.18,0,.23-.06.23-.24,0-1.69,0-3.38,0-5.07,0-.69-.03-1.38-.19-2.06-.22-.92-.64-1.71-1.55-2.12-.9-.4-1.85-.48-2.81-.23-.79.21-1.39.69-1.85,1.42h0ZM7.95,14.27c0-1.52,0-3.04,0-4.56,0-.17-.05-.22-.22-.22-.86,0-1.72,0-2.58,0-.17,0-.22.04-.22.22,0,3.05,0,6.11,0,9.16,0,.18.07.22.23.22.85,0,1.7,0,2.54,0q.25,0,.25-.25v-4.56h0ZM6.44,8.2c.96,0,1.73-.77,1.73-1.73s-.77-1.74-1.74-1.74-1.73.77-1.73,1.75c0,.96.77,1.72,1.74,1.72h0Z" />
    </svg>
  );
}

function ArrowUpRightIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M7 7h10v10" />
      <path d="M7 17 17 7" />
    </svg>
  );
}
import {
  useAnimate,
  useInView,
  type AnimationPlaybackControls,
  type AnimationSequence,
} from "motion/react";
import { Github, File, Mail } from "lucide-react";

import { buttonVariants } from "../utilities/button";

import { AnimatedContainer } from "../utilities/animated-container";
import { HoverBorderGradient } from "../utilities/hoverbordergradient";

import { HighlightGroup, Particles } from "./highlighter";

// The four original chip spots. Each spot stacks its labels in one grid cell
// (so the chip is sized by its widest label and never resizes) and crossfades
// to the next label as the cursor leaves it. Every spot must hold the same
// number of labels. `x`/`y` is where the cursor tip lands; the cursor visits
// the spots in array order.
const SPOTS = [
  { key: "cloud", labels: ["AWS & Cloud", "Infra as Code"], className: "right-12 top-10", x: 200, y: 60 },
  { key: "stack", labels: ["Full-Stack Dev", "Databases"], className: "left-2 top-20", x: 50, y: 102 },
  { key: "ops", labels: ["Networking", "DevOps & CI/CD"], className: "bottom-20 right-1", x: 224, y: 170 },
  { key: "design", labels: ["UI-UX", "System Design"], className: "bottom-12 left-14", x: 88, y: 198 },
] as const;

const LABELS_PER_SPOT = SPOTS[0].labels.length;
const CHIP_IDLE_OPACITY = 0.5;
const HOP_PERIOD = 1.1;
const HOPS = SPOTS.length * LABELS_PER_SPOT;
// The loop ends when the cursor lands back on the first spot.
const LOOP_DURATION = 0.8 + HOP_PERIOD * (HOPS - 1) + 0.5;
const LABEL_SWAP_DELAY = 1; // seconds after the cursor leaves a spot
const LABEL_FADE = 0.6;

// Shared by the contact links and the Contact Me button.
const HOVER_GLOW = "duration-200 hover:shadow-[0_0_24px_-2px_rgba(217,217,217,0.65)]";

// The last spot is left on the final hop, so its swap lands past the end of
// the loop and is wrapped to the start of the next one. It therefore starts
// on its last label, and swaps to the first shortly after mount.
const initialLabel = (s: number) => (s === SPOTS.length - 1 ? LABELS_PER_SPOT - 1 : 0);

// Built once at module load with absolute times: one pass over the spots per
// label, so after LABELS_PER_SPOT passes every spot is back where it started
// and the repeat is seamless. Label fades use explicit [from, to] keyframes
// because motion replays each element's track verbatim on repeat. Transform +
// opacity only, so the loop never triggers layout.
const CURSOR_SEQUENCE: AnimationSequence = (() => {
  const chip = (s: number) => `[data-spot="${SPOTS[s].key}"]`;
  const label = (s: number, l: number) => `[data-label="${SPOTS[s].key}-${l}"]`;
  const sequence: AnimationSequence = [
    ["#pointer", { x: SPOTS[0].x, y: SPOTS[0].y }, { at: 0, duration: 0 }],
    [chip(0), { opacity: 1 }, { at: 0, duration: 0.3 }],
  ];
  for (let h = 1; h <= HOPS; h++) {
    const from = (h - 1) % SPOTS.length;
    const to = h % SPOTS.length;
    const pass = Math.floor((h - 1) / SPOTS.length);
    const moveAt = 0.8 + HOP_PERIOD * (h - 1);
    const swapAt = (moveAt + LABEL_SWAP_DELAY) % LOOP_DURATION;
    sequence.push(
      ["#pointer", { x: SPOTS[to].x, y: SPOTS[to].y }, { at: moveAt, duration: 0.5, ease: "easeInOut" }],
      [chip(from), { opacity: CHIP_IDLE_OPACITY }, { at: moveAt + 0.2, duration: 0.1 }],
      [label(from, pass), { opacity: [1, 0] }, { at: swapAt, duration: LABEL_FADE }],
      [label(from, (pass + 1) % LABELS_PER_SPOT), { opacity: [0, 1] }, { at: swapAt, duration: LABEL_FADE }],
    );
    // The last hop returns to the first spot; the next repeat re-lights it.
    if (h < HOPS) sequence.push([chip(to), { opacity: 1 }, { at: moveAt + 0.3, duration: 0.3 }]);
  }
  return sequence;
})();

export function HighlighterSection() {
  const [scope, animate] = useAnimate();
  const controlsRef = React.useRef<AnimationPlaybackControls | null>(null);
  const inView = useInView(scope);

  React.useEffect(() => {
    controlsRef.current = animate(CURSOR_SEQUENCE, {
      repeat: Number.POSITIVE_INFINITY,
    });
    return () => controlsRef.current?.stop();
  }, [animate]);

  // Pause the looping pointer animation while the card is offscreen.
  React.useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    if (inView) {
      controls.play();
    } else {
      controls.pause();
    }
  }, [inView]);

  return (
    <section className="relative mx-auto mb-20 mt-6 w-full max-w-5xl">
      <AnimatedContainer duration={1.8} delay={0}>
        <HighlightGroup className="group h-full">
          <div
            className="group/item h-full md:col-span-6 lg:col-span-12"
            data-aos="fade-down"
          >
            <HoverBorderGradient
              as="div"
              glowScale={1.9}
              containerClassName="rounded-3xl w-full h-full"
              className="p-0 w-full h-full bg-transparent!"
            >
              <div className="relative h-full overflow-hidden rounded-3xl bg-black">
                <Particles
                  className="absolute inset-0 -z-10 opacity-10 transition-opacity duration-1000 ease-in-out group-hover/item:opacity-100"
                  quantity={200}
                  color={"#555555"}
                  vy={-0.2}
                />
                <div className="flex justify-center">
                  <div className="flex h-full flex-col justify-center gap-10 p-4 md:h-75 md:flex-row">
                    <div
                      className="relative mx-auto h-67.5 w-75 md:h-67.5 md:w-75"
                      ref={scope}
                    >
                      {/* Pixel-art figure: 28x35 source drawn at 2x (56x70) with
                          nearest-neighbour, quantised to the site palette so it
                          costs ~1 KB and sits in the same colour world. The
                          backlight is a plain radial gradient (no blur filter),
                          and the float is CSS-only. */}
                      <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                        <div
                          aria-hidden="true"
                          className="absolute -inset-3 bg-[radial-gradient(closest-side,rgba(242,230,216,0.14),rgba(116,129,140,0.10)_55%,transparent)]"
                        />
                        <img
                          src="/avatar-pixel.png"
                          alt=""
                          width={28}
                          height={35}
                          loading="lazy"
                          decoding="async"
                          draggable={false}
                          className="pixel-avatar relative block h-[70px] w-14 select-none [image-rendering:pixelated]"
                        />
                      </div>
                      {SPOTS.map(({ key, labels, className }, s) => (
                        <div
                          key={key}
                          data-spot={key}
                          className={cn(
                            "absolute grid font-geistpixel rounded-3xl border border-slate-600 bg-slate-800 px-2 py-1.5 text-xs opacity-50",
                            className,
                          )}
                        >
                          {labels.map((label, i) => (
                            <span
                              key={label}
                              data-label={`${key}-${i}`}
                              className="col-start-1 row-start-1 whitespace-nowrap text-center"
                              style={i === initialLabel(s) ? undefined : { opacity: 0 }}
                            >
                              {label}
                            </span>
                          ))}
                        </div>
                      ))}

                      {/* Anchored at 0,0 and moved with transforms so the
                          loop never triggers layout. */}
                      <div id="pointer" className="absolute left-0 top-0">
                        <svg
                          width="16.8"
                          height="18.2"
                          viewBox="0 0 12 13"
                          className="fill-[#F2E6D8]"
                          stroke="white"
                          strokeWidth="1"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            fillRule="evenodd"
                            clipRule="evenodd"
                            d="M12 5.50676L0 0L2.83818 13L6.30623 7.86537L12 5.50676V5.50676Z"
                          />
                        </svg>
                        <span className="bg-ali relative -top-1 left-3 rounded-3xl px-2 py-1 text-xs text-white"></span>
                      </div>
                    </div>

                    <div className="mt-2 flex h-full flex-col justify-center p-2 text-center md:-mt-4 md:ml-10 md:w-100 md:text-left">
                      <div className="flex flex-col items-center">
                        <h3 className="mt-6 pb-1 font-bold">
                          <span className="text-2xl md:text-4xl font-unbounded font-medium ">
                            Open to Opportunities & Collaboration
                          </span>
                        </h3>
                      </div>
                      <p className="my-1 mb-4 text-slate-400 font-geistmono font-extralight">
                        Interested in working together, discussing an idea, or
                        exploring an opportunity? I&apos;d be glad to connect.
                      </p>
                      <div className="flex flex-wrap justify-center gap-2">
                        <Link
                          href={"mailto:walid.idrissi.labs@gmail.com"}
                          target="_blank"
                          className={cn(
                            buttonVariants({
                              variant: "outline",
                              size: "icon",
                            }),
                            HOVER_GLOW,
                          )}
                        >
                          <span className="flex items-center gap-1">
                            <Mail strokeWidth={1} className="h-5 w-5" />
                          </span>
                        </Link>

                        <Link
                          href={"https://walid-idrissi-resume.s3.us-west-2.amazonaws.com/walid-idrissi-labkhati-resume.pdf"}
                          target="_blank"
                          className={cn(
                            buttonVariants({
                              variant: "outline",
                              size: "icon",
                            }),
                            HOVER_GLOW,
                          )}
                        >
                          <span className="flex items-center gap-1">
                            <File strokeWidth={1} className="h-5 w-5" />
                          </span>
                        </Link>

                        <Link
                          href={"https://linkedin.com/in/walid-idrissi-labkhati"}
                          target="_blank"
                          className={cn(
                            buttonVariants({
                              variant: "outline",
                              size: "icon",
                            }),
                            HOVER_GLOW,
                          )}
                        >
                          <span className="flex items-center gap-1">
                            <LinkedInIcon className="h-5 w-5" />
                          </span>
                        </Link>

                        <Link
                          href={"https://github.com/walid-idrissi-labs"}
                          target="_blank"
                          className={cn(
                            buttonVariants({
                              variant: "outline",
                              size: "icon",
                            }),
                            HOVER_GLOW,
                          )}
                        >
                          <span className="flex items-center gap-1">
                            <Github strokeWidth={1} className="h-5 w-5" />
                          </span>
                        </Link>

                        <Link
                          href="/contact"
                          target="_blank"
                          className={cn(
                            buttonVariants(),
                            "[a]:hover:bg-primary",
                            HOVER_GLOW,
                          )}
                        >
                          Contact Me
                          <ArrowUpRightIcon className="h-4 w-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </HoverBorderGradient>
          </div>
        </HighlightGroup>
      </AnimatedContainer>
    </section>
  );
}
