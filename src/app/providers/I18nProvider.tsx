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

  // Dummy text (replace with real later)
  "terms.body": {
    en: "Lorem ipsum dolor sit amet Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Scroll to the bottom to enable Agree.",
    ja: "Lorem ipsum dolor sit amet...\n\n（ここに利用規約の本文を入れてください）\n\n最後までスクロールすると「同意する」が有効になります。",
  },
  "privacy.body": {
    en: "Lorem ipsum dolor sit amet...\n\nLorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Scroll to the bottom to enable Agree.",
    ja: "Lorem ipsum dolor sit amet...\n\n（ここにプライバシーポリシーの本文を入れてください）",
  },

  "verify.title": { en: "Verify your email", ja: "メールを確認" },
  "verify.subtitleStart": { en: "We’ve sent a 6-digit verification code to", ja: "6桁の確認コードを次へ送信しました：" },
  "verify.subtitleEnd": { en: "The code expires in 60 seconds.", ja: "有効期限は60秒です。" },
  "verify.invalid": { en: "Invalid code. Please check and try again.", ja: "コードが無効です。確認して再度お試しください。" },
  "verify.verifying": { en: "Verifying code...", ja: "確認中..." },
  "verify.success": { en: "Code verified successfully!", ja: "確認が完了しました！" },
  "verify.resend": { en: "Resend code", ja: "コードを再送" },
  "verify.resendIn": { en: "Resend code in", ja: "再送まで" },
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
