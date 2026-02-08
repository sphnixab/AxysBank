import React, { useMemo, useRef, useState } from "react";
import { useNavigation, useRoute } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../../../app/navigation/RootNavigator";
import * as Pin from "../../../lib/pin";
import { ADDRESS_SUGGESTIONS_I18N, COUNTRIES_I18N, useI18n } from "../../../app/providers/I18nProvider";
import { useTheme } from "../../shared/theme/ThemeProvider";
import { Calendar } from "react-native-calendars";
import { supabase } from "../../../lib/supabase";

import {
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

const BackIcon = require("../../../../assets/images/backIcon.png");
const CalendarIcon = require("../../../../assets/images/CalendarIcon.png");
const ChevronDownIcon = require("../../../../assets/images/ChevronDownIcon.png");
const EyeIcon = require("../../../../assets/images/EyeIcon.png");
const PinImage = require("../../../../assets/images/PinImage.png");
const PinSuccessIcon = require("../../../../assets/images/PinSuccessIcon.png");


type Step = 0 | 1 | 2 | 3 | 4 | 5 | 6;
const TOTAL_STEPS = 7;

type RouteParams = { email?: string };




export default function SignUpStepsScreen() {
  const { t } = useI18n();
  const { colors } = useTheme();

  const { language } = useI18n();

  const COUNTRIES = COUNTRIES_I18N[language] ?? COUNTRIES_I18N.en;
  const ADDRESS_SUGGESTIONS =
    ADDRESS_SUGGESTIONS_I18N[language] ?? ADDRESS_SUGGESTIONS_I18N.en;

  const [nationalityQuery, setNationalityQuery] = useState("");

  const filteredNationalities = useMemo(() => {
    const q = nationalityQuery.trim().toLowerCase();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter((c) => c.toLowerCase().includes(q));
  }, [nationalityQuery]);

  const styles = useMemo(() => makeStyles(colors), [colors]);

  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute();
  const params = (route as any)?.params as RouteParams | undefined;

  const [step, setStep] = useState<Step>(0);

  // Step 0
  const [firstName, setFirstName] = useState("John");
  const [middleName, setMiddleName] = useState("");
  const [lastName, setLastName] = useState("Doe");
  const [dob, setDob] = useState<string>(""); // final value (display)
  const [dobIso, setDobIso] = useState<string>(""); // final ISO: YYYY-MM-DD

  const [dobModal, setDobModal] = useState(false);
  const [dobDraftIso, setDobDraftIso] = useState<string>(""); // temporary selection


  const [nationality, setNationality] = useState<string>("");

  const [nationalityModal, setNationalityModal] = useState(false);

  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const todayIso = useMemo(() => new Date().toISOString().slice(0, 10), []);

  function formatDob(iso: string) {
    if (!iso) return "";
    const [y, m, d] = iso.split("-").map(Number);
    return `${MONTHS[(m ?? 1) - 1]} ${d}, ${y}`;
  }


  // Step 1 (PEP)
  const [pep, setPep] = useState<null | "yes" | "no">(null);

  // Step 2 (Address)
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

  // Step 3 (Password)
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwVisible, setPwVisible] = useState(false);
  const [cpwVisible, setCpwVisible] = useState(false);

  // Step 4/5/6 (PIN)
  const [pin, setPinDigits] = useState<string[]>(["", "", "", ""]);
  const [pin2, setPin2Digits] = useState<string[]>(["", "", "", ""]);
  const pinRefs = useRef<Array<TextInput | null>>([]);
  const pin2Refs = useRef<Array<TextInput | null>>([]);
  const [pinError, setPinError] = useState<string>("");

  const progressPct = useMemo(() => (step + 1) / TOTAL_STEPS, [step]);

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
        setPinError(t("steps.pinMismatch"));
        return;
      }

      setPinError("");
      setStep(6);
      return;
    }

    // Step 6: Success -> continue
    if (step === 6) {
      const pinString = pin.join("");
      await Pin.setPin(pinString);
      navigation.replace("SetupBiometrics");
      return;
    }

    // ✅ Step 3: Set password in Supabase (Option B)
    if (step === 3) {
      try {
        // Ensure session exists
        const { data: sessionRes, error: sessionErr } = await supabase.auth.getSession();
        if (sessionErr) {
          console.log("getSession error:", sessionErr.message);
        }

        if (!sessionRes.session) {
          // This is the #1 reason updateUser fails
          console.log("No session found. User is not authenticated.");
          // show a friendly error
          // Alert.alert("Session expired", "Please verify your email again.");
          return;
        }

        const { error } = await supabase.auth.updateUser({ password });

        if (error) {
          console.log("updateUser password error:", error.message);
          // Alert.alert("Error", error.message);
          return;
        }

        // ✅ password is now stored in Supabase
        setStep((s) => (s + 1) as Step);
        return;
      } catch (e: any) {
        console.log("set password exception:", e?.message ?? e);
        return;
      }
    }

    // moving to confirm PIN
    if (step === 4) {
      setPinError("");
      setPin2Digits(["", "", "", ""]);
      setTimeout(() => pin2Refs.current[0]?.focus?.(), 0);
    }

    setStep((s) => (s + 1) as Step);
  };

  const filteredCountries = useMemo(() => {
    const q = countryQuery.trim().toLowerCase();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter((c) => c.toLowerCase().includes(q));
  }, [countryQuery]);

  const filteredAddressSuggestions = useMemo(() => {
    const q = addressText.trim().toLowerCase();
    if (!q) return [];
    return ADDRESS_SUGGESTIONS.filter((a) => a.toLowerCase().includes(q));
  }, [addressText]);

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* Header */}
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
              <Text style={styles.h1}>{t("steps.letsKnowYou")}</Text>

              <Text style={styles.label}>{t("steps.firstName")}</Text>
              <TextInput
                value={firstName}
                onChangeText={setFirstName}
                style={styles.input}
                placeholderTextColor={styles._muted.color as any}
              />

              <Text style={styles.label}>{t("steps.middleName")}</Text>
              <TextInput
                value={middleName}
                onChangeText={setMiddleName}
                style={styles.input}
                placeholderTextColor={styles._muted.color as any}
              />

              <Text style={styles.label}>{t("steps.lastName")}</Text>
              <TextInput
                value={lastName}
                onChangeText={setLastName}
                style={styles.input}
                placeholderTextColor={styles._muted.color as any}
              />

              <Text style={styles.label}>{t("steps.dob")}</Text>
              <Pressable onPress={() => { setDobDraftIso(dobIso || ""); setDobModal(true); }} style={styles.selectRow}>
                <Text style={[styles.selectText, !dob && styles.selectPlaceholder]}>
                  {dob || t("steps.select")}
                </Text>
                <Image source={CalendarIcon} style={styles.iconRight} />
              </Pressable>

              <Text style={styles.label}>{t("steps.nationality")}</Text>
              <Pressable onPress={() => setNationalityModal(true)} style={styles.selectRow}>
                <Text style={[styles.selectText, !nationality && styles.selectPlaceholder]}>
                  {nationality || t("steps.select")}
                </Text>
                <Image source={ChevronDownIcon} style={styles.iconRight} />
              </Pressable>
            </View>
          )}

          {step === 1 && (
            <View>
              <Text style={styles.h1}>{t("steps.pepTitle")}</Text>
              <Text style={styles.label}>{t("steps.pepQ")}</Text>

              <View style={styles.twoCol}>
                <Pressable
                  onPress={() => setPep("yes")}
                  style={[styles.choiceCard, pep === "yes" && styles.choiceCardOn]}
                >
                  <View style={[styles.radio, pep === "yes" && styles.radioOn]} />
                  <Text style={styles.choiceText}>{t("steps.yes")}</Text>
                </Pressable>

                <Pressable
                  onPress={() => setPep("no")}
                  style={[styles.choiceCard, pep === "no" && styles.choiceCardOn]}
                >
                  <View style={[styles.radio, pep === "no" && styles.radioOn]} />
                  <Text style={styles.choiceText}>{t("steps.no")}</Text>
                </Pressable>
              </View>

              <View style={styles.infoCard}>
                <Text style={styles.infoIcon}>i</Text>
                <Text style={styles.infoText}>{t("steps.pepInfo")}</Text>
              </View>
            </View>
          )}

          {step === 2 && (
            <View>
              <Text style={styles.h1}>{t("steps.addressTitle")}</Text>

              {!manualMode ? (
                <>
                  <Text style={styles.label}>{t("steps.selectCountry")}</Text>
                  <Pressable onPress={() => setCountrySheet(true)} style={styles.selectRow}>
                    <Text style={[styles.selectText, !country && styles.selectPlaceholder]}>
                      {country || t("steps.select")}
                    </Text>
                    <Image source={ChevronDownIcon} style={styles.iconRight} />
                  </Pressable>

                  <Text style={[styles.label, { marginTop: 18 }]}>
                    {t("steps.enterResidential")}
                  </Text>

                  <View style={{ position: "relative" }}>
                    <Pressable onPress={() => setShowAddressSuggestions(true)} style={styles.selectRow}>
                      <TextInput
                        ref={addressInputRef}
                        value={addressText}
                        onChangeText={(v) => {
                          setAddressText(v);
                          setShowAddressSuggestions(true);
                        }}
                        style={[styles.inputPlain, { flex: 1 }]}
                        placeholder=""
                        placeholderTextColor={styles._muted.color as any}
                        onFocus={() => setShowAddressSuggestions(true)}
                      />
                      <Image source={ChevronDownIcon} style={styles.iconRight} />
                    </Pressable>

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
                    <Text style={styles.whiteBtnText}>{t("steps.addManual")}</Text>
                  </Pressable>
                </>
              ) : (
                <>
                  <Text style={styles.label}>{t("steps.streetOrBuilding")}</Text>
                  <TextInput value={street} onChangeText={setStreet} style={styles.input} />

                  <Text style={styles.label}>{t("steps.cityTown")}</Text>
                  <TextInput value={city} onChangeText={setCity} style={styles.input} />

                  <View style={styles.row2}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.label}>{t("steps.zip")}</Text>
                      <TextInput value={zip} onChangeText={setZip} style={styles.input} keyboardType="number-pad" />
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text style={styles.label}>{t("steps.state")}</Text>
                      <TextInput value={stateRegion} onChangeText={setStateRegion} style={styles.input} />
                    </View>
                  </View>

                  <Text style={styles.label}>{t("steps.country")}</Text>
                  <Pressable onPress={() => setCountrySheet(true)} style={styles.selectRow}>
                    <Text style={[styles.selectText, !country && styles.selectPlaceholder]}>
                      {country || t("steps.select")}
                    </Text>
                    <Image source={ChevronDownIcon} style={styles.iconRight} />
                  </Pressable>

                  <View style={{ height: 10 }} />

                  <Pressable onPress={() => setManualMode(false)} style={[styles.linkBtn, { alignSelf: "flex-start" }]}>
                    <Text style={styles.linkBtnText}>{t("common.backToSearch")}</Text>
                  </Pressable>
                </>
              )}
            </View>
          )}

          {step === 3 && (
            <View>
              <Text style={styles.h1}>{t("steps.createPassword")}</Text>
              <Text style={styles.sub}>{t("steps.passwordSubtitle")}</Text>

              <Text style={styles.label}>{t("steps.password")}</Text>
              <View style={styles.inputWithIcon}>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  style={styles.inputPlain}
                  secureTextEntry={!pwVisible}
                  placeholder={t("steps.password")}
                  placeholderTextColor={styles._muted.color as any}
                />
                <Pressable onPress={() => setPwVisible((s) => !s)} hitSlop={12}>
                  <Image source={EyeIcon} style={styles.iconRight} />
                </Pressable>
              </View>

              <PasswordRulesView password={password} t={t} />

              <Text style={[styles.label, { marginTop: 14 }]}>{t("steps.confirmPassword")}</Text>
              <View style={styles.inputWithIcon}>
                <TextInput
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  style={styles.inputPlain}
                  secureTextEntry={!cpwVisible}
                  placeholder={t("steps.confirmPassword")}
                  placeholderTextColor={styles._muted.color as any}
                />
                <Pressable onPress={() => setCpwVisible((s) => !s)} hitSlop={12}>
                  <Image source={EyeIcon} style={styles.iconRight} />
                </Pressable>
              </View>

              <RuleRow ok={password.length > 0 && password === confirmPassword} label={t("steps.ruleMatch")} />
            </View>
          )}

          {step === 4 && (
            <View style={styles.pinWrap}>
              <Image source={PinImage} style={styles.pinImg} resizeMode="contain" />
              <Text style={styles.h1Center}>{t("steps.setupPin")}</Text>
              <Text style={styles.subCenter}>{t("steps.setupPinSubtitle")}</Text>

              <PinInput value={pin} onChange={setPinDigits} refs={pinRefs} />
            </View>
          )}

          {step === 5 && (
            <View style={styles.pinWrap}>
              <Image source={PinImage} style={styles.pinImg} resizeMode="contain" />
              <Text style={styles.h1Center}>{t("steps.confirmPin")}</Text>
              <Text style={styles.subCenter}>{t("steps.confirmPinSubtitle")}</Text>

              <PinInput value={pin2} onChange={setPin2Digits} refs={pin2Refs} />

              {!!pinError && <Text style={styles.errorText}>{pinError}</Text>}
            </View>
          )}

          {step === 6 && (
            <View style={styles.pinSuccessWrap}>
              <Image source={PinSuccessIcon} style={styles.pinSuccessImg} resizeMode="contain" />
              <Text style={styles.pinSuccessTitle}>{t("steps.pinSuccessTitle")}</Text>
              <Text style={styles.pinSuccessSub}>{t("steps.pinSuccessSubtitle")}</Text>
            </View>
          )}

          <View style={{ height: 110 }} />
        </ScrollView>

        {/* Bottom Next Button */}
        <View style={styles.bottomBar}>
          <Pressable disabled={!canNext} onPress={onNext} style={[styles.nextBtn, !canNext && styles.nextBtnDisabled]}>
            <Text style={[styles.nextBtnText, !canNext && styles.nextBtnTextDisabled]}>
              {step === 6 ? t("common.continue") : t("common.next")}
            </Text>
          </Pressable>
        </View>

        {/* DOB Modal */}
        <Modal
          transparent
          visible={dobModal}
          animationType="slide"
          onRequestClose={() => setDobModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.dobSheet}>
              <View style={styles.dobHandle} />

              <Text style={styles.dobTitle}>Select Date</Text>

              <View style={styles.dobRow}>
                <Text style={styles.dobLabel}>Date of Birth</Text>
                <View style={styles.dobPill}>
                  <Text style={styles.dobPillText}>
                    {dobDraftIso ? formatDob(dobDraftIso) : "—"}
                  </Text>
                </View>
              </View>


              <Calendar
                current={dobDraftIso || todayIso}
                maxDate={todayIso}
                onDayPress={(day) => {
                  if (day.dateString > todayIso) return;
                  setDobDraftIso(day.dateString);
                }}
                disableAllTouchEventsForDisabledDays
                markedDates={
                  dobDraftIso
                    ? {
                      [dobDraftIso]: {
                        selected: true,
                        selectedColor: "#FFFFFF",
                        selectedTextColor: "#0B0B0B",
                      },
                    }
                    : undefined
                }
                theme={{
                  backgroundColor: "transparent",
                  calendarBackground: "transparent",
                  monthTextColor: "rgba(255,255,255,0.92)",
                  textMonthFontWeight: "600",
                  textMonthFontSize: 16,
                  dayTextColor: "rgba(255,255,255,0.90)",
                  textDisabledColor: "rgba(255,255,255,0.25)",
                  todayTextColor: "rgba(255,255,255,0.90)",
                  arrowColor: "rgba(255,255,255,0.90)",
                  textSectionTitleColor: "rgba(255,255,255,0.45)",
                  textDayFontSize: 16,
                  textDayHeaderFontSize: 13,
                }}
                style={{ marginTop: 6 }}
              />

              <View style={styles.dobActions}>
                <Pressable
                  onPress={() => setDobDraftIso("")}
                  style={({ pressed }) => [
                    styles.dobBtnGhost,
                    pressed && { opacity: 0.9 },
                  ]}
                >
                  <Text style={styles.dobBtnGhostText}>Clear</Text>
                </Pressable>

                <Pressable
                  onPress={() => {
                    // Apply
                    setDobIso(dobDraftIso);
                    setDob(dobDraftIso ? formatDob(dobDraftIso) : "");
                    setDobModal(false);
                  }}
                  style={({ pressed }) => [
                    styles.dobBtnPrimary,
                    pressed && { opacity: 0.9 },
                  ]}
                >
                  <Text style={styles.dobBtnPrimaryText}>Apply</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>


        {/* Nationality Modal */}
        <Modal
          transparent
          visible={nationalityModal}
          animationType="slide"
          onRequestClose={() => setNationalityModal(false)}
        >
          <View style={styles.sheetOverlay}>
            <View style={styles.bottomSheet}>
              <View style={styles.sheetHandle} />
              <Text style={styles.sheetTitle}>{t("nationality")}</Text>

              <View style={styles.searchWrap}>
                <TextInput
                  value={nationalityQuery}
                  onChangeText={setNationalityQuery}
                  placeholder={t("search")}
                  // placeholderTextColor={colors.mutedText}
                  style={styles.searchInput}
                />
              </View>

              <FlatList
                data={filteredNationalities}
                keyExtractor={(x) => x}
                keyboardShouldPersistTaps="handled"
                renderItem={({ item }) => {
                  const selected = item === nationality;
                  return (
                    <Pressable
                      onPress={() => {
                        setNationality(item);
                        setNationalityModal(false);
                        setNationalityQuery("");
                      }}
                      style={styles.langRow} // reuse row styling
                    >
                      <Text style={[styles.langText, selected && styles.langTextSelected]}>
                        {item}
                      </Text>

                      {selected ? <Text style={styles.check}>✓</Text> : <View style={styles.checkSpace} />}
                    </Pressable>
                  );
                }}
                ItemSeparatorComponent={() => <View style={styles.sep} />}
                style={{ maxHeight: 420 }}
              />

              <Pressable
                onPress={() => {
                  setNationalityModal(false);
                  setNationalityQuery("");
                }}
                style={({ pressed }) => [styles.sheetCloseBtn, pressed && styles.pressed]}
              >
                <Text style={styles.sheetCloseText}>{t("common.done")}</Text>
              </Pressable>
            </View>
          </View>
        </Modal>


        {/* Country Bottom Sheet */}
        <Modal transparent visible={countrySheet} animationType="slide" onRequestClose={() => setCountrySheet(false)}>
          <View style={styles.sheetOverlay}>
            <View style={styles.bottomSheet}>
              <View style={styles.sheetHandle} />
              <Text style={styles.sheetTitle}>{t("steps.selectCountry")}</Text>

              <View style={styles.searchWrap}>
                <TextInput
                  value={countryQuery}
                  onChangeText={setCountryQuery}
                  placeholder={t("common.search")}
                  placeholderTextColor={styles._muted.color as any}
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

