"use client";
import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowUpRight, Heart } from "lucide-react";
import { dateLabel, wedding } from "@/src/config/wedding";
import { Botanical, Ornament } from "./Botanical";

export function InvitationEnvelope() {
  const [opened, setOpened] = useState(false);
  const [opening, setOpening] = useState(false);
  const reduced = useReducedMotion();
  async function open() {
    if (opening) return;
    setOpening(true);
    window.dispatchEvent(new Event("invitation-open"));
    if (!reduced) await new Promise((resolve) => setTimeout(resolve, 1100));
    setOpened(true);
  }
  return (
    <section className="opening" id="home" aria-label="Your wedding invitation">
      <AnimatePresence mode="wait">
        {!opened ? (
          <motion.div
            key="invitation"
            className="invitation-layout"
            exit={{ opacity: 0, y: reduced ? 0 : -20 }}
            transition={{ duration: 0.5 }}
          >
            <Botanical className="intro-botanical" />
            <div className="invitation-copy">
              <div className="eyebrow intro-label">
                <span /> A CELEBRATION OF LOVE <span />
              </div>
              <p className="invitation-prelude">
                Together is a beautiful place to be.
              </p>
              <h1>
                {wedding.bride.firstName}
                <span className="ampersand">&</span>
                {wedding.groom.firstName}
              </h1>
              <Ornament />
              <p className="eyebrow cordially">YOU ARE CORDIALLY INVITED</p>
              <p className="intro-description">
                to celebrate our wedding, and the beginning
                <br className="desktop-break" /> of a lifetime of little moments
                together.
              </p>
              <div
                className={`envelope ${opening ? "is-opening" : ""}`}
                aria-hidden="true"
              >
                <div className="envelope-card">
                  <span>With all our love</span>
                  <strong>{wedding.initials}</strong>
                </div>
                <div className="envelope-fold" />
                <div className="envelope-flap" />
                <div className="wax-seal">{wedding.initials}</div>
              </div>
              <button
                className="button primary open-button"
                onClick={open}
                disabled={opening}
              >
                {opening ? "WITH ALL OUR LOVE…" : "OPEN OUR INVITATION"}
                <ArrowUpRight size={16} />
              </button>
              <p className="intro-footnote">
                <Heart size={11} /> A little invitation. A lifetime of love.
              </p>
            </div>
            <div className="invitation-art">
              <div className="photo-arch">
                <Image
                  src={wedding.heroImage.src}
                  alt={wedding.heroImage.alt}
                  fill
                  sizes="(max-width: 760px) 88vw, 47vw"
                  priority
                />
                <div className="photo-shade" />
                <div className="photo-caption">
                  <span className="eyebrow">THE BEGINNING OF OUR FOREVER</span>
                  <span className="photo-script">Always, you.</span>
                </div>
              </div>
              <div className="arch-outline" />
              <Botanical className="art-botanical" />
              <span className="vertical-note">
                ONE LOVE · A THOUSAND BEAUTIFUL TOMORROWS
              </span>
              <div className="date-plaque">
                <span className="eyebrow">SAVE THE DATE</span>
                <span>{dateLabel}</span>
                <span className="eyebrow">{wedding.location}</span>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="hero"
            className="cinematic-hero"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: reduced ? 0 : 0.8 }}
            onAnimationComplete={() =>
              document
                .getElementById("hero-heading")
                ?.focus({ preventScroll: true })
            }
          >
            <Image
              src={wedding.heroImage.src}
              alt={wedding.heroImage.alt}
              fill
              sizes="100vw"
              priority
            />
            <div className="hero-overlay" />
            <div className="hero-copy">
              <p className="eyebrow">TOGETHER WITH OUR FAMILIES</p>
              <h1 id="hero-heading" tabIndex={-1}>
                {wedding.bride.firstName}
                <span>&</span>
                {wedding.groom.firstName}
              </h1>
              <p className="eyebrow">
                JOYFULLY INVITE YOU TO CELEBRATE OUR WEDDING
              </p>
              <Ornament />
              <p className="hero-date">{dateLabel}</p>
              <p>{wedding.location}</p>
              <a className="hero-scroll" href="#welcome">
                OUR FOREVER BEGINS HERE
                <ArrowDown size={18} />
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <noscript>
        <p className="no-js-note">
          Our invitation continues below. Scroll to explore our wedding day.
        </p>
      </noscript>
    </section>
  );
}
