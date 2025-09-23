// --- app/components/SocialButtons.js ---
import { StyleSheet, TouchableOpacity, View, Image } from "react-native";
import React from "react";

// Import PNG files
// import Apple from "../assets/apple.png"; // No longer needed
// import Facebook from "../assets/facebook.png"; // No longer needed
import Google from "../assets/google.png"; // Make sure path is correct relative to this file

// --- Accept props: onGooglePress, disabled ---
// Removed onFacebookPress and onApplePress from props
export default function SocialButtons({ onGooglePress, disabled }) {
  // Default handler for Google if one isn't provided (optional, though LoginScreen always provides it)
  const handleGoogle =
    onGooglePress || (() => alert("Google SSO handler not provided"));
  // Removed handleFacebook and handleApple

  return (
    <View style={styles.container}>
      {/* Google Button - Use the passed onGooglePress prop */}
      <TouchableOpacity
        onPress={handleGoogle} // Use the handler passed via props
        style={[styles.button, disabled && styles.disabledButton]} // Apply disabled style
        disabled={disabled} // Pass disabled state
      >
        <Image source={Google} style={styles.icon} />
      </TouchableOpacity>

      {/* Facebook Button - REMOVED */}
      {/* Apple Button - REMOVED */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "center", // This will center the single Google button
    alignItems: "center",
    // gap: 30, // No longer needed as there's only one button, but can be kept if you plan to add more later
  },
  button: {
    padding: 10,
    opacity: 1, // Default opacity
  },
  disabledButton: {
    // Style for when button is disabled
    opacity: 0.5, // Make it look faded
  },
  icon: {
    width: 40,
    height: 40,
    resizeMode: "contain", // Good practice for icons
  },
});
