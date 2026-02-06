# AxysBank
Secure mobile banking app built with React Native, Supabase Auth, PIN unlock, and biometric authentication (Face ID &amp; Fingerprint).

Overview
AxysBank is a secure banking mobile application built using React Native. It focuses on
modern authentication flows, biometric security, and multi-language support.

Core Features:
1 Email OTP Authentication (Supabase)
2 Secure Session Storage
3 PIN Lock Security
4 Biometric Authentication (Fingerprint / Face ID)
5 Multi Language Support (English + Japanese)
6 Dynamic Theming
7 Modern Banking UI Flow

Tech Stack:
1 React Native (Latest Architecture)
2 TypeScript
3 Supabase Authentication
4 React Navigation
5 Secure Storage (Keychain / Keystore)

Security Design:
1 Passwords handled via Supabase Auth
2 Sessions stored securely
3 PIN stored as secure hash
4 Biometric authentication using device hardware security

Authentication Flow:

New User Flow:
1 Enter Email
2 Verify OTP
3 Complete Signup Steps
4 Set PIN
5 Setup Biometrics (Optional)
6 Redirect to Dashboard

Returning User Flow:
1 If Biometrics Enabled: Biometric Unlock → Dashboard
2 If PIN Only: Enter PIN → Dashboard

Development Setup:

Requirements:
1 Node.js 18+
2 Android Studio
3 Xcode (Mac only)
4 CocoaPods

Install:
npm install

Run Android:
npx react-native run-android

Run iOS:
cd ios
pod install
cd ..
npx react-native run-ios

Environment Variables (.env):
SUPABASE_URL=your_project_url
SUPABASE_ANON_KEY=your_anon_key

Author:
Basit Nazir Najar
