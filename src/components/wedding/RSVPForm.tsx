"use client";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowUpRight, Check, Heart, Mail } from "lucide-react";
import { rsvpSchema, type RSVPInput } from "@/src/lib/validation/rsvp";
import { wedding } from "@/src/config/wedding";
import type { GuestInvitation } from "@/src/types/wedding";
export function RSVPForm({
  invitation,
  token,
}: {
  invitation?: GuestInvitation;
  token?: string;
}) {
  const [result, setResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RSVPInput>({
    resolver: zodResolver(rsvpSchema),
    defaultValues: {
      attending: invitation?.response
        ? invitation.response.attending
          ? "yes"
          : "no"
        : "yes",
      attendee_count: invitation?.response?.attendee_count || 1,
      dietary_restrictions: invitation?.response?.dietary_restrictions || "",
      message: invitation?.response?.message || "",
    },
  });
  const attendance = useWatch({ control, name: "attending" });
  async function submit(data: RSVPInput) {
    setResult(null);
    try {
      const response = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, token }),
      });
      const body = await response.json();
      setResult({
        success: response.ok,
        message:
          body.message || "We couldn’t save your reply. Please try again.",
      });
    } catch {
      setResult({
        success: false,
        message:
          "We couldn’t connect. Please check your connection and try again.",
      });
    }
  }
  if (!invitation || !token)
    return (
      <div className="rsvp-access">
        <div className="rsvp-mail">
          <Mail size={28} strokeWidth={1} />
        </div>
        <h3>
          A personal invitation,
          <br />
          just for you.
        </h3>
        <p>
          To send your reply, please open the personal invitation link shared
          with you by the couple.
        </p>
        <p>Can’t find your invitation? We’d love to help.</p>
        <a
          className="button primary"
          href={`mailto:${wedding.contact.email}?subject=My%20wedding%20invitation`}
        >
          CONTACT OUR COORDINATOR
          <ArrowUpRight size={15} />
        </a>
        <span className="rsvp-small">
          Your response is saved privately and securely.
        </span>
      </div>
    );
  return (
    <form className="rsvp-form" onSubmit={handleSubmit(submit)} noValidate>
      <label>
        Your invitation
        <input value={invitation.guest_name} readOnly />
      </label>
      <fieldset>
        <legend>Will you join us?</legend>
        <div className="attendance-options">
          <label>
            <input type="radio" value="yes" {...register("attending")} />
            <Heart size={16} /> Joyfully accept
          </label>
          <label>
            <input type="radio" value="no" {...register("attending")} />{" "}
            Regretfully decline
          </label>
        </div>
        {errors.attending && (
          <p className="field-error">{errors.attending.message}</p>
        )}
      </fieldset>
      {attendance === "yes" && (
        <>
          <label>
            Number of guests{" "}
            <span>Including yourself · up to {invitation.max_guests}</span>
            <select {...register("attendee_count", { valueAsNumber: true })}>
              {Array.from({ length: invitation.max_guests }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  {i + 1} {i === 0 ? "guest" : "guests"}
                </option>
              ))}
            </select>
          </label>
          {errors.attendee_count && (
            <p className="field-error">{errors.attendee_count.message}</p>
          )}
          <label>
            Dietary requirements <span>Optional</span>
            <input
              placeholder="Anything we should know?"
              maxLength={1000}
              {...register("dietary_restrictions")}
            />
          </label>
          {errors.dietary_restrictions && (
            <p className="field-error">{errors.dietary_restrictions.message}</p>
          )}
        </>
      )}
      <label>
        A note to the couple <span>Optional</span>
        <textarea
          rows={3}
          maxLength={2000}
          placeholder="A little love, a wish, a happy thought…"
          {...register("message")}
        />
      </label>
      {errors.message && (
        <p className="field-error">{errors.message.message}</p>
      )}
      <button className="button primary" disabled={isSubmitting}>
        {isSubmitting
          ? "SENDING YOUR REPLY…"
          : invitation.response || result?.success
            ? "UPDATE YOUR RESPONSE"
            : "SEND WITH LOVE"}
        {result?.success ? <Check size={16} /> : <ArrowUpRight size={16} />}
      </button>
      {result && (
        <p
          role="status"
          className={result.success ? "form-success" : "field-error"}
        >
          {result.message}
        </p>
      )}
      <p className="rsvp-small">
        You can revisit this invitation to update your reply before the
        deadline.
      </p>
    </form>
  );
}
