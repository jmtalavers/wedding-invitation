"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { AdminInvitation } from "@/src/types/wedding";
export function AdminDashboard({
  invitations,
}: {
  invitations: AdminInvitation[];
}) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [link, setLink] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const status = (row: AdminInvitation) =>
    row.rsvp_responses
      ? row.rsvp_responses.attending
        ? "accepted"
        : "declined"
      : "pending";
  const shown = invitations.filter(
    (row) =>
      row.guest_name.toLowerCase().includes(search.toLowerCase()) &&
      (filter === "all" || status(row) === filter),
  );
  async function mutate(data: unknown, method = "PATCH") {
    setBusy(true);
    setMessage("");
    setLink("");
    try {
      const response = await fetch("/api/admin/invitations", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message);
      if (body.link) setLink(body.link);
      setMessage("Invitation saved.");
      router.refresh();
      return true;
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Please try again.");
      return false;
    } finally {
      setBusy(false);
    }
  }
  async function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (
      await mutate(
        {
          guest_name: data.get("guest_name"),
          max_guests: Number(data.get("max_guests")),
        },
        "POST",
      )
    )
      form.reset();
  }
  async function logout() {
    setBusy(true);
    try {
      const response = await fetch("/api/admin/auth", { method: "DELETE" });
      if (!response.ok) throw new Error();
      router.replace("/admin/login");
      router.refresh();
    } catch {
      setMessage("Could not sign out. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="admin-shell">
      <div className="admin-header">
        <div>
          <Link href="/" className="eyebrow">
            BACK TO THE WEDDING
          </Link>
          <h1>Our guest book.</h1>
        </div>
        <div>
          <a className="button outline" href="/api/admin/export">
            EXPORT CSV
          </a>
          <button className="text-link" onClick={logout} disabled={busy}>
            SIGN OUT
          </button>
        </div>
      </div>
      <div className="admin-stats">
        {[
          ["Invitations", invitations.length],
          [
            "Confirmed attendees",
            invitations.reduce(
              (sum, row) =>
                sum +
                (row.rsvp_responses?.attending
                  ? row.rsvp_responses.attendee_count
                  : 0),
              0,
            ),
          ],
          [
            "Declined",
            invitations.filter((row) => status(row) === "declined").length,
          ],
          [
            "Awaiting replies",
            invitations.filter((row) => status(row) === "pending").length,
          ],
        ].map(([label, value]) => (
          <div key={label}>
            <strong>{value}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>
      <h2 style={{ fontSize: 30 }}>Invite someone special.</h2>
      <form className="admin-form" onSubmit={create}>
        <label>
          Guest or family name
          <input
            name="guest_name"
            required
            maxLength={150}
            placeholder="Maria & Family"
          />
        </label>
        <label>
          Seats reserved
          <input
            name="max_guests"
            type="number"
            defaultValue={1}
            min={1}
            max={30}
            required
          />
        </label>
        <button className="button primary" disabled={busy}>
          CREATE INVITATION
        </button>
      </form>
      {message && <p role="status">{message}</p>}
      {link && (
        <div className="admin-link-result">
          <p>
            Copy and securely share this link. It is shown only now; a
            replacement link invalidates the old one.
          </p>
          <label>
            Personal invitation link
            <input readOnly value={link} onFocus={(e) => e.target.select()} />
          </label>
          <button
            className="text-link"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(link);
                setMessage("Invitation link copied.");
              } catch {
                setMessage("Select and copy the link above.");
              }
            }}
          >
            COPY LINK
          </button>
        </div>
      )}
      <div className="admin-toolbar">
        <input
          aria-label="Search guests"
          placeholder="Search your guests…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          aria-label="Filter responses"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">All responses</option>
          <option value="accepted">Accepted</option>
          <option value="declined">Declined</option>
          <option value="pending">Awaiting reply</option>
        </select>
      </div>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>GUEST</th>
              <th>RESPONSE</th>
              <th>SEATS</th>
              <th>NOTES</th>
              <th>MANAGE</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((row) => (
              <tr key={row.id}>
                <td>
                  {row.guest_name}
                  {!row.is_active && <small>Invitation disabled</small>}
                </td>
                <td>
                  <span className={`status-pill status-${status(row)}`}>
                    {status(row)}
                  </span>
                </td>
                <td>
                  {row.rsvp_responses?.attendee_count || 0} / {row.max_guests}
                </td>
                <td>
                  <small>{row.rsvp_responses?.dietary_restrictions}</small>
                  <small>{row.rsvp_responses?.message}</small>
                </td>
                <td>
                  <button
                    disabled={busy}
                    onClick={() =>
                      mutate({
                        action: "update",
                        id: row.id,
                        max_guests: row.max_guests,
                        is_active: !row.is_active,
                      })
                    }
                  >
                    {row.is_active ? "Disable" : "Enable"}
                  </button>
                  <button
                    disabled={busy}
                    onClick={() => {
                      const count = window.prompt(
                        "Number of reserved seats (1–30)",
                        String(row.max_guests),
                      );
                      if (count !== null)
                        mutate({
                          action: "update",
                          id: row.id,
                          max_guests: Number(count),
                          is_active: row.is_active,
                        });
                    }}
                  >
                    Edit seats
                  </button>
                  <button
                    disabled={busy}
                    onClick={() => {
                      if (
                        window.confirm(
                          "Replace this invitation link? The previous link will stop working.",
                        )
                      )
                        mutate({ action: "rotate", id: row.id });
                    }}
                  >
                    Replace link
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {shown.length === 0 && (
          <p className="admin-empty">
            {invitations.length
              ? "No guests match your search."
              : "Your guest list is ready for its first invitation."}
          </p>
        )}
      </div>
    </main>
  );
}
