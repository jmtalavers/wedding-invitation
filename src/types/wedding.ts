export type RSVPResponse = {
  attending: boolean;
  attendee_count: number;
  dietary_restrictions: string;
  message: string;
  updated_at?: string;
};
export type GuestInvitation = {
  guest_name: string;
  max_guests: number;
  response: RSVPResponse | null;
};
export type AdminInvitation = {
  id: string;
  guest_name: string;
  max_guests: number;
  is_active: boolean;
  expires_at: string | null;
  created_at: string;
  rsvp_responses: RSVPResponse | null;
};
