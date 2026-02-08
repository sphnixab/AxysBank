import React, { useMemo, useRef, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../../../app/navigation/RootNavigator";
import { useI18n } from "../../../app/providers/I18nProvider";
import { useTheme } from "../../shared/theme/ThemeProvider";
import * as Pin from "../../../lib/pin";

import {
    Image,
    KeyboardAvoidingView,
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
const PinImage = require("../../../../assets/images/PinImage.png");
const PinSuccessIcon = require("../../../../assets/images/PinSuccessIcon.png");

type Step = 4 | 5 | 6;
const TOTAL_LOCAL_STEPS = 3; // only these 3 steps

export default function RegisterPinScreen() {
    const { t } = useI18n();
    const { colors } = useTheme();
    const styles = useMemo(() => makeStyles(colors), [colors]);

    const navigation =
        useNavigation<NativeStackNavigationProp<RootStackParamList>>();

    const [step, setStep] = useState<Step>(4);

    // PIN state
    const [pin, setPinDigits] = useState<string[]>(["", "", "", ""]);
    const [pin2, setPin2Digits] = useState<string[]>(["", "", "", ""]);
    const pinRefs = useRef<Array<TextInput | null>>([]);
    const pin2Refs = useRef<Array<TextInput | null>>([]);
    const [pinError, setPinError] = useState<string>("");

    const progressPct = useMemo(() => {
        const idx = step === 4 ? 0 : step === 5 ? 1 : 2;
        return (idx + 1) / TOTAL_LOCAL_STEPS;
    }, [step]);

    const canNext = useMemo(() => {
        if (step === 4) return pin.join("").length === 4;
        if (step === 5) return pin2.join("").length === 4;
        if (step === 6) return true;
        return false;
    }, [step, pin, pin2]);

    const onBack = () => {
        if (step === 4) {
            // if they came here from splash, going back to login is confusing.
            // Better: go Welcome (or just disable back).
            navigation.replace("Welcome");
            return;
        }
        if (step === 5) setStep(4);
        if (step === 6) setStep(5);
    };

    const onNext = async () => {
        // Step 5: Confirm PIN -> if matches, go to success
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

        // Step 6: Save PIN -> continue
        if (step === 6) {
            const pinString = pin.join("");
            await Pin.setPin(pinString);
            navigation.replace("SetupBiometrics");
            return;
        }

        // Step 4 -> step 5
        if (step === 4) {
            setPinError("");
            setPin2Digits(["", "", "", ""]);
            setTimeout(() => pin2Refs.current[0]?.focus?.(), 0);
            setStep(5);
            return;
        }
    };

    return (
        <SafeAreaView style={styles.safe}>
            <KeyboardAvoidingView
                style={styles.container}
                behavior={Platform.OS === "ios" ? "padding" : undefined}
            >
                {/* Header */}
                <View style={styles.header}>
                    {step !== 4 &&
                        <Pressable onPress={onBack} hitSlop={12} style={styles.backBtn}>
                            <Image source={BackIcon} style={styles.backIcon} />
                        </Pressable>
                    }

                    <View style={styles.progressTrack}>
                        <View
                            style={[styles.progressFill, { width: `${progressPct * 100}%` }]}
                        />
                    </View>
                </View>

                {/* Content */}
                <ScrollView
                    style={styles.scroll}
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                >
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
                            <Image
                                source={PinSuccessIcon}
                                style={styles.pinSuccessImg}
                                resizeMode="contain"
                            />
                            <Text style={styles.pinSuccessTitle}>{t("steps.pinSuccessTitle")}</Text>
                            <Text style={styles.pinSuccessSub}>{t("steps.pinSuccessSubtitle")}</Text>
                        </View>
                    )}

                    <View style={{ height: 110 }} />
                </ScrollView>

                {/* Bottom Next Button */}
                <View style={styles.bottomBar}>
                    <Pressable
                        disabled={!canNext}
                        onPress={onNext}
                        style={[styles.nextBtn, !canNext && styles.nextBtnDisabled]}
                    >
                        <Text
                            style={[styles.nextBtnText, !canNext && styles.nextBtnTextDisabled]}
                        >
                            {step === 6 ? t("common.continue") : t("common.next")}
                        </Text>
                    </Pressable>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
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
    const divider = colors?.divider ?? "rgba(255,255,255,0.08)";
    const primaryText = colors?.primaryTxt ?? "#FFFFFF";
    const secondaryText = colors?.secondaryTxt ?? "rgba(255,255,255,0.62)";

    const inputBg = colors?.inputBg ?? "rgba(255,255,255,0.06)";
    const inputBorder = colors?.inputBorder ?? "rgba(255,255,255,0.12)";

    const buttonBg = colors?.buttonBg ?? "rgba(255,255,255,0.95)";
    const buttonText = colors?.buttonText ?? "#0B0B0B";
    const buttonDisabledBg = colors?.buttonDisabledBg ?? "rgba(255,255,255,0.18)";
    const buttonDisabledText =
        colors?.buttonDisabledText ?? "rgba(255,255,255,0.55)";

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

        h1Center: { color: primaryText, fontSize: 24, fontWeight: "700", marginTop: 10, textAlign: "center" },
        subCenter: {
            color: secondaryText,
            fontSize: 13.5,
            lineHeight: 18,
            marginTop: 8,
            textAlign: "center",
            maxWidth: 320,
            alignSelf: "center",
        },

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

        pinSuccessWrap: { flex: 1, alignItems: "center", paddingTop: 60 },
        pinSuccessImg: { width: 180, height: 180, marginBottom: 24 },
        pinSuccessTitle: { color: primaryText, fontSize: 28, fontWeight: "700", textAlign: "center" },
        pinSuccessSub: { marginTop: 10, color: secondaryText, fontSize: 14, textAlign: "center" },
    });
}
