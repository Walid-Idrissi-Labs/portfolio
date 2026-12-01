import type { Metadata } from "next"
import { SiteNav } from "@/app/components/page/site-nav"
import { ContactExperience, ContactMarquee } from "@/app/components/page/contact"
import { InfiniteGrid } from "@/app/components/ui/bg-infinitegrid"

export const metadata: Metadata = {
    title: "Contact",
    description: "Get in touch with Walid Idrissi — open to internships, collaborations, and ideas worth chasing.",
    alternates: { canonical: "/contact" },
    openGraph: {
        title: "Contact Walid Idrissi",
        description: "Get in touch with Walid Idrissi about internships, software projects, and collaborations.",
        url: "/contact",
    },
}

export default function ContactPage() {
    return (
        <div className="relative flex min-h-svh flex-col overflow-x-clip bg-black selection:bg-beige_bright selection:text-black">
            {/* Mouse-reactive grid backdrop */}
            <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
                <InfiniteGrid className="h-full w-full pointer-events-none" />
            </div>

            <SiteNav active="/contact" logoVariant="white" />

            {/* pt clears the pinned nav — the memoji occupies y16–63 on mobile. */}
            <main className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-6 pb-16 pt-28 md:px-10 md:pt-36">
                <ContactExperience />
            </main>

            <ContactMarquee />
        </div>
    )
}