// helpers
function passwordRules(pw: string) {
  return {
    min8: pw.length >= 8,
    upper: /[A-Z]/.test(pw),
    lower: /[a-z]/.test(pw),
    number: /\d/.test(pw),
    special: /[^A-Za-z0-9]/.test(pw),
  };
}

function RuleRow({ ok, label }: { ok: boolean; label: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginTop: 6 }}>
      <Text style={{ color: "rgba(255,255,255,0.85)", fontSize: 13 }}>{ok ? "✓" : "•"}</Text>
      <Text style={{ color: "rgba(255,255,255,0.62)", fontSize: 13 }}>{label}</Text>
    </View>
  );
}

function PasswordRulesView({ password, t }: { password: string; t: (k: string) => string }) {
  const r = passwordRules(password);
  return (
    <View style={{ marginTop: 10 }}>
      <RuleRow ok={r.min8} label={t("steps.ruleMin8")} />
      <RuleRow ok={r.upper} label={t("steps.ruleUpper")} />
      <RuleRow ok={r.lower} label={t("steps.ruleLower")} />
      <RuleRow ok={r.number} label={t("steps.ruleNumber")} />
      <RuleRow ok={r.special} label={t("steps.ruleSpecial")} />
    </View>
  );
}

function PinInput({
  value,
  onChange,
  refs,
}: {
  value: string[];
  onChange: React.Dispatch<React.SetStateAction<string[]>>;
  refs: React.MutableRefObject<Array<TextInput | null>>;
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
          onChangeText={(txt) => {
            if (txt.length > 1) handlePaste(txt);
            else setDigit(i, txt);
          }}
          onKeyPress={({ nativeEvent }) => handleKeyPress(i, nativeEvent.key)}
          keyboardType="number-pad"
          maxLength={1}
          style={{
            width: 58,
            height: 58,
            borderRadius: 10,
            backgroundColor: "rgba(255,255,255,0.06)",
            borderWidth: 1,
            borderColor: "rgba(255,255,255,0.12)",
            color: "#fff",
            fontSize: 22,
            fontWeight: "600",
            textAlign: "center",
          }}
        />
      ))}
    </View>
  );
}

