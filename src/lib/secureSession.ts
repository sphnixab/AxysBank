import * as Keychain from "react-native-keychain";

const SESSION_KEY = "axys_session_v1";

export async function saveSession(session: any) {
  await Keychain.setGenericPassword(
    SESSION_KEY,
    JSON.stringify(session),
    {
      accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    }
  );
}

export async function loadSession(): Promise<any | null> {
  const res = await Keychain.getGenericPassword();
  if (!res) return null;
  if (res.username !== SESSION_KEY) return null;

  try {
    return JSON.parse(res.password);
  } catch {
    return null;
  }
}

export async function clearSession() {
  await Keychain.resetGenericPassword();
}
