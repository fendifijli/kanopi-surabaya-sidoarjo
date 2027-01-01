import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, useHydrated } from "@tanstack/react-router";
import { Instagram, Mail, MapPin, Menu, MessageCircle } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { siteQuery } from "@/lib/site-query";
import { cn } from "@/lib/utils";
import { whatsappLink } from "@/lib/whatsapp";

import { Logo } from "./logo";

const NAV = [
  { to: "/layanan", label: "Layanan" },
  { to: "/portofolio", label: "Portofolio" },
  { to: "/faq", label: "FAQ" },
  { to: "/kontak", label: "Kontak" },
] as const;

function Header({ overlay }: { overlay: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "dark fixed inset-x-0 top-0 z-40 text-foreground transition-colors duration-500",
        overlay && !scrolled ? "bg-transparent" : "bg-background",
      )}
    >
      <div className="shell flex h-18 items-center justify-between md:h-20">
        <Link to="/" aria-label="KANOPI STUDIO, beranda">
          <Logo />
        </Link>
        <nav aria-label="Navigasi utama" className="hidden items-center gap-9 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="py-2 text-[0.95rem] transition-colors hover:text-gold"
              activeProps={{ className: "text-gold" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="size-11 md:hidden"
              aria-label="Buka menu"
            >
              <Menu className="size-6!" />
            </Button>
          </SheetTrigger>
          <SheetContent className="dark w-full border-0 bg-background text-foreground sm:max-w-md">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <SheetDescription className="sr-only">Navigasi situs</SheetDescription>
            <nav aria-label="Menu" className="mt-20 flex flex-col">
              {NAV.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className="border-b py-5 font-display text-4xl"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}

function Footer() {
  const { settings } = useSuspenseQuery(siteQuery).data;
  const linkClass = "inline-flex min-h-11 items-center gap-3 transition-colors hover:text-gold";
  return (
    <footer className="dark bg-background text-foreground">
      <div className="shell border-t pt-16 pb-28 md:pb-16">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-6 max-w-sm font-display text-2xl leading-snug">
              Bukan Sekadar Kanopi. Ini Wajah Rumah Anda.
            </p>
          </div>
          <address className="space-y-4 text-muted-foreground not-italic">
            {[settings.address_surabaya, settings.address_sidoarjo].filter(Boolean).map((a) => (
              <p key={a} className="flex gap-3">
                <MapPin className="mt-1 size-4 shrink-0 text-gold" aria-hidden="true" />
                {a}
              </p>
            ))}
          </address>
          <ul className="text-muted-foreground">
            {settings.whatsapp && (
              <li>
                <a
                  className={linkClass}
                  href={whatsappLink(settings.whatsapp)}
                  target="_blank"
                  rel="noreferrer"
                >
                  <MessageCircle className="size-4 text-gold" aria-hidden="true" /> WhatsApp
                </a>
              </li>
            )}
            {settings.email && (
              <li>
                <a className={cn(linkClass, "break-all")} href={`mailto:${settings.email}`}>
                  <Mail className="size-4 shrink-0 text-gold" aria-hidden="true" /> {settings.email}
                </a>
              </li>
            )}
            {settings.instagram_url && (
              <li>
                <a
                  className={linkClass}
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Instagram className="size-4 text-gold" aria-hidden="true" /> Instagram
                </a>
              </li>
            )}
          </ul>
        </div>
        <div className="mt-14 flex flex-wrap justify-between gap-4 text-sm text-muted-foreground">
          <p>Melayani {settings.service_area}.</p>
          <Link to="/admin" className="py-1 hover:text-gold">
            Masuk admin
          </Link>
        </div>
      </div>
    </footer>
  );
}

export function SiteShell({
  children,
  overlay = false,
}: {
  children: ReactNode;
  overlay?: boolean;
}) {
  const { settings } = useSuspenseQuery(siteQuery).data;
  // Already hydrated means an in-app navigation: only then does the page fade in.
  const navigated = useHydrated();
  return (
    <>
      <Header overlay={overlay} />
      <motion.main
        id="konten-utama"
        className={overlay ? undefined : "pt-18 md:pt-20"}
        initial={navigated ? { opacity: 0 } : false}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        {children}
      </motion.main>
      <Footer />
      {settings.whatsapp && (
        <Button
          asChild
          variant="gold"
          className="fixed right-4 bottom-4 z-30 h-13 px-5 shadow-lg hover:bg-gold md:right-8 md:bottom-8"
        >
          <a href={whatsappLink(settings.whatsapp)} target="_blank" rel="noreferrer">
            <MessageCircle className="size-5!" aria-hidden="true" /> WhatsApp
          </a>
        </Button>
      )}
    </>
  );
}
