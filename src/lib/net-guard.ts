// Mencegah server dipakai mengakses jaringan internal (SSRF) lewat URL atau host SMTP isian pengguna.
import { lookup as dnsLookup } from "node:dns";
import { BlockList, isIP, type LookupFunction } from "node:net";
import { UserError } from "./errors.ts";

const blocked = new BlockList();
for (const [net, prefix] of [
  ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16],
  ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.0.2.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15],
  ["198.51.100.0", 24], ["203.0.113.0", 24], ["224.0.0.0", 4], ["240.0.0.0", 4],
] as const) {
  blocked.addSubnet(net, prefix, "ipv4");
}
// IPv6: hanya alamat unicast global (2000::/3) yang diizinkan, kecuali rentang terowongan dan dokumentasi.
const globalV6 = new BlockList();
globalV6.addSubnet("2000::", 3, "ipv6");
const blockedV6 = new BlockList();
blockedV6.addSubnet("2001::", 32, "ipv6");
blockedV6.addSubnet("2001:db8::", 32, "ipv6");
blockedV6.addSubnet("2002::", 16, "ipv6");

export function isPublicAddress(address: string): boolean {
  const family = isIP(address);
  if (family === 4) return !blocked.check(address, "ipv4");
  if (family === 6) return globalV6.check(address, "ipv6") && !blockedV6.check(address, "ipv6");
  return false;
}

// Hanya untuk pengujian otomatis yang memakai server tiruan di localhost.
export const privateHostsAllowed = () => process.env.ALLOW_PRIVATE_HOSTS === "1";

/** lookup DNS yang menolak alamat internal. Dipakai langsung oleh koneksi agar tidak bisa diakali DNS rebinding. */
export const publicLookup: LookupFunction = (hostname, options, callback) => {
  dnsLookup(hostname, { ...options, all: true }, (err, addresses) => {
    if (err) return callback(err, "", 4);
    if (!privateHostsAllowed() && addresses.some((a) => !isPublicAddress(a.address))) {
      return callback(new UserError("Alamat tersebut tidak diizinkan"), "", 4);
    }
    if (options.all) return callback(null, addresses);
    callback(null, addresses[0].address, addresses[0].family);
  });
};

export function resolvePublicHost(hostname: string): Promise<string> {
  const host = hostname.replace(/^\[|\]$/g, "");
  if (isIP(host)) {
    if (!privateHostsAllowed() && !isPublicAddress(host)) {
      return Promise.reject(new UserError("Alamat tersebut tidak diizinkan"));
    }
    return Promise.resolve(host);
  }
  return new Promise((resolve, reject) => {
    publicLookup(host, {}, (err, address) => (err ? reject(err) : resolve(address as string)));
  });
}
