export const SESSION_COOKIE_NAME = "bank_session";

export function getCookieValue(cookieHeader: string | undefined, cookieName: string) {
  if (!cookieHeader) {
    return null;
  }

  const cookies = cookieHeader.split(";").map((entry) => entry.trim());
  const match = cookies.find((cookie) => cookie.startsWith(`${cookieName}=`));
  if (!match) {
    return null;
  }

  return decodeURIComponent(match.substring(cookieName.length + 1));
}
