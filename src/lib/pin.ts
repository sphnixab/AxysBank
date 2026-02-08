import * as Keychain from "react-native-keychain";

const PIN_KEY = "axys_pin_v1";

export async function hasPin(): Promise<boolean> {
  const creds = await Keychain.getGenericPassword({ service: PIN_KEY });
  return !!creds;
}

export async function setPin(pin: string): Promise<void> {
  await Keychain.setGenericPassword("pin", pin, {
    service: PIN_KEY,
    accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    securityLevel: Keychain.SECURITY_LEVEL.SECURE_HARDWARE,
  });
}

export async function verifyPin(pin: string): Promise<boolean> {
  const creds = await Keychain.getGenericPassword({ service: PIN_KEY });
  if (!creds) return false;
  return creds.password === pin;
}

export async function clearPin(): Promise<void> {
  await Keychain.resetGenericPassword({ service: PIN_KEY });
}