function makeStyles(colors: any) {
  const bg = colors?.bg ?? "#0B0B0B";
  const card = colors?.card ?? "rgba(18,18,18,0.96)";
  const divider = colors?.divider ?? "rgba(255,255,255,0.08)";
  const primaryText = colors?.primaryTxt ?? "#FFFFFF";
  const secondaryText = colors?.secondaryTxt ?? "rgba(255,255,255,0.62)";
  const mutedText = colors?.mutedTxt ?? "rgba(255,255,255,0.45)";

  const inputBg = colors?.inputBg ?? "rgba(255,255,255,0.06)";
  const inputBorder = colors?.inputBorder ?? "rgba(255,255,255,0.12)";

  const buttonBg = colors?.buttonBg ?? "rgba(255,255,255,0.95)";
  const buttonText = colors?.buttonText ?? "#0B0B0B";
  const buttonDisabledBg = colors?.buttonDisabledBg ?? "rgba(255,255,255,0.18)";
  const buttonDisabledText = colors?.buttonDisabledText ?? "rgba(255,255,255,0.55)";

  const error = colors?.error ?? "#FF4D4D";

  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: bg, paddingTop: 22, paddingBottom: 22 },
    container: { flex: 1 },

    header: { paddingHorizontal: 18, paddingTop: 10 },
    backBtn: { width: 44, height: 44, justifyContent: "center" },
    backIcon: { width: 22, height: 22, tintColor: primaryText },

    progressTrack: { height: 2, backgroundColor: divider, borderRadius: 10, marginTop: 10 },
    progressFill: { height: 2, backgroundColor: primaryText, borderRadius: 10 },

    scroll: { flex: 1 },
    scrollContent: { paddingHorizontal: 18, paddingTop: 20 },

    h1: { color: primaryText, fontSize: 26, fontWeight: "700" },
    sub: { color: secondaryText, fontSize: 14, lineHeight: 20, marginTop: 8 },

    h1Center: { color: primaryText, fontSize: 24, fontWeight: "700", marginTop: 10, textAlign: "center" },
    subCenter: {
      color: secondaryText,
      fontSize: 13.5,
      lineHeight: 18,
      marginTop: 8,
      textAlign: "center",
      maxWidth: 320,
    },

    label: { color: secondaryText, fontSize: 14, marginTop: 16, marginBottom: 8 },

    input: {
      height: 48,
      borderRadius: 10,
      backgroundColor: inputBg,
      borderWidth: 1,
      borderColor: inputBorder,
      paddingHorizontal: 14,
      color: primaryText,
      fontSize: 16,
    },
    inputPlain: { color: primaryText, fontSize: 16, paddingHorizontal: 14, height: 48 },

    inputWithIcon: {
      height: 48,
      borderRadius: 10,
      backgroundColor: inputBg,
      borderWidth: 1,
      borderColor: inputBorder,
      paddingRight: 12,
      flexDirection: "row",
      alignItems: "center",
    },

    selectRow: {
      height: 48,
      borderRadius: 10,
      backgroundColor: inputBg,
      borderWidth: 1,
      borderColor: inputBorder,
      paddingHorizontal: 14,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    selectText: { color: primaryText, fontSize: 16 },
    selectPlaceholder: { color: mutedText },

    iconRight: { width: 18, height: 18, tintColor: secondaryText },

    twoCol: { flexDirection: "row", gap: 12, marginTop: 14 },
    choiceCard: {
      flex: 1,
      height: 52,
      borderRadius: 10,
      backgroundColor: inputBg,
      borderWidth: 1,
      borderColor: inputBorder,
      paddingHorizontal: 14,
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },
    choiceCardOn: { borderColor: "rgba(255,255,255,0.35)" },
    radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: secondaryText },
    radioOn: { borderColor: primaryText },
    choiceText: { color: primaryText, fontSize: 15 },

    infoCard: {
      marginTop: 18,
      borderRadius: 10,
      backgroundColor: "rgba(255,255,255,0.05)",
      borderWidth: 1,
      borderColor: inputBorder,
      padding: 12,
      flexDirection: "row",
      gap: 10,
    },
    infoIcon: {
      width: 18,
      height: 18,
      borderRadius: 9,
      textAlign: "center",
      color: primaryText,
      borderWidth: 1,
      borderColor: secondaryText,
      overflow: "hidden",
      fontSize: 12,
      fontWeight: "700",
      lineHeight: 18,
      marginTop: 2,
    },
    infoText: { flex: 1, color: secondaryText, fontSize: 12.5, lineHeight: 18 },

    dropdown: {
      position: "absolute",
      top: 54,
      left: 0,
      right: 0,
      borderRadius: 12,
      backgroundColor: card,
      borderWidth: 1,
      borderColor: inputBorder,
      overflow: "hidden",
      zIndex: 50,
    },
    dropdownRow: { paddingHorizontal: 14, paddingVertical: 12 },
    dropdownText: { color: secondaryText, fontSize: 14.5 },

    whiteBtn: { height: 54, borderRadius: 10, backgroundColor: buttonBg, alignItems: "center", justifyContent: "center" },
    whiteBtnText: { color: buttonText, fontSize: 16, fontWeight: "700" },

    linkBtn: { paddingVertical: 10 },
    linkBtnText: { color: secondaryText, textDecorationLine: "underline" },

    row2: { flexDirection: "row", gap: 12 },

    pinWrap: { alignItems: "center", paddingTop: 28 },
    pinImg: { width: 130, height: 130 },

    errorText: { marginTop: 14, color: error, fontSize: 13, textAlign: "center" },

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
      borderTopColor: divider,
    },

    nextBtn: { height: 54, borderRadius: 10, backgroundColor: buttonBg, alignItems: "center", justifyContent: "center" },
    nextBtnDisabled: { backgroundColor: buttonDisabledBg },
    nextBtnText: { color: buttonText, fontSize: 16, fontWeight: "700" },
    nextBtnTextDisabled: { color: buttonDisabledText },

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
      backgroundColor: card,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: inputBorder,
      padding: 16,
    },
    sheetTitle: { color: primaryText, fontSize: 20, fontWeight: "700" },
    sheetHint: { color: secondaryText, marginTop: 8, marginBottom: 10 },

    sheetInput: {
      height: 48,
      borderRadius: 10,
      backgroundColor: inputBg,
      borderWidth: 1,
      borderColor: inputBorder,
      paddingHorizontal: 14,
      color: primaryText,
      fontSize: 16,
      marginBottom: 12,
    },

    sheetRow: { paddingVertical: 14 },
    sheetRowText: { color: primaryText, fontSize: 15 },
    sheetSep: { height: 1, backgroundColor: divider },

    sheetOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.35)", justifyContent: "flex-end" },
    bottomSheet: {
      // backgroundColor: card,
      backgroundColor: "rgba(0,0,0,0.95)",
      borderTopLeftRadius: 18,
      borderTopRightRadius: 18,
      paddingHorizontal: 16,
      paddingTop: 10,
      paddingBottom: 18,
      borderWidth: 1,
      borderColor: inputBorder,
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
      backgroundColor: inputBg,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: inputBorder,
      paddingHorizontal: 12,
      height: 44,
      justifyContent: "center",
      marginTop: 12,
      marginBottom: 10,
    },
    searchInput: { color: primaryText, fontSize: 15 },

    pinSuccessWrap: { flex: 1, alignItems: "center", paddingTop: 60 },
    pinSuccessImg: { width: 180, height: 180, marginBottom: 24 },
    pinSuccessTitle: { color: primaryText, fontSize: 28, fontWeight: "700", textAlign: "center" },
    pinSuccessSub: { marginTop: 10, color: secondaryText, fontSize: 14, textAlign: "center" },

    // --- DOB sheet (calendar) ---
    dobSheet: {
      backgroundColor: "rgba(15,15,15,0.98)",
      borderTopLeftRadius: 18,
      borderTopRightRadius: 18,
      paddingHorizontal: 16,
      paddingTop: 10,
      paddingBottom: 18,
      borderWidth: 1,
      borderColor: colors.inputBorder,
    },
    dobHandle: {
      alignSelf: "center",
      width: 46,
      height: 5,
      borderRadius: 3,
      backgroundColor: "rgba(255,255,255,0.18)",
      marginBottom: 12,
    },
    dobTitle: { color: "#fff", fontSize: 22, fontWeight: "700", marginBottom: 14 },
    dobRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 10,
    },
    dobLabel: { color: "rgba(255,255,255,0.70)", fontSize: 14 },
    dobPill: {
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 10,
      backgroundColor: "rgba(255,255,255,0.10)",
      borderWidth: 1,
      borderColor: "rgba(255,255,255,0.08)",
    },
    dobPillText: { color: "rgba(255,255,255,0.92)", fontWeight: "600" },
    dobActions: { flexDirection: "row", gap: 12, marginTop: 14 },
    dobBtnGhost: {
      flex: 1,
      height: 54,
      borderRadius: 12,
      backgroundColor: "rgba(255,255,255,0.12)",
      alignItems: "center",
      justifyContent: "center",
    },
    dobBtnGhostText: { color: "rgba(255,255,255,0.85)", fontWeight: "700", fontSize: 16 },
    dobBtnPrimary: {
      flex: 1,
      height: 54,
      borderRadius: 12,
      backgroundColor: "#FFFFFF",
      alignItems: "center",
      justifyContent: "center",
    },
    dobBtnPrimaryText: { color: "#0B0B0B", fontWeight: "800", fontSize: 16 },

    // --- reuse rows like language picker ---
    langRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingVertical: 14,
    },
    langText: { color: "rgba(255,255,255,0.85)", fontSize: 16 },
    langTextSelected: { color: "#FFFFFF", fontWeight: "700" },
    check: { color: "#FFFFFF", fontSize: 18, fontWeight: "800" },
    checkSpace: { width: 18, height: 18 },
    sep: { height: 1, backgroundColor: "rgba(255,255,255,0.06)" },
    sheetCloseBtn: {
      height: 46,
      borderRadius: 10,
      backgroundColor: "rgba(255,255,255,0.10)",
      alignItems: "center",
      justifyContent: "center",
      marginTop: 10,
    },
    sheetCloseText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700" },
    pressed: { opacity: 0.9 },

    // --- PEP cards like screenshot ---
    pepRow: { flexDirection: "row", gap: 12, marginTop: 14 },
    pepCard: {
      flex: 1,
      height: 52,
      borderRadius: 12,
      backgroundColor: "rgba(255,255,255,0.06)",
      borderWidth: 1,
      borderColor: "rgba(255,255,255,0.10)",
      paddingHorizontal: 14,
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },
    pepCardOn: {
      borderColor: "rgba(255,255,255,0.28)",
      backgroundColor: "rgba(255,255,255,0.08)",
    },
    pepRadio: {
      width: 20,
      height: 20,
      borderRadius: 10,
      borderWidth: 2,
      borderColor: "rgba(255,255,255,0.45)",
    },
    pepRadioOn: {
      borderColor: "#FFFFFF",
      backgroundColor: "rgba(255,255,255,0.10)",
    },
    pepText: { color: "#FFFFFF", fontSize: 15, fontWeight: "600" },


    // used for placeholderTextColor extraction
    _muted: { color: mutedText },
  });
}
