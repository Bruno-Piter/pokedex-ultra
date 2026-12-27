"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";
import type { NavItem } from "@/components/layout/navigation";

type NavLinkProps = Omit<ComponentProps<typeof Link>, "href"> & { item: NavItem };

/**
 * Link to a main section. The Pokédex restores its own scroll position, so
 * Next must not reset it; tapping the section you're on goes back to the top.
 */
export function NavLink({ item, onClick, ...props }: NavLinkProps) {
  const pathname = usePathname();
  return (
    <Link
      href={item.href}
      scroll={item.href !== "/"}
      aria-current={item.isActive(pathname) ? "page" : undefined}
      onClick={(event) => {
        onClick?.(event);
        if (pathname === item.href) {
          event.preventDefault();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }}
      {...props}
    />
  );
}
