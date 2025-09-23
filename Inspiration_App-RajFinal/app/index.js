// OnboardingScreen.tsx (assuming this is the filename, adjust if it's index.tsx or similar)

import React from "react";
import {
  ImageBackground, // Changed from Image
  StyleSheet,
  View,
  Dimensions,
  SafeAreaView,
  Text, // Added for potential text overlay
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import CustomButton from "./components/CustomButton"; // Ensure this path is correct
import { LinearGradient } from "expo-linear-gradient"; // Import LinearGradient

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

export default function OnboardingScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea}>
      <ImageBackground
        source={require("./assets/img.png")} // Your background image
        style={styles.backgroundImage}
        resizeMode="cover"
      >
        {/* Optional: Add a subtle dark overlay for better text contrast if needed */}
        {/* <View style={styles.overlay} /> */}

        <View style={styles.contentContainer}>
          {/* Welcome Text Area (Optional but good for visual appeal) */}
          <View style={styles.textContainer}>
            <Text style={styles.title}>Welcome!</Text>
            <Text style={styles.subtitle}>
              Discover amazing quotes and share your inspiration.
            </Text>
          </View>

          {/* Gradient overlay at the bottom to make buttons stand out */}
          <LinearGradient
            colors={["transparent", "rgba(0,0,0,0.4)", "rgba(0,0,0,0.7)"]} // Fades from transparent to dark
            style={styles.bottomGradient}
          />

          {/* Button Row - now positioned absolutely at the bottom */}
          <View style={styles.buttonRow}>
            <View style={styles.buttonWrapper}>
              <CustomButton
                title="Register"
                onPress={() => router.push("/pages/RegisterScreen")}
                styleType="secondary" // Ensure this style contrasts well
              />
            </View>
            <View style={styles.buttonWrapper}>
              <CustomButton
                title="Login"
                onPress={() => router.push("/pages/LoginScreen")}
                styleType="primary" // Ensure this style contrasts well
              />
            </View>
          </View>
        </View>
      </ImageBackground>
    </SafeAreaView>
  );
}

// --- Styles ---
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#000", // Fallback background, image should cover
  },
  backgroundImage: {
    flex: 1, // ImageBackground fills the SafeAreaView
    justifyContent: "flex-end", // Pushes content (text and buttons) towards bottom by default
  },
  // Optional overlay for better text contrast on busy images
  // overlay: {
  //   ...StyleSheet.absoluteFillObject, // Covers the entire ImageBackground
  //   backgroundColor: 'rgba(0, 0, 0, 0.3)', // Adjust opacity as needed
  // },
  contentContainer: {
    flex: 1, // Takes up all space within ImageBackground
    justifyContent: "space-between", // Distributes space between text and buttons
    paddingHorizontal: 25,
    paddingBottom: Platform.OS === "ios" ? 30 : 40, // More padding at the bottom for buttons
    paddingTop: screenHeight * 0.15, // Start text content a bit down from the top
  },
  textContainer: {
    alignItems: "center", // Center text horizontally
    marginBottom: 40, // Space below text block
    // backgroundColor: 'rgba(0,0,0,0.1)', // For debugging layout
  },
  title: {
    fontSize: 42,
    fontWeight: "bold",
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: 15,
    textShadowColor: "rgba(0, 0, 0, 0.5)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  subtitle: {
    fontSize: 18,
    color: "rgba(255, 255, 255, 0.9)",
    textAlign: "center",
    lineHeight: 26,
    paddingHorizontal: 20, // Keep subtitle from being too wide
    textShadowColor: "rgba(0, 0, 0, 0.3)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  bottomGradient: {
    // Gradient to make buttons stand out from background
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: screenHeight * 0.4, // Covers roughly the bottom 40% of the screen
    zIndex: 1, // Ensures it's behind the buttons but above the main content if any
  },
  buttonRow: {
    flexDirection: "row",
    width: "100%",
    gap: 15, // Space between buttons
    zIndex: 2, // Ensure buttons are above the bottomGradient
    paddingHorizontal: 5, // Slight padding if buttons are edge to edge
    // Positioned by the parent's paddingBottom and its own content
  },
  buttonWrapper: {
    flex: 1,
  },
});
