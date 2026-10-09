import { wedding } from "@/src/config/wedding";
import { calendarStamp } from "@/src/lib/dates";
function escapeICS(value: string) {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}
export function GET() {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Wedding Invitation//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${calendarStamp(wedding.date)}-wedding@invitation.local`,
    `DTSTAMP:${calendarStamp(wedding.date)}`,
    `DTSTART:${calendarStamp(wedding.date)}`,
    `DTEND:${calendarStamp(wedding.endDate)}`,
    `SUMMARY:${escapeICS(`${wedding.bride.firstName} & ${wedding.groom.firstName}'s Wedding`)}`,
    `LOCATION:${escapeICS(`${wedding.ceremony.name}, ${wedding.ceremony.address}`)}`,
    `DESCRIPTION:${escapeICS(`Ceremony: ${wedding.ceremony.time}. Reception: ${wedding.reception.time} at ${wedding.reception.name}, ${wedding.reception.address}. All times Asia/Manila.`)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  const folded = lines.map((line) => {
    let result = "",
      width = 0;
    for (const char of line) {
      const size = Buffer.byteLength(char);
      if (width + size > 73) {
        result += "\r\n ";
        width = 1;
      }
      result += char;
      width += size;
    }
    return result;
  });
  return new Response(folded.join("\r\n") + "\r\n", {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": "attachment; filename=wedding.ics",
    },
  });
}
