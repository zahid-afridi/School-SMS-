"use client";

import type { ComponentProps } from "react";
import { Link as RouterLink, type LinkProps as RouterLinkProps } from "react-router-dom";

type NextLinkProps = Omit<RouterLinkProps, "to"> &
  Omit<ComponentProps<"a">, "href"> & {
    href: string | { pathname?: string; query?: Record<string, string> };
    prefetch?: boolean;
    replace?: boolean;
    scroll?: boolean;
  };

function resolveHref(
  href: string | { pathname?: string; query?: Record<string, string> }
): string {
  if (typeof href === "string") return href;
  const base = href.pathname ?? "/";
  if (!href.query) return base;
  const qs = new URLSearchParams(href.query).toString();
  return qs ? `${base}?${qs}` : base;
}

export default function Link({ href, prefetch: _prefetch, scroll: _scroll, ...rest }: NextLinkProps) {
  return <RouterLink to={resolveHref(href)} {...rest} />;
}
