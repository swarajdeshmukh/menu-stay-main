export const EMAIL_DOMAIN = "hotel.local";
export const HOTEL_NAME = "AmanTran Hotel";
export const HOTEL_TAGLINE = "A taste of timeless hospitality";

export const usernameToEmail = (u: string) => `${u.trim().toLowerCase()}@${EMAIL_DOMAIN}`;
export const emailToUsername = (e: string | null | undefined) =>
  e ? e.split("@")[0] : "";
