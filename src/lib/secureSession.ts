// secureSession.ts
import EncryptedStorage from 'react-native-encrypted-storage';

const SESSION_KEY = "axys_refresh_token";

export async function saveSession(refreshToken: string) {
  try {
    await EncryptedStorage.setItem(SESSION_KEY, refreshToken);
  } catch (e) {
    console.log("[secureSession] save failed:", e);
  }
}

export async function loadSession(): Promise<string | null> {
  try {
    const token = await EncryptedStorage.getItem(SESSION_KEY);
    return token;
  } catch (e: any) {
    console.log("[secureSession] load failed:", e);
    return null;
  }
}

export async function clearSession() {
  try {
    await EncryptedStorage.removeItem(SESSION_KEY);
    console.log("[secureSession] cleared ✅");
  } catch (e) {
    console.log("[secureSession] clear failed:", e);
  }
}