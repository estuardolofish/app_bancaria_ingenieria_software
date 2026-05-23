import { randomBytes, scryptSync, timingSafeEqual } from "crypto";

const KEY_LENGTH = 64;

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, KEY_LENGTH).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, storedHash: string) {
  const [salt, currentHash] = storedHash.split(":");

  if (!salt || !currentHash) {
    return false;
  }

  const incomingHash = scryptSync(password, salt, KEY_LENGTH);
  const currentHashBuffer = Buffer.from(currentHash, "hex");

  if (currentHashBuffer.length !== incomingHash.length) {
    return false;
  }

  return timingSafeEqual(currentHashBuffer, incomingHash);
}
