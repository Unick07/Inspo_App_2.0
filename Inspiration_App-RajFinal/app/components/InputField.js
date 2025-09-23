// app/components/InputField.js
import { StyleSheet, Text, TextInput, View, Platform } from "react-native"; // Ensure Platform is imported

export default function InputField({
  label,
  placeholder,
  keyboardType = "default",
  style, // This is for the main container
  value,
  onChangeText,
  secureTextEntry = false, // Though not typical for a generic InputField, kept for flexibility
  error,
  isFocused, // For focus styling, handled by parent screen
  onFocus,
  onBlur,
  // Style props for theming
  labelStyle,
  inputStyle,
  placeholderTextColor,
  errorTextStyle,
  returnKeyType, // Added missing common TextInput prop
  autoCapitalize, // Added missing common TextInput prop
  onSubmitEditing, // Added missing common TextInput prop
  editable, // Added missing common TextInput prop
}) {
  return (
    <View style={[styles.container, style]}>
      {label && <Text style={[styles.label, labelStyle]}>{label}</Text>}
      <TextInput
        placeholder={placeholder}
        keyboardType={keyboardType}
        style={[
          styles.input, // Base input style
          inputStyle, // Custom input style from props (e.g., for theming)
          error && styles.errorInput, // Error border style (can be overridden by inputStyle if it also sets borderColor)
          isFocused && styles.focusedInput, // Focus border style (can be overridden by inputStyle)
        ]}
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={secureTextEntry}
        onFocus={onFocus}
        onBlur={onBlur}
        placeholderTextColor={placeholderTextColor || styles.placeholder.color} // Use prop or default
        returnKeyType={returnKeyType}
        autoCapitalize={autoCapitalize || "sentences"} // Default to 'sentences' if not provided
        onSubmitEditing={onSubmitEditing}
        editable={editable}
      />
      {error && errorTextStyle !== null ? ( // Check if errorTextStyle is explicitly null to hide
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
    marginBottom: 6, // Slightly more space
    marginLeft: 3,
    fontSize: 14,
    fontWeight: "500", // Medium weight for label
    color: "#4A5568", // Default: Slate Gray (will be overridden by prop)
  },
  input: {
    borderWidth: 1,
    paddingHorizontal: 16, // Slightly more horizontal padding
    paddingVertical: Platform.OS === "ios" ? 14 : 12, // Adjusted vertical padding
    borderRadius: 10, // Slightly more rounded
    backgroundColor: "#FFFFFF",
    borderColor: "#CBD5E0", // Default: Light Slate Gray border
    fontSize: 16,
    color: "#2D3748", // Default: Darker Slate Gray text
  },
  placeholder: {
    // Default placeholder color (used if placeholderTextColor prop isn't passed)
    color: "#A0AEC0", // Medium Slate Gray
  },
  errorInput: {
    borderColor: "#E53E3E", // Default: Red-500 for error
  },
  focusedInput: {
    borderColor: "#3182CE", // Default: Blue-500 for focus (adjust to your theme)
    // You might also want a shadow on focus for iOS
    // shadowColor: "#3182CE",
    // shadowOffset: { width: 0, height: 0 },
    // shadowOpacity: 0.3,
    // shadowRadius: 3,
    // elevation: 1, // For Android shadow (subtle)
  },
  errorContainer: {
    marginTop: 6, // Consistent spacing
    marginLeft: 3, // Align with label indent
  },
  errorText: {
    color: "#C53030", // Default: Red-600 for error text
    fontSize: 13, // Slightly larger error text
  },
});
