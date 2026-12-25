"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowUpRight, Menu, X } from "lucide-react";
import JepretinLogo from "./JepretinLogo";

const links = [
  ["beranda", "Beranda"],
  ["layout", "Layout"],
  ["cara", "Cara pakai"],
  ["faq", "FAQ"],
];

export default function HomeNav() {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const dismiss = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener("keydown", dismiss);
    return () => document.removeEventListener("keydown", dismiss);
  }, [open]);
  return (
    <header
      className="home-nav shell"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <a
        href="#beranda"
        aria-label="Beranda Jepretin"
        onClick={() => setOpen(false)}
      >
        <JepretinLogo className="logo" />
      </a>
      <button
        ref={button}
        className="nav-toggle"
        aria-expanded={open}
        aria-controls="nav"
        aria-label={open ? "Tutup menu" : "Buka menu"}
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
      <nav id="nav" className={open ? "expanded" : ""}>
        {links.map(([id, label]) => (
          <a href={"#" + id} key={id} onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
      </nav>
      <Link className="nav-cta" href="/booth">
        Buka booth <ArrowUpRight size={19} />
      </Link>
    </header>
  );
}
