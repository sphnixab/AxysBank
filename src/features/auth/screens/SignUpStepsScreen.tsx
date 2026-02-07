import React, { useMemo, useRef, useState } from "react";
import { useNavigation, useRoute } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../../../app/navigation/RootNavigator";
import { setPin } from "../../../lib/pin";

import {
  ActivityIndicator,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

/**
 * Assets (add these images in your assets folder)
 * - backIcon.png
 * - calendar.png
 * - chevronDown.png
 * - eye.png
 * - pin.png
 */
const BackIcon = require("../../../../assets/images/backIcon.png");
const CalendarIcon = require("../../../../assets/images/CalendarIcon.png");
const ChevronDownIcon = require("../../../../assets/images/ChevronDownIcon.png");
const EyeIcon = require("../../../../assets/images/EyeIcon.png");
const PinImage = require("../../../../assets/images/PinImage.png");
const PinSuccessIcon = require("../../../../assets/images/PinSuccessIcon.png"); 
// (use your success tick image name/path)


// -----------------------------------------------------------------------------
// THEME + I18N (simple local version)
// Replace these hooks with your real ThemeProvider + I18nProvider later.
// -----------------------------------------------------------------------------
type LangCode = "en" | "ja";

function useAppLang(): LangCode {
  // TODO: replace with your language context (selected language from Welcome)
  return "en";
}

function useAppColors() {
  // TODO: replace with your theme context (dark/light etc.)
  return {
    bg: "#0B0B0B",
    card: "rgba(18,18,18,0.96)",
    divider: "rgba(255,255,255,0.08)",

    primaryText: "#FFFFFF",
    secondaryText: "rgba(255,255,255,0.62)",
    mutedText: "rgba(255,255,255,0.45)",

    inputBg: "rgba(255,255,255,0.06)",
    inputBorder: "rgba(255,255,255,0.12)",

    buttonBg: "rgba(255,255,255,0.95)",
    buttonText: "#0B0B0B",
    buttonDisabledBg: "rgba(255,255,255,0.18)",
    buttonDisabledText: "rgba(255,255,255,0.55)",

    error: "#FF4D4D",
    success: "rgba(255,255,255,0.85)",
  };
}

function useT() {
  const lang = useAppLang();
  const dict = {
    en: {
      next: "Next",
      letsKnowYou: "Let’s get to know you",
      firstName: "First name",
      middleName: "Middle name (optional)",
      lastName: "Last name",
      dob: "Date of birth",
      nationality: "Nationality",
      select: "Select",

      pepTitle: "Let’s get to know you",
      pepQ: "Are you a PEP (Politically Exposed Person)?",
      yes: "Yes",
      no: "No",
      pepInfo:
        "PEP refers to individuals in public office or with significant political influence (e.g., government officials, legislators, central bank executives). Regular individuals are not considered PEPs.",

      addressTitle: "What’s your residential address?",
      selectCountry: "Select Country",
      search: "Search",
      enterResidential: "Enter your residential address",
      addManual: "Add Address Manually",
      streetOrBuilding: "Street address or building",
      cityTown: "City/town/village",
      zip: "Zip/postal code",
      state: "State/region/province",
      country: "Country",

      createPassword: "Create password",
      passwordSubtitle:
        "Create a strong and secure password to protect your account and ensure your information stays safe.",
      password: "Password",
      confirmPassword: "Confirm Password",
      ruleMin8: "Minimum 8 characters",
      ruleUpper: "At least one uppercase letter",
      ruleLower: "At least one lowercase letter",
      ruleNumber: "At least one number",
      ruleSpecial: "At least one special character",
      ruleMatch: "Password Match",

      setupPin: "Setup PIN code",
      setupPinSubtitle: "Setup PIN code to quickly and securely log in",
      confirmPin: "Confirm PIN code",
      confirmPinSubtitle: "Re-enter the PIN code you just set",
      pinMismatch: "PIN does not match. Please try again.",
      pinSuccessTitle: "PIN set up successfully",
      pinSuccessSubtitle: "You can now use your PIN to log in",

    },
    ja: {
      next: "次へ",
      letsKnowYou: "あなたについて教えてください",
      firstName: "名",
      middleName: "ミドルネーム（任意）",
      lastName: "姓",
      dob: "生年月日",
      nationality: "国籍",
      select: "選択",

      pepTitle: "あなたについて教えてください",
      pepQ: "PEP（政治的に影響力のある人物）ですか？",
      yes: "はい",
      no: "いいえ",
      pepInfo:
        "PEPとは、公職にある人や重要な政治的影響力を持つ人（例：政府高官、議員、中央銀行幹部）を指します。一般の方は通常PEPに該当しません。",

      addressTitle: "居住住所はどこですか？",
      selectCountry: "国を選択",
      search: "検索",
      enterResidential: "住所を入力",
      addManual: "手動で住所を追加",
      streetOrBuilding: "番地・建物名",
      cityTown: "市区町村",
      zip: "郵便番号",
      state: "都道府県/州",
      country: "国",

      createPassword: "パスワードを作成",
      passwordSubtitle:
        "強力で安全なパスワードを作成し、アカウントを保護してください。",
      password: "パスワード",
      confirmPassword: "パスワード確認",
      ruleMin8: "8文字以上",
      ruleUpper: "大文字を1つ以上",
      ruleLower: "小文字を1つ以上",
      ruleNumber: "数字を1つ以上",
      ruleSpecial: "記号を1つ以上",
      ruleMatch: "パスワード一致",

      setupPin: "PINコードを設定",
      setupPinSubtitle: "素早く安全にログインするためにPINを設定します",
      confirmPin: "PINコードを確認",
      confirmPinSubtitle: "設定したPINをもう一度入力してください",
      pinMismatch: "PINが一致しません。もう一度お試しください。",
      pinSuccessTitle: "PINの設定が完了しました",
      pinSuccessSubtitle: "PINでログインできます",

    },
  } as const;

  const t = (key: keyof typeof dict.en) => dict[lang][key] ?? dict.en[key];
  return { t, lang };
}

// -----------------------------------------------------------------------------
// Data
// -----------------------------------------------------------------------------
const COUNTRIES = [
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
];

const ADDRESS_SUGGESTIONS = [
  "12 Main Street, Greenwood City 45710",
  "12 Main Street, Hillview District 88420",
  "12 Main Street, Lakeside Town 66215",
  "12 Main Street, Brookfield Heights 73009",
  "12 Main Street, Sunnydale Park 51930",
  "12 Main Street, Riverbend Village 40218",
];

// -----------------------------------------------------------------------------
// Component
// -----------------------------------------------------------------------------
type Step = 0 | 1 | 2 | 3 | 4 | 5 | 6;
const TOTAL_STEPS = 7;

type RouteParams = { email?: string };

export default function SignUpStepsScreen() {
  const colors = useAppColors();
  const { t } = useT();
  const styles = useMemo(() => makeStyles(colors), [colors]);

    const navigation =
      useNavigation<NativeStackNavigationProp<RootStackParamList>>();
    const route = useRoute();
    const params = (route as any)?.params as RouteParams | undefined;

  const [step, setStep] = useState<Step>(0);

  // Step 1
  const [firstName, setFirstName] = useState("John");
  const [middleName, setMiddleName] = useState("");
  const [lastName, setLastName] = useState("Doe");
  const [dob, setDob] = useState<string>(""); // keep as string for now
  const [nationality, setNationality] = useState<string>("");

  const [dobModal, setDobModal] = useState(false);
  const [nationalityModal, setNationalityModal] = useState(false);

  // Step 2 (PEP)
  const [pep, setPep] = useState<null | "yes" | "no">(null);

  // Step 3 (Address)
  const [country, setCountry] = useState<string>("");
  const [countrySheet, setCountrySheet] = useState(false);
  const [countryQuery, setCountryQuery] = useState("");

  const [addressText, setAddressText] = useState("");
  const [showAddressSuggestions, setShowAddressSuggestions] = useState(false);
  const addressInputRef = useRef<TextInput>(null);

  const [manualMode, setManualMode] = useState(false);
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [zip, setZip] = useState("");
  const [stateRegion, setStateRegion] = useState("");

  // Step 4 (Password)
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwVisible, setPwVisible] = useState(false);
  const [cpwVisible, setCpwVisible] = useState(false);

  // Step 5/6 (PIN)
  const [pin, setPin] = useState<string[]>(["", "", "", ""]);
  const [pin2, setPin2] = useState<string[]>(["", "", "", ""]);
  const pinRefs = useRef<Array<TextInput | null>>([]);
  const pin2Refs = useRef<Array<TextInput | null>>([]);
  const [pinError, setPinError] = useState<string>("");

  // Progress (thin bar top)
  const progressPct = useMemo(() => {
    return (step + 1) / TOTAL_STEPS;
  }, [step]);

  // validations (enable next)
  const canNext = useMemo(() => {
    if (step === 0) {
      return (
        firstName.trim().length > 0 &&
        lastName.trim().length > 0 &&
        dob.trim().length > 0 &&
        nationality.trim().length > 0
      );
    }
    if (step === 1) return pep !== null;
    if (step === 2) {
      if (!country) return false;
      if (manualMode) {
        return (
          street.trim().length > 0 &&
          city.trim().length > 0 &&
          zip.trim().length > 0 &&
          stateRegion.trim().length > 0 &&
          country.trim().length > 0
        );
      }
      return addressText.trim().length > 0;
    }
    if (step === 3) {
      const rules = passwordRules(password);
      const okRules =
        rules.min8 && rules.upper && rules.lower && rules.number && rules.special;
      const match = password.length > 0 && password === confirmPassword;
      return okRules && match;
    }
    if (step === 4) return pin.join("").length === 4;
    if (step === 5) return pin2.join("").length === 4;
    if (step === 6) return true;

    return false;
  }, [
    step,
    firstName,
    lastName,
    dob,
    nationality,
    pep,
    country,
    manualMode,
    street,
    city,
    zip,
    stateRegion,
    addressText,
    password,
    confirmPassword,
    pin,
    pin2,
  ]);

  const onBack = () => {
    if (step === 0) navigation.goBack?.();
    else setStep((s) => (s - 1) as Step);
  };

const onNext = async () => {
  // Step 5: Confirm PIN -> if matches, go to success screen
  if (step === 5) {
    const p1 = pin.join("");
    const p2 = pin2.join("");

    if (p1 !== p2) {
      setPinError(t("pinMismatch"));
      return;
    }

    setPinError("");
    setStep(6); // ✅ show success screen
    return;
  }

  // Step 6: Success -> continue
  if (step === 6) {
    // TODO: Navigate to login / home
    // navigation.replace("Home");
    // await setPinHash(pin); // pin is "1234"
    const settedPin = await setPin(pin);
    
          if (settedPin) {
            navigation.replace("SetupBiometrics");
            // return;
          }
    
    navigation.replace("SetupBiometrics");

    return;
  }

  // moving to confirm PIN
  if (step === 4) {
    setPinError("");
    setPin2(["", "", "", ""]);
    setTimeout(() => pin2Refs.current[0]?.focus?.(), 0);
  }

  setStep((s) => (s + 1) as Step);
};


  // Country filtering
  const filteredCountries = useMemo(() => {
    const q = countryQuery.trim().toLowerCase();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter((c) => c.toLowerCase().includes(q));
  }, [countryQuery]);

  // Address suggestions filtering (dummy)
  const filteredAddressSuggestions = useMemo(() => {
    const q = addressText.trim().toLowerCase();
    if (!q) return [];
    return ADDRESS_SUGGESTIONS.filter((a) => a.toLowerCase().includes(q));
  }, [addressText]);

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------
  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* Header (Back + Progress bar) */}
        <View style={styles.header}>
          <Pressable onPress={onBack} hitSlop={12} style={styles.backBtn}>
            <Image source={BackIcon} style={styles.backIcon} />
          </Pressable>

          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progressPct * 100}%` }]} />
          </View>
        </View>

        {/* Content */}
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {step === 0 && (
            <View>
              <Text style={styles.h1}>{t("letsKnowYou")}</Text>

              <Text style={styles.label}>{t("firstName")}</Text>
              <TextInput
                value={firstName}
                onChangeText={setFirstName}
                style={styles.input}
                placeholderTextColor={colors.mutedText}
              />

              <Text style={styles.label}>{t("middleName")}</Text>
              <TextInput
                value={middleName}
                onChangeText={setMiddleName}
                style={styles.input}
                placeholderTextColor={colors.mutedText}
              />

              <Text style={styles.label}>{t("lastName")}</Text>
              <TextInput
                value={lastName}
                onChangeText={setLastName}
                style={styles.input}
                placeholderTextColor={colors.mutedText}
              />

              <Text style={styles.label}>{t("dob")}</Text>
              <Pressable onPress={() => setDobModal(true)} style={styles.selectRow}>
                <Text style={[styles.selectText, !dob && styles.selectPlaceholder]}>
                  {dob || t("select")}
                </Text>
                <Image source={CalendarIcon} style={styles.iconRight} />
              </Pressable>

              <Text style={styles.label}>{t("nationality")}</Text>
              <Pressable onPress={() => setNationalityModal(true)} style={styles.selectRow}>
                <Text
                  style={[
                    styles.selectText,
                    !nationality && styles.selectPlaceholder,
                  ]}
                >
                  {nationality || t("select")}
                </Text>
                <Image source={ChevronDownIcon} style={styles.iconRight} />
              </Pressable>
            </View>
          )}

          {step === 1 && (
            <View>
              <Text style={styles.h1}>{t("pepTitle")}</Text>
              <Text style={styles.label}>{t("pepQ")}</Text>

              <View style={styles.twoCol}>
                <Pressable
                  onPress={() => setPep("yes")}
                  style={[
                    styles.choiceCard,
                    pep === "yes" && styles.choiceCardOn,
                  ]}
                >
                  <View style={[styles.radio, pep === "yes" && styles.radioOn]} />
                  <Text style={styles.choiceText}>{t("yes")}</Text>
                </Pressable>

                <Pressable
                  onPress={() => setPep("no")}
                  style={[
                    styles.choiceCard,
                    pep === "no" && styles.choiceCardOn,
                  ]}
                >
                  <View style={[styles.radio, pep === "no" && styles.radioOn]} />
                  <Text style={styles.choiceText}>{t("no")}</Text>
                </Pressable>
              </View>

              <View style={styles.infoCard}>
                <Text style={styles.infoIcon}>i</Text>
                <Text style={styles.infoText}>{t("pepInfo")}</Text>
              </View>
            </View>
          )}

          {step === 2 && (
            <View>
              <Text style={styles.h1}>{t("addressTitle")}</Text>

              {!manualMode ? (
                <>
                  <Text style={styles.label}>{t("selectCountry")}</Text>
                  <Pressable onPress={() => setCountrySheet(true)} style={styles.selectRow}>
                    <Text
                      style={[
                        styles.selectText,
                        !country && styles.selectPlaceholder,
                      ]}
                    >
                      {country || t("select")}
                    </Text>
                    <Image source={ChevronDownIcon} style={styles.iconRight} />
                  </Pressable>

                  <Text style={[styles.label, { marginTop: 18 }]}>{t("enterResidential")}</Text>
                  <View style={{ position: "relative" }}>
                    <Pressable
                      onPress={() => setShowAddressSuggestions(true)}
                      style={styles.selectRow}
                    >
                      <TextInput
                        ref={addressInputRef}
                        value={addressText}
                        onChangeText={(v) => {
                          setAddressText(v);
                          setShowAddressSuggestions(true);
                        }}
                        style={[styles.inputPlain, { flex: 1 }]}
                        placeholder=""
                        placeholderTextColor={colors.mutedText}
                        onFocus={() => setShowAddressSuggestions(true)}
                      />
                      <Image source={ChevronDownIcon} style={styles.iconRight} />
                    </Pressable>

                    {/* Dropdown (IMPORTANT: use Pressable overlay + keyboardShouldPersistTaps above) */}
                    {showAddressSuggestions && filteredAddressSuggestions.length > 0 && (
                      <View style={styles.dropdown}>
                        {filteredAddressSuggestions.map((item) => (
                          <Pressable
                            key={item}
                            onPress={() => {
                              setAddressText(item);
                              setShowAddressSuggestions(false);
                              addressInputRef.current?.blur();
                            }}
                            style={styles.dropdownRow}
                          >
                            <Text style={styles.dropdownText}>{item}</Text>
                          </Pressable>
                        ))}
                      </View>
                    )}
                  </View>

                  <View style={{ height: 26 }} />

                  <Pressable
                    onPress={() => {
                      setManualMode(true);
                      setShowAddressSuggestions(false);
                    }}
                    style={styles.whiteBtn}
                  >
                    <Text style={styles.whiteBtnText}>{t("addManual")}</Text>
                  </Pressable>
                </>
              ) : (
                <>
                  <Text style={styles.label}>{t("streetOrBuilding")}</Text>
                  <TextInput value={street} onChangeText={setStreet} style={styles.input} />

                  <Text style={styles.label}>{t("cityTown")}</Text>
                  <TextInput value={city} onChangeText={setCity} style={styles.input} />

                  <View style={styles.row2}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.label}>{t("zip")}</Text>
                      <TextInput
                        value={zip}
                        onChangeText={setZip}
                        style={styles.input}
                        keyboardType="number-pad"
                      />
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text style={styles.label}>{t("state")}</Text>
                      <TextInput value={stateRegion} onChangeText={setStateRegion} style={styles.input} />
                    </View>
                  </View>

                  <Text style={styles.label}>{t("country")}</Text>
                  <Pressable onPress={() => setCountrySheet(true)} style={styles.selectRow}>
                    <Text style={[styles.selectText, !country && styles.selectPlaceholder]}>
                      {country || t("select")}
                    </Text>
                    <Image source={ChevronDownIcon} style={styles.iconRight} />
                  </Pressable>

                  <View style={{ height: 16 }} />

                  <Pressable
                    onPress={() => setManualMode(false)}
                    style={[styles.linkBtn, { alignSelf: "flex-start" }]}
                  >
                    <Text style={styles.linkBtnText}>← Back to search</Text>
                  </Pressable>
                </>
              )}
            </View>
          )}

          {step === 3 && (
            <View>
              <Text style={styles.h1}>{t("createPassword")}</Text>
              <Text style={styles.sub}>{t("passwordSubtitle")}</Text>

              <Text style={styles.label}>{t("password")}</Text>
              <View style={styles.inputWithIcon}>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  style={styles.inputPlain}
                  secureTextEntry={!pwVisible}
                  placeholder={t("password")}
                  placeholderTextColor={colors.mutedText}
                />
                <Pressable onPress={() => setPwVisible((s) => !s)} hitSlop={12}>
                  <Image source={EyeIcon} style={styles.iconRight} />
                </Pressable>
              </View>

              <PasswordRulesView password={password} colors={colors} t={t} />

              <Text style={[styles.label, { marginTop: 14 }]}>{t("confirmPassword")}</Text>
              <View style={styles.inputWithIcon}>
                <TextInput
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  style={styles.inputPlain}
                  secureTextEntry={!cpwVisible}
                  placeholder={t("confirmPassword")}
                  placeholderTextColor={colors.mutedText}
                />
                <Pressable onPress={() => setCpwVisible((s) => !s)} hitSlop={12}>
                  <Image source={EyeIcon} style={styles.iconRight} />
                </Pressable>
              </View>

              <RuleRow
                ok={password.length > 0 && password === confirmPassword}
                label={t("ruleMatch")}
                colors={colors}
              />
            </View>
          )}

          {step === 4 && (
            <View style={styles.pinWrap}>
              <Image source={PinImage} style={styles.pinImg} resizeMode="contain" />
              <Text style={styles.h1Center}>{t("setupPin")}</Text>
              <Text style={styles.subCenter}>{t("setupPinSubtitle")}</Text>

              <PinInput
                value={pin}
                onChange={setPin}
                refs={pinRefs}
                colors={colors}
              />
            </View>
          )}

          {step === 5 && (
            <View style={styles.pinWrap}>
              <Image source={PinImage} style={styles.pinImg} resizeMode="contain" />
              <Text style={styles.h1Center}>{t("confirmPin")}</Text>
              <Text style={styles.subCenter}>{t("confirmPinSubtitle")}</Text>

              <PinInput
                value={pin2}
                onChange={setPin2}
                refs={pin2Refs}
                colors={colors}
              />

              {!!pinError && <Text style={styles.errorText}>{pinError}</Text>}
            </View>
          )}

          {step === 6 && (
            <View style={styles.pinSuccessWrap}>
                <Image source={PinSuccessIcon} style={styles.pinSuccessImg} resizeMode="contain" />

                <Text style={styles.pinSuccessTitle}>{t("pinSuccessTitle")}</Text>
                <Text style={styles.pinSuccessSub}>{t("pinSuccessSubtitle")}</Text>
            </View>
            )}


          <View style={{ height: 110 }} />
        </ScrollView>

        {/* Bottom Next Button */}
        <View style={styles.bottomBar}>
          <Pressable
            disabled={!canNext}
            onPress={onNext}
            style={[
              styles.nextBtn,
              !canNext && styles.nextBtnDisabled,
            ]}
          >
            {/* <Text style={[styles.nextBtnText, !canNext && styles.nextBtnTextDisabled]}>
              {t("next")}
            </Text> */}
            <Text style={[styles.nextBtnText, !canNext && styles.nextBtnTextDisabled]}>
                {step === 6 ? "Continue" : t("next")}
            </Text>

          </Pressable>
        </View>

        {/* DOB Modal (simple) */}
        <Modal transparent visible={dobModal} animationType="fade" onRequestClose={() => setDobModal(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.sheetCard}>
              <Text style={styles.sheetTitle}>{t("dob")}</Text>
              <Text style={styles.sheetHint}>Enter date like: Jul 13, 1996</Text>

              <TextInput
                value={dob}
                onChangeText={setDob}
                style={styles.sheetInput}
                placeholder="Jul 13, 1996"
                placeholderTextColor={colors.mutedText}
              />

              <Pressable onPress={() => setDobModal(false)} style={styles.whiteBtn}>
                <Text style={styles.whiteBtnText}>Done</Text>
              </Pressable>
            </View>
          </View>
        </Modal>

        {/* Nationality Modal (simple list) */}
        <Modal
          transparent
          visible={nationalityModal}
          animationType="fade"
          onRequestClose={() => setNationalityModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.sheetCard}>
              <Text style={styles.sheetTitle}>{t("nationality")}</Text>
              <FlatList
                data={COUNTRIES}
                keyExtractor={(x) => x}
                style={{ maxHeight: 320, marginTop: 10 }}
                renderItem={({ item }) => (
                  <Pressable
                    onPress={() => {
                      setNationality(item);
                      setNationalityModal(false);
                    }}
                    style={styles.sheetRow}
                  >
                    <Text style={styles.sheetRowText}>{item}</Text>
                  </Pressable>
                )}
                ItemSeparatorComponent={() => <View style={styles.sheetSep} />}
              />

              <Pressable onPress={() => setNationalityModal(false)} style={[styles.whiteBtn, { marginTop: 12 }]}>
                <Text style={styles.whiteBtnText}>Close</Text>
              </Pressable>
            </View>
          </View>
        </Modal>

        {/* Country Bottom Sheet */}
        <Modal
          transparent
          visible={countrySheet}
          animationType="slide"
          onRequestClose={() => setCountrySheet(false)}
        >
          <View style={styles.sheetOverlay}>
            <View style={styles.bottomSheet}>
              <View style={styles.sheetHandle} />
              <Text style={styles.sheetTitle}>{t("selectCountry")}</Text>

              <View style={styles.searchWrap}>
                <TextInput
                  value={countryQuery}
                  onChangeText={setCountryQuery}
                  placeholder={t("search")}
                  placeholderTextColor={colors.mutedText}
                  style={styles.searchInput}
                />
              </View>

              <FlatList
                data={filteredCountries}
                keyExtractor={(x) => x}
                keyboardShouldPersistTaps="handled"
                renderItem={({ item }) => (
                  <Pressable
                    onPress={() => {
                      setCountry(item);
                      if (step === 0) setNationality(item);
                      setCountrySheet(false);
                      setCountryQuery("");
                    }}
                    style={styles.sheetRow}
                  >
                    <Text style={styles.sheetRowText}>{item}</Text>
                  </Pressable>
                )}
                ItemSeparatorComponent={() => <View style={styles.sheetSep} />}
                style={{ maxHeight: 420 }}
              />
            </View>
          </View>
        </Modal>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// -----------------------------------------------------------------------------
// Small components/helpers
// -----------------------------------------------------------------------------
function passwordRules(pw: string) {
  return {
    min8: pw.length >= 8,
    upper: /[A-Z]/.test(pw),
    lower: /[a-z]/.test(pw),
    number: /\d/.test(pw),
    special: /[^A-Za-z0-9]/.test(pw),
  };
}

function RuleRow({
  ok,
  label,
  colors,
}: {
  ok: boolean;
  label: string;
  colors: ReturnType<typeof useAppColors>;
}) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginTop: 6 }}>
      <Text style={{ color: ok ? colors.primaryText : colors.secondaryText, fontSize: 13 }}>
        {ok ? "✓" : "•"}
      </Text>
      <Text style={{ color: colors.secondaryText, fontSize: 13 }}>{label}</Text>
    </View>
  );
}

function PasswordRulesView({
  password,
  colors,
  t,
}: {
  password: string;
  colors: ReturnType<typeof useAppColors>;
  t: (k: any) => string;
}) {
  const r = passwordRules(password);
  return (
    <View style={{ marginTop: 10 }}>
      <RuleRow ok={r.min8} label={t("ruleMin8")} colors={colors} />
      <RuleRow ok={r.upper} label={t("ruleUpper")} colors={colors} />
      <RuleRow ok={r.lower} label={t("ruleLower")} colors={colors} />
      <RuleRow ok={r.number} label={t("ruleNumber")} colors={colors} />
      <RuleRow ok={r.special} label={t("ruleSpecial")} colors={colors} />
    </View>
  );
}

function PinInput({
  value,
  onChange,
  refs,
  colors,
}: {
  value: string[];
  onChange: (v: string[]) => void;
  refs: React.MutableRefObject<Array<TextInput | null>>;
  colors: ReturnType<typeof useAppColors>;
}) {
  const focusIndex = (i: number) => refs.current[i]?.focus?.();

  const setDigit = (i: number, v: string) => {
    const digit = v.replace(/\D/g, "").slice(-1);
    onChange((prev) => {
      const next = [...prev];
      next[i] = digit;
      return next;
    });

    if (digit && i < 3) focusIndex(i + 1);
  };

  const handleKeyPress = (i: number, key: string) => {
    if (key !== "Backspace") return;
    onChange((prev) => {
      const next = [...prev];
      if (next[i]) next[i] = "";
      else if (i > 0) {
        next[i - 1] = "";
        setTimeout(() => focusIndex(i - 1), 0);
      }
      return next;
    });
  };

  const handlePaste = (text: string) => {
    const digits = text.replace(/\D/g, "").slice(0, 4);
    if (!digits) return;
    const arr = digits.split("");
    onChange(() => {
      const next = ["", "", "", ""];
      for (let i = 0; i < arr.length; i++) next[i] = arr[i];
      return next;
    });
    if (arr.length < 4) focusIndex(arr.length);
  };

  return (
    <View style={{ flexDirection: "row", gap: 14, marginTop: 26 }}>
      {value.map((d, i) => (
        <TextInput
          key={i}
          ref={(r) => (refs.current[i] = r)}
          value={d}
          onChangeText={(t) => {
            if (t.length > 1) handlePaste(t);
            else setDigit(i, t);
          }}
          onKeyPress={({ nativeEvent }) => handleKeyPress(i, nativeEvent.key)}
          keyboardType="number-pad"
          maxLength={1}
          style={{
            width: 58,
            height: 58,
            borderRadius: 10,
            backgroundColor: colors.inputBg,
            borderWidth: 1,
            borderColor: colors.inputBorder,
            color: colors.primaryText,
            fontSize: 22,
            fontWeight: "600",
            textAlign: "center",
          }}
        />
      ))}
    </View>
  );
}

// -----------------------------------------------------------------------------
// Styles
// -----------------------------------------------------------------------------
function makeStyles(colors: ReturnType<typeof useAppColors>) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.bg, paddingTop: 22, paddingBottom: 22 },
    container: { flex: 1 },

    header: {
      paddingHorizontal: 18,
      paddingTop: 10,
    },
    backBtn: { width: 44, height: 44, justifyContent: "center" },
    backIcon: { width: 22, height: 22, tintColor: colors.primaryText },

    progressTrack: {
      height: 2,
      backgroundColor: colors.divider,
      borderRadius: 10,
      marginTop: 10,
    },
    progressFill: {
      height: 2,
      backgroundColor: colors.primaryText,
      borderRadius: 10,
    },

    scroll: { flex: 1 },
    scrollContent: {
      paddingHorizontal: 18,
      paddingTop: 20,
    },

    h1: { color: colors.primaryText, fontSize: 26, fontWeight: "700" },
    sub: {
      color: colors.secondaryText,
      fontSize: 14,
      lineHeight: 20,
      marginTop: 8,
    },

    h1Center: { color: colors.primaryText, fontSize: 24, fontWeight: "700", marginTop: 10 },
    subCenter: {
      color: colors.secondaryText,
      fontSize: 13.5,
      lineHeight: 18,
      marginTop: 8,
      textAlign: "center",
      maxWidth: 320,
    },

    label: {
      color: colors.secondaryText,
      fontSize: 14,
      marginTop: 16,
      marginBottom: 8,
    },

    input: {
      height: 48,
      borderRadius: 10,
      backgroundColor: colors.inputBg,
      borderWidth: 1,
      borderColor: colors.inputBorder,
      paddingHorizontal: 14,
      color: colors.primaryText,
      fontSize: 16,
    },
    inputPlain: {
      color: colors.primaryText,
      fontSize: 16,
      paddingHorizontal: 14,
      height: 48,
    },

    inputWithIcon: {
      height: 48,
      borderRadius: 10,
      backgroundColor: colors.inputBg,
      borderWidth: 1,
      borderColor: colors.inputBorder,
      paddingRight: 12,
      flexDirection: "row",
      alignItems: "center",
    },

    selectRow: {
      height: 48,
      borderRadius: 10,
      backgroundColor: colors.inputBg,
      borderWidth: 1,
      borderColor: colors.inputBorder,
      paddingHorizontal: 14,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    selectText: { color: colors.primaryText, fontSize: 16 },
    selectPlaceholder: { color: colors.mutedText },

    iconRight: { width: 18, height: 18, tintColor: colors.secondaryText },

    twoCol: { flexDirection: "row", gap: 12, marginTop: 14 },
    choiceCard: {
      flex: 1,
      height: 52,
      borderRadius: 10,
      backgroundColor: colors.inputBg,
      borderWidth: 1,
      borderColor: colors.inputBorder,
      paddingHorizontal: 14,
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },
    choiceCardOn: { borderColor: "rgba(255,255,255,0.35)" },
    radio: {
      width: 18,
      height: 18,
      borderRadius: 9,
      borderWidth: 2,
      borderColor: colors.secondaryText,
    },
    radioOn: { borderColor: colors.primaryText },
    choiceText: { color: colors.primaryText, fontSize: 15 },

    infoCard: {
      marginTop: 18,
      borderRadius: 10,
      backgroundColor: "rgba(255,255,255,0.05)",
      borderWidth: 1,
      borderColor: colors.inputBorder,
      padding: 12,
      flexDirection: "row",
      gap: 10,
    },
    infoIcon: {
      width: 18,
      height: 18,
      borderRadius: 9,
      textAlign: "center",
      color: colors.primaryText,
      borderWidth: 1,
      borderColor: colors.secondaryText,
      overflow: "hidden",
      fontSize: 12,
      fontWeight: "700",
      lineHeight: 18,
      marginTop: 2,
    },
    infoText: { flex: 1, color: colors.secondaryText, fontSize: 12.5, lineHeight: 18 },

    dropdown: {
      position: "absolute",
      top: 54,
      left: 0,
      right: 0,
      borderRadius: 12,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.inputBorder,
      overflow: "hidden",
      zIndex: 50,
    },
    dropdownRow: { paddingHorizontal: 14, paddingVertical: 12 },
    dropdownText: { color: colors.secondaryText, fontSize: 14.5 },

    whiteBtn: {
      height: 54,
      borderRadius: 10,
      backgroundColor: colors.buttonBg,
      alignItems: "center",
      justifyContent: "center",
    },
    whiteBtnText: { color: colors.buttonText, fontSize: 16, fontWeight: "700" },

    linkBtn: { paddingVertical: 10 },
    linkBtnText: { color: colors.secondaryText, textDecorationLine: "underline" },

    row2: { flexDirection: "row", gap: 12 },

    pinWrap: { alignItems: "center", paddingTop: 28 },
    pinImg: { width: 130, height: 130 },

    errorText: { marginTop: 14, color: colors.error, fontSize: 13, textAlign: "center" },

    bottomBar: {
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 0,
      paddingHorizontal: 18,
      paddingTop: 12,
      paddingBottom: 16,
      backgroundColor: "rgba(10,10,10,0.92)",
      borderTopWidth: 1,
      borderTopColor: colors.divider,
    },

    nextBtn: {
      height: 54,
      borderRadius: 10,
      backgroundColor: colors.buttonBg,
      alignItems: "center",
      justifyContent: "center",
    },
    nextBtnDisabled: { backgroundColor: colors.buttonDisabledBg },
    nextBtnText: { color: colors.buttonText, fontSize: 16, fontWeight: "700" },
    nextBtnTextDisabled: { color: colors.buttonDisabledText },

    modalOverlay: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.55)",
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 18,
    },
    sheetCard: {
      width: "100%",
      maxWidth: 520,
      backgroundColor: colors.card,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.inputBorder,
      padding: 16,
    },
    sheetTitle: { color: colors.primaryText, fontSize: 20, fontWeight: "700" },
    sheetHint: { color: colors.secondaryText, marginTop: 8, marginBottom: 10 },

    sheetInput: {
      height: 48,
      borderRadius: 10,
      backgroundColor: colors.inputBg,
      borderWidth: 1,
      borderColor: colors.inputBorder,
      paddingHorizontal: 14,
      color: colors.primaryText,
      fontSize: 16,
      marginBottom: 12,
    },

    sheetRow: { paddingVertical: 14 },
    sheetRowText: { color: colors.primaryText, fontSize: 15 },
    sheetSep: { height: 1, backgroundColor: colors.divider },

    sheetOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.35)", justifyContent: "flex-end" },
    bottomSheet: {
      backgroundColor: colors.card,
      borderTopLeftRadius: 18,
      borderTopRightRadius: 18,
      paddingHorizontal: 16,
      paddingTop: 10,
      paddingBottom: 18,
      borderWidth: 1,
      borderColor: colors.inputBorder,
    },
    sheetHandle: {
      alignSelf: "center",
      width: 46,
      height: 5,
      borderRadius: 3,
      backgroundColor: "rgba(255,255,255,0.18)",
      marginBottom: 10,
    },
    searchWrap: {
      backgroundColor: colors.inputBg,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.inputBorder,
      paddingHorizontal: 12,
      height: 44,
      justifyContent: "center",
      marginTop: 12,
      marginBottom: 10,
    },
    searchInput: { color: colors.primaryText, fontSize: 15 },
    pinSuccessWrap: {
    flex: 1,
    alignItems: "center",
    paddingTop: 60,
    },
    pinSuccessImg: {
    width: 180,
    height: 180,
    marginBottom: 24,
    },
    pinSuccessTitle: {
    color: colors.primaryText,
    fontSize: 28,
    fontWeight: "700",
    textAlign: "center",
    },
    pinSuccessSub: {
    marginTop: 10,
    color: colors.secondaryText,
    fontSize: 14,
    textAlign: "center",
    },

  });
}
