import React from "react";
import {
  Pressable,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from "react-native";
import { useTheme } from "../../shared/theme/ThemeProvider";

type Variant = "primary" | "secondary" | "danger" | "ghost";

type Props = {
  title: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  accessibilityLabel?: string;
};

export default function CommonButton({
  title,
  onPress,
  variant = "primary",
  disabled = false,
  style,
  textStyle,
  accessibilityLabel,
}: Props) {
  const { colors } = useTheme(); // ← From your colors.ts via ThemeProvider

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        getVariantContainer(variant, colors),
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      <Text
        style={[
          styles.textBase,
          getVariantText(variant, colors),
          textStyle,
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 48,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  textBase: {
    fontSize: 16,
    fontWeight: "400",
    lineHeight: 20,
  },
  pressed: {
    opacity: 0.9,
  },
  disabled: {
    opacity: 0.5,
  },
});

function getVariantContainer(variant: Variant, colors: any) {
  switch (variant) {
    case "primary":
      return {
        backgroundColor: colors.primaryBtnBg,
      };

    case "secondary":
      return {
        backgroundColor: colors.secondaryBtnBg,
        borderWidth: 1,
        borderColor: colors.border,
      };

    case "danger":
      return {
        backgroundColor: colors.danger,
      };

    case "ghost":
      return {
        backgroundColor: "transparent",
      };

    default:
      return {};
  }
}

function getVariantText(variant: Variant, colors: any) {
  switch (variant) {
    case "primary":
      return {
        color: colors.primaryBtnText,
      };

    case "secondary":
      return {
        color: colors.secondaryBtnText,
      };

    case "danger":
      return {
        color: "#FFFFFF",
      };

    case "ghost":
      return {
        color: colors.text,
      };

    default:
      return {};
  }
}
