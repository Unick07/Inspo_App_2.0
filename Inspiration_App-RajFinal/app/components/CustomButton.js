// components/CustomButton.js

import {
  StyleSheet,
  Text,
  TouchableOpacity,
  Dimensions,
  ViewPropTypes, // Keep for compatibility, though deprecated in newer RN
  TextPropTypes, // Keep for compatibility
  ActivityIndicator, // <-- Import ActivityIndicator
} from "react-native";
import React from "react";
import PropTypes from "prop-types"; // Keep PropTypes for JS version

const { width: screenWidth } = Dimensions.get("window");

export default function CustomButton({
  title,
  onPress,
  styleType = "primary",
  width,
  style,
  textStyle,
  backgroundColor,
  // --- Add new props with defaults ---
  disabled = false,
  isLoading = false,
  // --- End new props ---
}) {
  // Determine if the button should be functionally disabled
  const isDisabled = disabled || isLoading;

  // --- Build Style Array ---
  const buttonStyle = [styles.button]; // Start with base

  // Add type-specific style
  buttonStyle.push(styleType === "primary" ? styles.primary : styles.secondary);

  // Apply width ONLY if explicitly passed
  if (width !== undefined) {
    buttonStyle.push({ width });
  }

  // Apply specific background if passed (overrides type style bg)
  if (backgroundColor) {
    buttonStyle.push({ backgroundColor });
  }

  // --- Apply disabled style ---
  if (isDisabled) {
    buttonStyle.push(styles.disabledButton); // Add disabled appearance
  }
  // --- End disabled style ---

  // Apply external styles last (allowing overrides)
  if (style) {
    buttonStyle.push(style);
  }
  // --- End Button Style Array ---

  // --- Build Text Style Array ---
  const textStyles = [
    styleType === "primary" ? styles.primaryText : styles.secondaryText,
  ];
  // --- Apply disabled text style (optional) ---
  // if (isDisabled) {
  //   textStyles.push(styles.disabledText); // Uncomment if you define disabledText style
  // }
  // --- End disabled text style ---

  // Apply external text styles last
  if (textStyle) {
    textStyles.push(textStyle);
  }
  // --- End Text Style Array ---

  return (
    <TouchableOpacity
      activeOpacity={isDisabled ? 1 : 0.8} // No feedback if disabled, otherwise use 0.8
      accessible={true}
      accessibilityLabel={title}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }} // Announce disabled state
      style={buttonStyle}
      onPress={onPress}
      // --- Pass disabled state ---
      disabled={isDisabled} // Prevent onPress if disabled or loading
      // --- End disabled state ---
    >
      {/* --- Conditionally render loading indicator or text --- */}
      {isLoading ? (
        <ActivityIndicator
          size="small"
          color={styleType === "primary" ? "#fff" : "#F69248"}
        />
      ) : (
        <Text style={textStyles}>{title}</Text>
      )}
      {/* --- End conditional rendering --- */}
    </TouchableOpacity>
  );
}

// --- PropTypes for Validation ---
CustomButton.propTypes = {
  title: PropTypes.string.isRequired,
  onPress: PropTypes.func.isRequired,
  styleType: PropTypes.oneOf(["primary", "secondary"]),
  width: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  style: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
  textStyle: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
  backgroundColor: PropTypes.string,
  // --- Add PropTypes for new props ---
  disabled: PropTypes.bool,
  isLoading: PropTypes.bool,
  // --- End new PropTypes ---
};
// --- End PropTypes ---

const styles = StyleSheet.create({
  button: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 10,
    minHeight: 48, // Add min height to prevent size change when indicator shows
  },
  primary: {
    backgroundColor: "#F69248",
  },
  primaryText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  secondary: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#F69248",
  },
  secondaryText: {
    color: "#F69248",
    fontSize: 16,
    fontWeight: "bold",
  },
  // --- Style for disabled state ---
  disabledButton: {
    opacity: 0.5, // Fade the button when disabled or loading
  },
  // Optional: Style for text when disabled
  // disabledText: {
  //   color: '#a0a0a0',
  // }
});
