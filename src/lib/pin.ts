import * as Keychain from "react-native-keychain";
import { randomBytes } from "react-native-get-random-values";
import { sha256 } from "@noble/hashes/sha2";
import { bytesToHex } from "@noble/hashes/utils.js";

const PIN_KEY = "axys_pin_v1";

type StoredPin = {
  salt: string;
  hash: string;
};

const sha256Hex = (text: string) => {
  const bytes = new TextEncoder().encode(text);
  return bytesToHex(sha256(bytes));
};

const saltFromRandom = () => {
  // 16 bytes random salt => hex
  const bytes = randomBytes(16);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
};

export async function hasPin(): Promise<boolean> {
  const creds = await Keychain.getGenericPassword({ service: PIN_KEY });
  return !!creds;
}

export async function setPin(pin: string) {
  const salt = saltFromRandom();
  const hash = sha256Hex(`${pin}:${salt}`);
  const payload: StoredPin = { salt, hash };

  await Keychain.setGenericPassword("pin", JSON.stringify(payload), {
    service: PIN_KEY,
    accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
}

export async function verifyPin(pin: string): Promise<boolean> {
  const creds = await Keychain.getGenericPassword({ service: PIN_KEY });
  if (!creds) return false;

  const stored: StoredPin = JSON.parse(creds.password);
  const candidate = sha256Hex(`${pin}:${stored.salt}`);
  return candidate === stored.hash;
}

export async function clearPin() {
  await Keychain.resetGenericPassword({ service: PIN_KEY });
}
