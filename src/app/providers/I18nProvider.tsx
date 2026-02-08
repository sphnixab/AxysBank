import React, { createContext, useContext, useMemo, useState } from "react";

type Lang = "en" | "ja";

type Dict = Record<string, Record<Lang, string>>;

const DICT: Dict = {
  "common.search": { en: "Search", ja: "検索" },
  "common.done": { en: "Done", ja: "完了" },
  "common.next": { en: "Next", ja: "次へ" },

  "welcome.language": { en: "Select language", ja: "言語を選択" },
  "welcome.languages": { en: "Languages", ja: "言語" },
  "welcome.titleLine1": { en: "Axys to", ja: "Axys から" },
  "welcome.titleLine2": { en: "Neo Thinkers", ja: "ネオ・シンカーズへ" },
  "welcome.getStarted": { en: "Get started", ja: "はじめる" },
  "welcome.login": { en: "Log in", ja: "ログイン" },

  //Login

    "login.title": { en: "Sign In", ja: "サインイン" },
  "login.subtitle": {
    en: "Enter your email and password to continue.",
    ja: "メールアドレスとパスワードを入力してください。",
  },
  "login.emailOrPhoneLabel": { en: "Email / Phone", ja: "メール / 電話番号" },
  "login.emailPlaceholder": { en: "name@email.com", ja: "name@email.com" },
  "login.passwordLabel": { en: "Password", ja: "パスワード" },
  "login.passwordPlaceholder": { en: "••••••••", ja: "••••••••" },
  "login.continue": { en: "Continue", ja: "続行" },

  "login.newHere": { en: "New here?", ja: "初めてですか？" },
  "login.createAccount": { en: "Create account", ja: "アカウント作成" },

  "login.errEnterEmailOrPhone": {
    en: "Please enter email or phone.",
    ja: "メールまたは電話番号を入力してください。",
  },
  "login.errEnterPassword": {
    en: "Please enter password.",
    ja: "パスワードを入力してください。",
  },
  "login.errPhoneNotSupported": {
    en: "Phone + password is not supported. Use phone OTP instead.",
    ja: "電話番号＋パスワードは未対応です。電話番号OTPをご利用ください。",
  },
  "login.errNoSession": {
    en: "Login failed (no session).",
    ja: "ログインに失敗しました（セッションがありません）。",
  },
  "login.errGeneric": {
    en: "Login failed. Try again.",
    ja: "ログインに失敗しました。もう一度お試しください。",
  },

  //SignUp

  "signup.title": { en: "Create Axys account", ja: "Axysアカウントを作成" },
  "signup.subtitle": {
    en: "The future of your financial freedom. It's no longer about\ndigits and decimals - it's about discovery.",
    ja: "経済的自由の未来へ。数字や小数ではなく、\n発見のための体験です。",
  },
  "signup.emailLabel": { en: "Email", ja: "メール" },
  "signup.termsLine1": {
    en: "By creating an account, I agree to Axys's",
    ja: "アカウントを作成することで、Axysの",
  },
  "signup.terms": { en: "Terms of Service", ja: "利用規約" },
  "signup.privacy": { en: "Privacy Policy", ja: "プライバシーポリシー" },
  "signup.and": { en: "and", ja: "および" },

  "terms.title": { en: "Terms of Service", ja: "利用規約" },
  "terms.agree": { en: "Agree", ja: "同意する" },

  "privacy.title": { en: "Privacy Policy", ja: "プライバシーポリシー" },

  "signup.emailPlaceholder": { en: "name@email.com", ja: "name@email.com" },
  "signup.nextError": {
    en: "Failed to send code. Please try again.",
    ja: "コード送信に失敗しました。もう一度お試しください。",
  },

  // optional: if you want the terms sentence to be fully controlled
  "signup.termsDot": { en: ".", ja: "。" },


  // Dummy text (replace with real later)
  "terms.body": {
    en: "Lorem ipsum dolor sit amet Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Scroll to the bottom to enable Agree.",
    ja: "n（ここに利用規約の本文を入れてください）\n\n（ここに利用規約の本文を入れてください）\n\n最後までスクロールすると「同意する」が有効になります。n最後までスクロールすると「同意する」が有効になります。n最後までスクロールすると「同意する」が有効になります。n最後までスクロールすると「同意する」が有効になります。n最後までスクロールすると「同意する」が有効になります。n最後までスクロールすると「同意する」が有効になります。n最後までスクロールすると「同意する」が有効になります。n最後までスクロールすると「同意する」が有効になります。n最後までスクロールすると「同意する」が有効になります。n最後までスクロールすると「同意する」が有効になります。n最後までスクロールすると「同意する」が有効になります。n最後までスクロールすると「同意する」が有効になります。n最後までスクロールすると「同意する」が有効になります。n最後までスクロールすると「同意する」が有効になります。",
  },
  "privacy.body": {
    en: "Lorem ipsum dolor sit amet...\n\nLorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Scroll to the bottom to enable Agree.",
    ja: "n（ここにプライバシーポリシーの本文を入れてください）...\n\n（ここにプライバシーポリシーの本文を入れてください n（ここにプライバシーポリシーの本文を入れてください） n（ここにプライバシーポリシーの本文を入れてください）n（ここにプライバシーポリシーの本文を入れてください）n（ここにプライバシーポリシーの本文を入れてください）n（ここにプライバシーポリシーの本文を入れてください）n（ここにプライバシーポリシーの本文を入れてください）n（ここにプライバシーポリシーの本文を入れてください）n（ここにプライバシーポリシーの本文を入れてください）n（ここにプライバシーポリシーの本文を入れてください））",
  },


  //PinUnclock:

  "pinUnlock.title": { en: "Enter PIN", ja: "PINを入力" },
  "pinUnlock.placeholder": { en: "••••", ja: "••••" },
  "pinUnlock.continue": { en: "Continue", ja: "続行" },
  "pinUnlock.forgotPin": { en: "Forgot PIN?", ja: "PINを忘れた場合" },

  "pinUnlock.errInvalidPin": { en: "Invalid PIN", ja: "PINが正しくありません" },
  "pinUnlock.errGeneric": {
    en: "Something went wrong. Try again.",
    ja: "問題が発生しました。もう一度お試しください。",
  },


  //Dashboard

    "dashboard.headerTitle": { en: "Physical Card", ja: "物理カード" },
  "dashboard.headerMasked": { en: "••••4889", ja: "••••4889" },

  "dashboard.seeCardDetails": { en: "See card details", ja: "カード詳細を見る" },

  "dashboard.accountName": { en: "Black Pearl", ja: "ブラック・パール" },
  "dashboard.badgeActive": { en: "Active", ja: "有効" },

  "dashboard.balanceLabel": { en: "Balance", ja: "残高" },
  "dashboard.balanceValue": { en: "$200,000 USD", ja: "$200,000 USD" },

  "dashboard.deposit": { en: "Deposit", ja: "入金" },

  "dashboard.transactions": { en: "Transactions", ja: "取引" },
  "dashboard.filter": { en: "Filter", ja: "フィルター" },
  "dashboard.selectDate": { en: "Select date", ja: "日付を選択" },

  // Transaction dummy labels (you can replace later)
  "txn.apple": { en: "Apple", ja: "Apple" },
  "txn.salary": { en: "Salary", ja: "給与" },
  "txn.netflix": { en: "Netflix", ja: "Netflix" },
  "txn.atmCash": { en: "ATM Cash", ja: "ATM出金" },

  "txn.cardPurchase": { en: "Card Purchase", ja: "カード決済" },
  "txn.incomingTransfer": { en: "Incoming Transfer", ja: "入金" },
  "txn.subscription": { en: "Subscription", ja: "サブスクリプション" },
  "txn.withdrawal": { en: "Withdrawal", ja: "引き出し" },

  // Time strings (dummy; later you’ll probably format from real dates)
  "txn.time.today1120": { en: "Today • 11:20", ja: "今日 • 11:20" },
  "txn.time.yesterday0902": { en: "Yesterday • 09:02", ja: "昨日 • 09:02" },
  "txn.time.jan31": { en: "Jan 31 • 21:15", ja: "1月31日 • 21:15" },
  "txn.time.jan30": { en: "Jan 30 • 17:45", ja: "1月30日 • 17:45" },



  "verify.title": { en: "Verify your email", ja: "メールを確認" },
  "verify.subtitleStart": { en: "We’ve sent a 6-digit verification code to", ja: "6桁の確認コードを次へ送信しました：" },
  "verify.subtitleEnd": { en: "The code expires in 60 seconds.", ja: "有効期限は60秒です。" },
  "verify.invalid": { en: "Invalid code. Please check and try again.", ja: "コードが無効です。確認して再度お試しください。" },
  "verify.verifying": { en: "Verifying code...", ja: "確認中..." },
  "verify.success": { en: "Code verified successfully!", ja: "確認が完了しました！" },
  "verify.resend": { en: "Resend code", ja: "コードを再送" },
  "verify.resendIn": { en: "Resend code in", ja: "再送まで" },

  //SignUpSteps:

    // common
  "common.close": { en: "Close", ja: "閉じる" },
  "common.continue": { en: "Continue", ja: "続行" },
  "common.backToSearch": { en: "← Back to search", ja: "← 検索に戻る" },

  // signup steps - headings/labels
  "steps.letsKnowYou": { en: "Let’s get to know you", ja: "あなたについて教えてください" },
  "steps.firstName": { en: "First name", ja: "名" },
  "steps.middleName": { en: "Middle name (optional)", ja: "ミドルネーム（任意）" },
  "steps.lastName": { en: "Last name", ja: "姓" },
  "steps.dob": { en: "Date of birth", ja: "生年月日" },
  "steps.nationality": { en: "Nationality", ja: "国籍" },
  "steps.select": { en: "Select", ja: "選択" },

  // pep
  "steps.pepTitle": { en: "Let’s get to know you", ja: "あなたについて教えてください" },
  "steps.pepQ": { en: "Are you a PEP (Politically Exposed Person)?", ja: "PEP（政治的に影響力のある人物）ですか？" },
  "steps.yes": { en: "Yes", ja: "はい" },
  "steps.no": { en: "No", ja: "いいえ" },
  "steps.pepInfo": {
    en: "PEP refers to individuals in public office or with significant political influence (e.g., government officials, legislators, central bank executives). Regular individuals are not considered PEPs.",
    ja: "PEPとは、公職にある人や重要な政治的影響力を持つ人（例：政府高官、議員、中央銀行幹部）を指します。一般の方は通常PEPに該当しません。",
  },

  // address
  "steps.addressTitle": { en: "What’s your residential address?", ja: "居住住所はどこですか？" },
  "steps.selectCountry": { en: "Select Country", ja: "国を選択" },
  "steps.enterResidential": { en: "Enter your residential address", ja: "住所を入力" },
  "steps.addManual": { en: "Add Address Manually", ja: "手動で住所を追加" },
  "steps.streetOrBuilding": { en: "Street address or building", ja: "番地・建物名" },
  "steps.cityTown": { en: "City/town/village", ja: "市区町村" },
  "steps.zip": { en: "Zip/postal code", ja: "郵便番号" },
  "steps.state": { en: "State/region/province", ja: "都道府県/州" },
  "steps.country": { en: "Country", ja: "国" },

  // password
  "steps.createPassword": { en: "Create password", ja: "パスワードを作成" },
  "steps.passwordSubtitle": {
    en: "Create a strong and secure password to protect your account and ensure your information stays safe.",
    ja: "強力で安全なパスワードを作成し、アカウントを保護してください。",
  },
  "steps.password": { en: "Password", ja: "パスワード" },
  "steps.confirmPassword": { en: "Confirm Password", ja: "パスワード確認" },

  "steps.ruleMin8": { en: "Minimum 8 characters", ja: "8文字以上" },
  "steps.ruleUpper": { en: "At least one uppercase letter", ja: "大文字を1つ以上" },
  "steps.ruleLower": { en: "At least one lowercase letter", ja: "小文字を1つ以上" },
  "steps.ruleNumber": { en: "At least one number", ja: "数字を1つ以上" },
  "steps.ruleSpecial": { en: "At least one special character", ja: "記号を1つ以上" },
  "steps.ruleMatch": { en: "Password Match", ja: "パスワード一致" },

  // pin
  "steps.setupPin": { en: "Setup PIN code", ja: "PINコードを設定" },
  "steps.setupPinSubtitle": { en: "Setup PIN code to quickly and securely log in", ja: "素早く安全にログインするためにPINを設定します" },
  "steps.confirmPin": { en: "Confirm PIN code", ja: "PINコードを確認" },
  "steps.confirmPinSubtitle": { en: "Re-enter the PIN code you just set", ja: "設定したPINをもう一度入力してください" },
  "steps.pinMismatch": { en: "PIN does not match. Please try again.", ja: "PINが一致しません。もう一度お試しください。" },
  "steps.pinSuccessTitle": { en: "PIN set up successfully", ja: "PINの設定が完了しました" },
  "steps.pinSuccessSubtitle": { en: "You can now use your PIN to log in", ja: "PINでログインできます" },

  // dob modal
  "steps.dobHint": { en: "Enter date like: Jul 13, 1996", ja: "例：1996年7月13日 のように入力" },
  "steps.dobPlaceholder": { en: "Jul 13, 1996", ja: "1996年7月13日" },

  // buttons
  "steps.done": { en: "Done", ja: "完了" },


  //SetUp Biometrics:
    "biometrics.title": { en: "Setup Biometrics", ja: "生体認証の設定" },
  "biometrics.subtitle": {
    en: "Use biometrics to quickly and securely log in",
    ja: "生体認証で安全かつ素早くログインできます",
  },

  "biometrics.setupBtn": { en: "Setup Biometrics", ja: "生体認証を設定" },
  "biometrics.skipBtn": { en: "Skip for Now", ja: "今はスキップ" },

  "biometrics.tabFingerprint": { en: "Fingerprint", ja: "指紋" },
  "biometrics.tabFace": { en: "Face", ja: "顔" },

  "biometrics.modalTitle": { en: "Biometrics Setup", ja: "生体認証の設定" },
  "biometrics.modalSubFace": { en: "Scan your face", ja: "顔をスキャンしてください" },
  "biometrics.modalSubFingerprint": {
    en: "Scan your fingerprint",
    ja: "指紋をスキャンしてください",
  },

  "common.cancel": { en: "Cancel", ja: "キャンセル" },

  // Alerts
  "biometrics.alertNotAvailableTitle": {
    en: "Biometrics not available",
    ja: "生体認証は利用できません",
  },
  "biometrics.alertNotAvailableMsg": {
    en: "Your device does not support Face ID / Fingerprint or no biometrics are enrolled.",
    ja: "この端末は顔認証/指紋認証に対応していないか、登録がありません。",
  },
  "biometrics.alertErrorTitle": { en: "Error", ja: "エラー" },
  "biometrics.alertCheckFailed": {
    en: "Failed to check biometrics",
    ja: "生体認証の確認に失敗しました",
  },

  "biometrics.alertSessionMissingTitle": {
    en: "Session missing",
    ja: "セッションがありません",
  },
  "biometrics.alertSessionMissingMsg": {
    en: "Please complete email verification first.",
    ja: "先にメール認証を完了してください。",
  },

  "biometrics.alertSetupFailedTitle": {
    en: "Biometrics setup failed",
    ja: "生体認証の設定に失敗しました",
  },
  "biometrics.alertSetupFailedMsg": {
    en: "Please try again",
    ja: "もう一度お試しください",
  },

};

