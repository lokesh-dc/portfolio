"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Work" },
  { href: "/experience", label: "Experience" },
  { href: "/about", label: "About" },
];
export default function MobileNav() {
  const pathname = usePathname();
  return (
    <nav className="mobile-navigation" aria-label="Mobile navigation">
      {items.map(({ href, label }) => {
        const active = href === "/" ? pathname === href : pathname.startsWith(href);
        return <Link href={href} key={href} aria-current={active ? "page" : undefined}>{label}</Link>;
      })}
    </nav>
  );
}
