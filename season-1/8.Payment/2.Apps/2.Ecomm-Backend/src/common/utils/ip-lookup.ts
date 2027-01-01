export function normalizeIp(ip: string): string {
  if (!ip) return "";
  return ip.startsWith("::ffff:") ? ip.slice(7) : ip;
}

export type IpLocation = {
  hostname: string;
  region: string;
  city: string;
  country: string;
};

/**
 * Local and private ranges resolve to a local placeholder.
 * Public IPs need a real provider later, this keeps the demo offline.
 */
export function lookupIp(ip: string): IpLocation {
  const clean = normalizeIp(ip);
  const isLocal =
    clean === "127.0.0.1" ||
    clean === "::1" ||
    clean.startsWith("10.") ||
    clean.startsWith("192.168.") ||
    clean.startsWith("172.16.");
  if (isLocal) {
    return { hostname: "localhost", region: "Local", city: "Local", country: "IN" };
  }
  return { hostname: "unknown", region: "Unknown", city: "Unknown", country: "Unknown" };
}
