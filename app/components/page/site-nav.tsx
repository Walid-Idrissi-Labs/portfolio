import PillNav from "./pillnav-bit";
import { colors } from "../../lib/colors";

const LOGOS: [string, string] = ["/walid_memoji_face1.webp", "/walid_memoji_facewmac.webp"];

/**
 * The pinned nav, shared by every page. `heroSelector` names the hero the nav
 * starts over: the pills stay bright while it is on screen and settle to slate
 * once it scrolls away. Pages without a hero (contact) keep them bright.
 */
export function SiteNav({
  active,
  heroSelector,
  logoVariant,
}: {
  active: "/" | "/projects" | "/contact";
  heroSelector?: string;
  logoVariant?: "glass" | "white";
}) {
  return (
    <section className="fixed inset-x-0 top-0 flex items-center justify-center px-6 xl:px-16 z-90">
      <div className="flex justify-around px-1 font-geistmono">
        <PillNav
          logos={LOGOS}
          logoAlt="Walid"
          logoVariant={logoVariant}
          items={[
            // On the home page a bare #anchor scrolls without a navigation.
            { label: "About", href: active === "/" ? "#about" : "/#about" },
            { label: "Projects", href: "/projects" },
            { label: "Contact", href: "/contact" },
          ]}
          activeHref={active}
          ease="power2.easeOut"
          baseColor="#0d0d0d99"
          pillColor="transparent"
          hoveredPillTextColor={colors.beige_bright}
          pillTextColor={heroSelector ? colors.slate : colors.beige_bright}
          heroPillTextColor={heroSelector ? colors.beige_bright : undefined}
          heroSelector={heroSelector}
        />
      </div>
    </section>
  );
}