export const COUNTRIES_I18N = {
  en: [
    "United States of America",
    "United Kingdom",
    "Australia",
    "Germany",
    "France",
    "Spain",
    "Hungary",
    "Italy",
    "Romania",
    "Switzerland",
    "Austria",
  ],

  ja: [
    "アメリカ合衆国",
    "イギリス",
    "オーストラリア",
    "ドイツ",
    "フランス",
    "スペイン",
    "ハンガリー",
    "イタリア",
    "ルーマニア",
    "スイス",
    "オーストリア",
  ],
};

export const ADDRESS_SUGGESTIONS_I18N = {
  en: [
    "12 Main Street, Greenwood City 45710",
    "12 Main Street, Hillview District 88420",
    "12 Main Street, Lakeside Town 66215",
    "12 Main Street, Brookfield Heights 73009",
    "12 Main Street, Sunnydale Park 51930",
    "12 Main Street, Riverbend Village 40218",
  ],

  ja: [
    "メインストリート12番地、グリーンウッド市 45710",
    "メインストリート12番地、ヒルビュー地区 88420",
    "メインストリート12番地、レイクサイド町 66215",
    "メインストリート12番地、ブルックフィールドハイツ 73009",
    "メインストリート12番地、サニーデールパーク 51930",
    "メインストリート12番地、リバーベンド村 40218",
  ],
};


type I18nCtx = {
  language: Lang;
  setLanguage: (l: Lang) => void;
  t: (key: keyof typeof DICT | string) => string;
};

const Ctx = createContext<I18nCtx | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Lang>("en");

  const value = useMemo<I18nCtx>(() => {
    return {
      language,
      setLanguage,
      t: (key) => {
        const row = DICT[key];
        if (!row) return String(key); // fallback
        return row[language];
      },
    };
  }, [language]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useI18n must be used inside <I18nProvider>");
  return ctx;
}

export default I18nProvider;
