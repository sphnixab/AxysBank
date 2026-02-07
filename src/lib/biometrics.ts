// src/lib/biometrics.ts
import ReactNativeBiometrics, { BiometryTypes } from "react-native-biometrics";
import * as Keychain from "react-native-keychain";

const rnBiometrics = new ReactNativeBiometrics();

const BIOMETRIC_TOKEN_KEY = "axys_biometric_token_v1";
const BIOMETRIC_FLAG_KEY = "axys_biometrics_enabled_flag_v1"; // ✅ NEW


export type BiometricKind = "face" | "fingerprint" | "none";

export async function getBiometricKind(): Promise<BiometricKind> {
  const { available, biometryType } = await rnBiometrics.isSensorAvailable();

  if (!available) return "none";

  // iOS typically returns FaceID/TouchID
  if (biometryType === BiometryTypes.FaceID) return "face";
  if (biometryType === BiometryTypes.TouchID) return "fingerprint";

  // Android often returns Biometrics (generic). Treat as fingerprint-like for UI.
  if (biometryType === BiometryTypes.Biometrics) return "fingerprint";

  return "none";
}

export async function enableBiometricsAndStoreToken(token: string) {
  // First prompt: verify user biometrics
  const { success } = await rnBiometrics.simplePrompt({
    promptMessage: "Confirm biometrics to enable login",
    cancelButtonText: "Cancel",
  });

  if (!success) throw new Error("Biometric prompt cancelled");

  // Store token protected by biometrics
  await Keychain.setGenericPassword(BIOMETRIC_TOKEN_KEY, token, {
    service: BIOMETRIC_TOKEN_KEY,
    accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    accessControl: Keychain.ACCESS_CONTROL.BIOMETRY_CURRENT_SET,
    securityLevel: Keychain.SECURITY_LEVEL.SECURE_HARDWARE, // best effort
  });

  return true;
}

export async function getTokenWithBiometrics(): Promise<string | null> {
  const creds = await Keychain.getGenericPassword({
    service: BIOMETRIC_TOKEN_KEY,
    authenticationPrompt: {
      title: "Biometric Login",
      subtitle: "Confirm your identity to continue",
      description: "Use biometrics to unlock",
      cancel: "Cancel",
    },
  });

  if (!creds) return null;
  return creds.password; // we stored token in password field
}

export async function disableBiometrics() {
  await Keychain.resetGenericPassword({ service: BIOMETRIC_TOKEN_KEY });
}

export async function setBiometricsEnabledFlag(enabled: boolean) {
  if (!enabled) {
    await Keychain.resetGenericPassword({ service: BIOMETRIC_FLAG_KEY });
    return;
  }

  // store a tiny flag as generic password
  await Keychain.setGenericPassword("enabled", "1", {
    service: BIOMETRIC_FLAG_KEY,
    accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
}

export async function getBiometricsEnabledFlag(): Promise<boolean> {
  const creds = await Keychain.getGenericPassword({ service: BIOMETRIC_FLAG_KEY });
  return !!creds && creds.password === "1";
}

/**
 * Prompts biometrics and returns true if we can successfully unlock the biometric-protected token.
 * NOTE: This does NOT log the user in by itself. It just verifies biometric unlock works.
 */
export async function tryBiometricUnlock(): Promise<boolean> {
  try {
    // Optional: ensure sensor exists
    const { available } = await rnBiometrics.isSensorAvailable();
    if (!available) return false;

    const token = await getTokenWithBiometrics();
    return !!token;
  } catch {
    return false;
  }
}