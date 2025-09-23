// app/components/PasswordInput.js
import React, { useState } from "react"; // Renamed React's useState to avoid conflict
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  TouchableOpacity,
  Image,
  Platform,
} from "react-native";

// --- Placeholder for icons - REPLACE WITH YOUR ACTUAL ICONS ---
// Example:
// const EyeVisibleIcon = require('../assets/eye-visible.png');
// const EyeHiddenIcon = require('../assets/eye-hidden.png');
// For this example, I'll use text Show/Hide

export default function PasswordInput({
  label,
  placeholder,
  password, // Current password value
  setPassword, // Function to update password value
  error,
  // Style props for theming
  style, // For the main container
  labelStyle,
  inputStyle, // This will apply to the View wrapping the TextInput
  textInputStyle, // Specific style for the TextInput element itself if needed
  placeholderTextColor,
  errorTextStyle,
  iconColor, // For the visibility toggle icon
  // Other common TextInput props
  returnKeyType,
  onSubmitEditing,
  onFocus, // Pass through focus/blur if needed for parent state
  onBlur, // Pass through focus/blur if needed for parent state
  isFocused, // If parent tracks focus for this component
  editable,
}) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  return (
    <View style={[styles.container, style]}>
      {label && <Text style={[styles.label, labelStyle]}>{label}</Text>}
      <View
        style={[
          styles.inputRow,
          inputStyle, // Apply custom background/border to the row
          error && styles.errorInputRow,
          isFocused && styles.focusedInputRow,
        ]}
      >
        <TextInput
          placeholder={placeholder}
          style={[styles.textInputInRow, textInputStyle]} // Style for the TextInput element
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!isPasswordVisible}
          placeholderTextColor={
            placeholderTextColor || styles.placeholder.color
          }
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          onFocus={onFocus}
          onBlur={onBlur}
          autoCapitalize="none"
          editable={editable}
        />
        <TouchableOpacity
          onPress={() => setIsPasswordVisible(!isPasswordVisible)}
          style={styles.eyeIconContainer}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} // Increase touch area
        >
          {/* REPLACE WITH YOUR ICON LOGIC */}
          <Text style={{ color: iconColor || "#A0AEC0", fontSize: 14 }}>
            {isPasswordVisible ? "Hide" : "Show"}
          </Text>
          {/* Example with Image:
          <Image
            source={isPasswordVisible ? EyeVisibleIcon : EyeHiddenIcon}
            style={[styles.eyeIcon, { tintColor: iconColor || '#A0AEC0' }]}
          />
          */}
        </TouchableOpacity>
      </View>
      {error && errorTextStyle !== null ? (
        <View style={styles.errorContainer}>
          <Text style={[styles.errorText, errorTextStyle]}>{error}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
  },
  label: {
    marginBottom: 6,
    marginLeft: 3,
    fontSize: 14,
    fontWeight: "500",
    color: "#4A5568",
  },
  inputRow: {
    // View that wraps TextInput and Icon
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    borderColor: "#CBD5E0",
    paddingHorizontal: 16, // Padding is on the row
  },
  textInputInRow: {
    // Style for the actual TextInput element
    flex: 1, // Takes up available space
    paddingVertical: Platform.OS === "ios" ? 14 : 12,
    // No horizontal padding here, it's on inputRow
    // No border, background, borderRadius here, it's on inputRow
    fontSize: 16,
    color: "#2D3748",
  },
  placeholder: {
    color: "#A0AEC0",
  },
  eyeIconContainer: {
    paddingLeft: 10, // Space between text input and icon
    justifyContent: "center",
    alignItems: "center",
  },
  eyeIcon: {
    // If using Image for icon
    width: 22,
    height: 22,
    resizeMode: "contain",
  },
  errorInputRow: {
    // Error style for the inputRow
    borderColor: "#E53E3E",
  },
  focusedInputRow: {
    // Focus style for the inputRow
    borderColor: "#3182CE",
    // shadowColor: "#3182CE",
    // shadowOffset: { width: 0, height: 0 },
    // shadowOpacity: 0.3,
    // shadowRadius: 3,
    // elevation: 1,
  },
  errorContainer: {
    marginTop: 6,
    marginLeft: 3,
  },
  errorText: {
    color: "#C53030",
    fontSize: 13,
  },
});
