import Image from "next/image";
import {
  ArrowDown,
  ArrowUpRight,
  CalendarDays,
  Heart,
  MapPin,
  Plus,
} from "lucide-react";
import { wedding, dateLabel, deadlineLabel } from "@/src/config/wedding";
import { calendarStamp } from "@/src/lib/dates";
import { Botanical, Ornament } from "./Botanical";
import { Navigation } from "./Navigation";
import { InvitationEnvelope } from "./InvitationEnvelope";
import { Countdown } from "./Countdown";
import { Reveal } from "./Reveal";
import { Gallery } from "./Gallery";
import { RSVPForm } from "./RSVPForm";
import type { GuestInvitation } from "@/src/types/wedding";

export function WeddingPage({
  invitation,
  token,
}: {
  invitation?: GuestInvitation;
  token?: string;
}) {
  const calendar = `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: "TEMPLATE", text: `${wedding.bride.firstName} & ${wedding.groom.firstName}'s Wedding`, dates: `${calendarStamp(wedding.date)}/${calendarStamp(wedding.endDate)}`, details: `Ceremony: ${wedding.ceremony.time} at ${wedding.ceremony.name}. Reception: ${wedding.reception.time} at ${wedding.reception.name}, ${wedding.reception.address}.`, location: `${wedding.ceremony.name}, ${wedding.ceremony.address}`, ctz: wedding.timezone })}`;
  return (
    <>
      <a className="skip-link" href="#welcome">
        Skip to wedding details
      </a>
      <Navigation />
      <main>
        <InvitationEnvelope />
        <div className="invitation-ribbon">
          <span>{dateLabel}</span>
          <span className="ribbon-flower">✧</span>
          <span>{wedding.location}</span>
          <a href="#welcome" aria-label="Explore our wedding">
            <ArrowDown size={16} />
          </a>
        </div>
        <section id="welcome" className="welcome section">
          <Botanical className="welcome-botanical" />
          <Reveal>
            <p className="eyebrow">WITH FULL HEARTS & OPEN ARMS</p>
            <h2>
              {invitation
                ? `Dear ${invitation.guest_name},`
                : "Some days change"}
              <br />
              {!invitation && <em>everything.</em>}
            </h2>
            <p className="intro-text">
              With joyful hearts, we invite you to celebrate our special day.
              <br />A day for happy tears, warm embraces, and the people who
              make
              <br className="desktop-break" /> our lives so wonderfully full. A
              day made even sweeter with you.
            </p>
            {invitation && (
              <p className="guest-allowance">
                We have lovingly reserved {invitation.max_guests}{" "}
                {invitation.max_guests === 1 ? "seat" : "seats"} for you.
              </p>
            )}
            <span className="signature">
              With love, {wedding.bride.firstName} & {wedding.groom.firstName}
            </span>
            <Ornament />
          </Reveal>
          <Countdown />
        </section>
        <section id="story" className="section story-section">
          <div className="section-heading">
            <p className="eyebrow">THE WAY WE FOUND EACH OTHER</p>
            <h2>
              Every love story is beautiful.
              <br />
              <em>Ours is my favorite.</em>
            </h2>
            <p>A few chapters that led us here.</p>
          </div>
          <div className="story-list">
            {wedding.story.map((story, i) => (
              <Reveal
                className={`story-row ${i % 2 ? "story-reverse" : ""}`}
                key={story.label}
              >
                <div className="story-image">
                  <Image
                    src={story.image}
                    alt={story.title}
                    fill
                    sizes="(max-width: 760px) 90vw, 42vw"
                  />
                  <span className="story-number">0{i + 1}</span>
                </div>
                <div className="story-copy">
                  <p className="eyebrow">
                    {story.label} <span> / </span> {story.date}
                  </p>
                  <h3>{story.title}</h3>
                  <p>{story.description}</p>
                  <span className="fine-line" />
                </div>
              </Reveal>
            ))}
          </div>
        </section>
        <section id="wedding" className="section wedding-day">
          <div className="section-heading">
            <p className="eyebrow">ONE BEAUTIFUL DAY, A LIFETIME AHEAD</p>
            <h2>
              The wedding <em>day.</em>
            </h2>
            <p>
              {dateLabel} · {wedding.location}
            </p>
          </div>
          <div className="venue-grid">
            {(
              [
                ["The ceremony", wedding.ceremony],
                ["The celebration", wedding.reception],
              ] as const
            ).map(([title, venue], i) => (
              <Reveal className="venue" key={title}>
                <div className="venue-image">
                  <Image
                    src={venue.image}
                    alt={`Wedding ${i === 0 ? "ceremony" : "reception"} inspiration; sample venue photograph`}
                    fill
                    sizes="(max-width: 760px) 90vw, 44vw"
                  />
                  <span className="venue-time">{venue.time}</span>
                </div>
                <p className="eyebrow">{title}</p>
                <h3>{venue.name}</h3>
                <p className="venue-address">
                  <MapPin size={15} />
                  {venue.address}
                </p>
                <a
                  className="text-link"
                  href={venue.maps}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GET DIRECTIONS
                  <ArrowUpRight size={16} />
                </a>
              </Reveal>
            ))}
          </div>
          <div className="calendar-links">
            <a
              className="button outline"
              href={calendar}
              target="_blank"
              rel="noopener noreferrer"
            >
              <CalendarDays size={16} /> ADD TO GOOGLE CALENDAR
            </a>
            <a className="text-link" href="/api/calendar" download>
              DOWNLOAD CALENDAR EVENT
              <ArrowDown size={15} />
            </a>
          </div>
        </section>
        <section id="details" className="section dress-section">
          <div className="dress-heading">
            <p className="eyebrow">A LITTLE GUIDANCE, A LOT OF YOU</p>
            <h2>
              Dress beautifully
              <br />
              <em>with us.</em>
            </h2>
            <p className="dress-type">{wedding.attire.type}</p>
            <p>{wedding.attire.note}</p>
          </div>
          <div className="dress-details">
            <p className="eyebrow">OUR CELEBRATION, IN COLOR</p>
            <div className="swatches">
              {wedding.palette.map((color) => (
                <div key={color.name}>
                  <span style={{ background: color.color }} />
                  <p>{color.name}</p>
                </div>
              ))}
            </div>
            <div className="attire-copy">
              <div>
                <h3>For the ladies</h3>
                <p>{wedding.attire.ladies}</p>
              </div>
              <div>
                <h3>For the gentlemen</h3>
                <p>{wedding.attire.gentlemen}</p>
              </div>
            </div>
          </div>
        </section>
        <section className="section entourage-section">
          <div className="section-heading">
            <p className="eyebrow">OUR NEAREST & DEAREST</p>
            <h2>
              The people who make
              <br />
              <em>our day special.</em>
            </h2>
          </div>
          <div className="entourage-grid">
            {wedding.entourage.map((group) => (
              <div key={group.role}>
                <h3 className="eyebrow">{group.role}</h3>
                {group.names.map((name) => (
                  <p key={name}>{name}</p>
                ))}
              </div>
            ))}
          </div>
          <Ornament />
        </section>
        <section id="gallery" className="section gallery-section">
          <div className="gallery-heading">
            <div>
              <p className="eyebrow">LITTLE MOMENTS, ENDLESS LOVE</p>
              <h2>
                Moments before <em>forever.</em>
              </h2>
            </div>
            <p>
              A glimpse into our favorite place.
              <br />
              Right beside each other.
            </p>
          </div>
          <Gallery />
          <p className="gallery-hashtag">
            Share the love <span>#{wedding.hashtag}</span>
          </p>
        </section>
        <section id="rsvp" className="section rsvp-section">
          <Botanical className="rsvp-botanical" />
          <div className="rsvp-intro">
            <p className="eyebrow">A SEAT SAVED JUST FOR YOU</p>
            <h2>
              Kindly <em>reply.</em>
            </h2>
            <Ornament />
            <p>
              Your presence would make our celebration even more meaningful.
              Please let us know if you can join us.
            </p>
            <p className="rsvp-deadline">
              Please respond by <strong>{deadlineLabel}</strong>
            </p>
            <span className="signature">We hope to see you there.</span>
          </div>
          <RSVPForm invitation={invitation} token={token} />
        </section>
        {wedding.gifts.enabled && (
          <section className="section gifts">
            <Heart size={25} />
            <h2>
              Your presence is
              <br />
              <em>our greatest gift.</em>
            </h2>
            <p>{wedding.gifts.note}</p>
            {wedding.gifts.cashInfo && <p>{wedding.gifts.cashInfo}</p>}
            {wedding.gifts.qrImage && (
              <Image
                src={wedding.gifts.qrImage}
                width={180}
                height={180}
                alt="Optional gift payment QR code"
              />
            )}
          </section>
        )}
        <section className="section faq-section">
          <div>
            <p className="eyebrow">THE LITTLE THINGS</p>
            <h2>
              A few things
              <br />
              <em>to know.</em>
            </h2>
            <p>Still have a question? We’re here for you.</p>
            <a className="text-link" href={`mailto:${wedding.contact.email}`}>
              GET IN TOUCH
              <ArrowUpRight size={15} />
            </a>
          </div>
          <div className="faq-list">
            {wedding.faq.map((faq) => (
              <details key={faq.question}>
                <summary>
                  {faq.question}
                  <Plus size={16} />
                </summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="closing">
          <Botanical className="closing-botanical left" />
          <Botanical className="closing-botanical right" />
          <p className="eyebrow">WE CAN’T WAIT TO CELEBRATE WITH YOU</p>
          <h2>
            {wedding.bride.firstName} <span>&</span> {wedding.groom.firstName}
          </h2>
          <p>Our forever begins with the people we love.</p>
          <Ornament />
          <p className="eyebrow">
            {dateLabel} · {wedding.location}
          </p>
        </section>
      </main>
      <footer>
        <span>{wedding.initials}</span>
        <p>
          MADE WITH LOVE <Heart size={10} />
        </p>
        <a href="#home">BACK TO THE BEGINNING ↑</a>
      </footer>
    </>
  );
}
