import * as Keychain from "react-native-keychain";
import * as Crypto from "expo-crypto";

const PIN_KEY = "axys_pin_v1";

type StoredPin = {
  salt: string;
  hash: string;
};

const saltFromRandom = async () => {
  // 16 bytes random salt
  const bytes = Crypto.getRandomBytes(16);
  // convert to hex
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
};

const sha256 = async (text: string) => {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, text);
};

export async function hasPin() {
  const creds = await Keychain.getGenericPassword({ service: PIN_KEY });
  return !!creds;
}


export async function setPin(pin: string) {
  const salt = await saltFromRandom();
  const hash = await sha256(`${pin}:${salt}`);

  const payload: StoredPin = { salt, hash };

  await Keychain.setGenericPassword("pin", JSON.stringify(payload), {
    service: PIN_KEY,
    accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
}

export async function verifyPin(pin: string) {
  const creds = await Keychain.getGenericPassword({ service: PIN_KEY });
  if (!creds) return false;

  const stored: StoredPin = JSON.parse(creds.password);
  const candidate = await sha256(`${pin}:${stored.salt}`);
  return candidate === stored.hash;
}

export async function clearPin() {
  await Keychain.resetGenericPassword({ service: PIN_KEY });
}
