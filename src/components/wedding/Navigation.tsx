"use client";
import { useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { wedding } from "@/src/config/wedding";
export function Navigation() {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <a className="monogram" href="#home" aria-label="Back to our invitation">
        {wedding.initials}
        <span>THE WEDDING</span>
      </a>
      <nav
        className={open ? "main-nav nav-open" : "main-nav"}
        aria-label="Wedding navigation"
      >
        {[
          ["Our story", "story"],
          ["The wedding", "wedding"],
          ["The details", "details"],
          ["Gallery", "gallery"],
        ].map(([label, id]) => (
          <a key={id} href={`#${id}`} onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
      </nav>
      <a className="nav-rsvp" href="#rsvp" onClick={() => setOpen(false)}>
        KINDLY RSVP
        <ArrowUpRight size={14} />
      </a>
      <button
        className="menu-toggle"
        onClick={() => setOpen(!open)}
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
      >
        {open ? <X /> : <Menu />}
      </button>
    </header>
  );
}
