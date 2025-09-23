// app/pages/RegisterScreen.js
import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  Dimensions,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Image,
  ImageBackground, // Added
  StatusBar, // Added
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context"; // Added
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native"; // Added
import auth from "@react-native-firebase/auth";
// Removed LinearGradient as we are using ImageBackground

import CustomButton from "../components/CustomButton";
import InputField from "../components/InputField";
import PasswordInput from "../components/PasswordInput";

const { width: screenWidth } = Dimensions.get("window");

// --- DEFINE THE PATH TO YOUR BACKGROUND IMAGE ---
const backgroundImageSource = require("../assets/background3.jpg"); // Use the same background image

export default function RegisterScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets(); // Hook to get safe area insets
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // --- Handle Status Bar style when screen is focused ---
  useFocusEffect(
    React.useCallback(() => {
      StatusBar.setBarStyle("light-content");
      if (Platform.OS === "android") {
        StatusBar.setBackgroundColor("transparent");
        StatusBar.setTranslucent(true);
      }
      // Optional: Cleanup function to reset status bar on blur
      // return () => {
      //   StatusBar.setBarStyle('default');
      //   if (Platform.OS === 'android') {
      //     StatusBar.setBackgroundColor('#FFFFFF'); // Or your app's default
      //     StatusBar.setTranslucent(false);
      //   }
      // };
    }, [])
  );

  // --- Validation ---
  const validateForm = () => {
    let currentErrors = {};
    let isValid = true;
    if (!firstName.trim()) {
      currentErrors.firstName = "First name is required";
      isValid = false;
    }
    if (!lastName.trim()) {
      currentErrors.lastName = "Last name is required";
      isValid = false;
    }
    if (!email.trim()) {
      currentErrors.email = "Email is required";
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      currentErrors.email = "Enter a valid email";
      isValid = false;
    }
    if (!password) {
      currentErrors.password = "Password is required";
      isValid = false;
    } else {
      let complexityIssues = [];
      if (password.length < 8) complexityIssues.push("8+ chars");
      if (!/[A-Z]/.test(password)) complexityIssues.push("uppercase");
      if (!/[a-z]/.test(password)) complexityIssues.push("lowercase");
      if (!/[0-9]/.test(password)) complexityIssues.push("number");
      if (!/[!@#$%^&*(),.?":{}|<>]/.test(password))
        complexityIssues.push("symbol");
      if (complexityIssues.length > 0) {
        currentErrors.password = "Requires " + complexityIssues.join(", ");
        isValid = false;
      }
    }
    if (!confirmPassword) {
      currentErrors.confirmPassword = "Please confirm password";
      isValid = false;
    } else if (
      password &&
      !currentErrors.password &&
      password !== confirmPassword
    ) {
      currentErrors.confirmPassword = "Passwords do not match";
      isValid = false;
    }
    setErrors(currentErrors);
    return isValid;
  };

  // --- Clear Error for a Field ---
  const clearError = (fieldName) => {
    if (errors[fieldName]) {
      setErrors((prev) => ({ ...prev, [fieldName]: "" }));
    }
  };

  // --- Registration Handler ---
  const handleRegister = async () => {
    if (!validateForm()) {
      console.log("Validation Failed:", errors);
      return;
    }
    setLoading(true);
    try {
      const userCredential = await auth().createUserWithEmailAndPassword(
        email.trim(),
        password
      );
      const user = userCredential.user;
      if (user) {
        try {
          await user.updateProfile({
            displayName: `${firstName.trim()} ${lastName.trim()}`,
          });
        } catch (profileError) {
          console.warn("Could not update profile:", profileError);
        }
        try {
          await user.sendEmailVerification();
          await auth().signOut();
          Alert.alert(
            "Registration Successful",
            "Account created! Please check your email for a verification link to login.",
            [
              {
                text: "OK",
                onPress: () => router.replace("/pages/LoginScreen"),
              },
            ]
          );
        } catch (verificationError) {
          console.error("Error sending verification email:", verificationError);
          Alert.alert(
            "Account Created, Verification Email Failed",
            "Your account was created, but we couldn't send the verification email. Please try logging in later to resend it if needed.",
            [
              {
                text: "OK",
                onPress: async () => {
                  try {
                    await auth().signOut();
                  } catch (e) {}
                  router.replace("/pages/LoginScreen");
                },
              },
            ]
          );
        }
      } else {
        throw new Error("User object not found after creation.");
      }
    } catch (firebaseError) {
      console.error(
        "Registration Firebase Error:",
        firebaseError.code,
        firebaseError.message
      );
      let message = "Registration failed. Please try again.";
      if (firebaseError.code === "auth/email-already-in-use") {
        message = "This email address is already registered.";
        setErrors((prev) => ({ ...prev, email: message }));
      } else if (firebaseError.code === "auth/invalid-email") {
        message = "Please enter a valid email address.";
        setErrors((prev) => ({ ...prev, email: message }));
      } else if (firebaseError.code === "auth/weak-password") {
        message = "Password is too weak. " + (errors.password || "");
        setErrors((prev) => ({ ...prev, password: message }));
      }
      Alert.alert("Registration Failed", message);
    } finally {
      setLoading(false);
    }
  };

  // Define shared input style props for dark theme (same as LoginScreen)
  const darkThemeInputProps = {
    labelStyle: { color: "#FFFFFF" },
    inputStyle: {
      backgroundColor: "rgba(0,0,0,0.35)",
      borderColor: "rgba(255,255,255,0.6)",
      color: "#FFFFFF",
    },
    textInputStyle: { color: "#FFFFFF" }, // For text typed into input
    placeholderTextColor: "rgba(255, 255, 255, 0.8)",
    errorTextStyle: { color: "#FFAB91" },
  };

  return (
    <ImageBackground
      source={backgroundImageSource}
      style={styles.backgroundImage}
      resizeMode="cover"
      blurRadius={Platform.OS === "ios" ? 10 : 5}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardAvoiding}
      >
        {router.canGoBack() && (
          <TouchableOpacity
            style={[
              styles.backButtonContainer,
              { top: insets.top + (Platform.OS === "ios" ? 10 : 15) },
            ]}
            onPress={() => router.back()}
          >
            <Image
              source={require("../assets/back.png")} // Ensure path is correct
              style={styles.backButtonIcon}
            />
          </TouchableOpacity>
        )}
        <ScrollView
          contentContainerStyle={[
            styles.scrollViewContent,
            { paddingTop: insets.top + 70, paddingBottom: insets.bottom + 20 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* No logo on RegisterScreen, per original structure */}
          <Text style={styles.header}>Create Your Account</Text>
          <Text style={styles.subHeader}>Join us and start your journey!</Text>

          <View style={styles.formContainer}>
            <View style={styles.nameRow}>
              <View style={styles.nameInputColumnLeft}>
                <InputField
                  label="First Name"
                  placeholder="Your first name"
                  value={firstName}
                  onChangeText={(t) => {
                    setFirstName(t);
                    clearError("firstName");
                  }}
                  error={errors.firstName}
                  autoCapitalize="words"
                  returnKeyType="next"
                  {...darkThemeInputProps}
                />
              </View>
              <View style={styles.nameInputColumnRight}>
                <InputField
                  label="Last Name"
                  placeholder="Your last name"
                  value={lastName}
                  onChangeText={(t) => {
                    setLastName(t);
                    clearError("lastName");
                  }}
                  error={errors.lastName}
                  autoCapitalize="words"
                  returnKeyType="next"
                  {...darkThemeInputProps}
                />
              </View>
            </View>

            <InputField
              label="Email Address"
              placeholder="you@example.com"
              value={email}
              onChangeText={(t) => {
                setEmail(t.trim());
                clearError("email");
              }}
              error={errors.email}
              keyboardType="email-address"
              autoCapitalize="none"
              containerStyle={styles.inputContainer}
              returnKeyType="next"
              {...darkThemeInputProps}
            />
            <PasswordInput
              label="Password"
              placeholder="Create a strong password"
              password={password}
              setPassword={(t) => {
                setPassword(t);
                clearError("password");
                clearError("confirmPassword");
              }}
              error={errors.password}
              containerStyle={styles.inputContainer}
              returnKeyType="next"
              showStrengthIndicator
              {...darkThemeInputProps}
              iconColor="#FFFFFF"
            />
            <PasswordInput
              label="Confirm Password"
              placeholder="Re-enter your password"
              password={confirmPassword}
              setPassword={(t) => {
                setConfirmPassword(t);
                clearError("confirmPassword");
              }}
              error={errors.confirmPassword}
              containerStyle={styles.inputContainer}
              returnKeyType="done"
              onSubmitEditing={handleRegister}
              {...darkThemeInputProps}
              iconColor="#FFFFFF"
            />

            <CustomButton
              title={loading ? "Creating Account..." : "Create Account"}
              onPress={handleRegister}
              styleType="primary" // Ensure this looks good on the dark/image bg
              disabled={loading}
              style={styles.registerButton}
            />

            {loading && (
              <ActivityIndicator
                size="large"
                color="#FFFFFF" // White indicator
                style={styles.loadingIndicator}
              />
            )}

            <Text style={styles.termsText}>
              By creating an account, you agree to our{" "}
              <Text
                style={styles.linkText}
                onPress={() => {
                  /* Navigate to Terms */
                }}
              >
                Terms of Service
              </Text>{" "}
              and{" "}
              <Text
                style={styles.linkText}
                onPress={() => {
                  /* Navigate to Privacy Policy */
                }}
              >
                Privacy Policy
              </Text>
              .
            </Text>

            <TouchableOpacity
              onPress={() => router.replace("/pages/LoginScreen")}
              style={styles.loginLinkContainer}
              disabled={loading}
            >
              <Text style={styles.loginLinkText}>
                Already have an account?{" "}
                <Text style={styles.loginLinkActionText}>Login</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}

// --- Styles (Closely mirroring LoginScreen styles with necessary adjustments) ---
const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
  keyboardAvoiding: {
    flex: 1,
    backgroundColor: "transparent",
  },
  backButtonContainer: {
    position: "absolute",
    // 'top' is set dynamically in component using insets.top + offset
    left: 15,
    zIndex: 10,
    padding: 10,
  },
  backButtonIcon: {
    width: 24,
    height: 24,
    resizeMode: "contain",
  },
  scrollViewContent: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 25,
    // paddingTop and paddingBottom are set dynamically in component using insets
    backgroundColor: "transparent",
  },
  // No logo style for RegisterScreen
  header: {
    // Same as LoginScreen
    fontSize: 30, // Kept original RegisterScreen size
    fontWeight: "bold",
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: 8,
    textShadowColor: "rgba(0, 0, 0, 0.5)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  subHeader: {
    // Same as LoginScreen
    fontSize: 16,
    color: "#E2E8F0",
    textAlign: "center",
    marginBottom: 30,
    textShadowColor: "rgba(0, 0, 0, 0.4)",
    textShadowOffset: { width: 0, height: 1.5 },
    textShadowRadius: 3,
  },
  formContainer: {
    // Same as LoginScreen
    width: "100%",
    maxWidth: 400,
    padding: 20,
    backgroundColor: "rgba(0,0,0,0.35)",
    borderRadius: 10,
  },
  nameRow: {
    // Copied from previous RegisterScreen with column wrappers
    flexDirection: "row",
    width: "100%",
    justifyContent: "space-between",
    marginBottom: 0, // Margin now on inputContainer for consistency below
  },
  nameInputColumnLeft: {
    // Copied from previous RegisterScreen
    width: "48%",
    marginBottom: 18, // Added margin here instead of nameRow or inputContainer for these two
  },
  nameInputColumnRight: {
    // Copied from previous RegisterScreen
    width: "48%",
    marginBottom: 18, // Added margin here
  },
  inputContainer: {
    // For Email, Password, Confirm Password
    marginBottom: 18,
  },
  registerButton: {
    // Renamed from loginButton
    marginTop: 20, // Original RegisterScreen margin
    width: "100%",
  },
  loadingIndicator: {
    // Same as LoginScreen
    marginTop: 20,
    marginBottom: 10,
  },
  termsText: {
    // Text color updated
    textAlign: "center",
    marginTop: 25,
    fontSize: 12,
    color: "#E2E8F0", // White/light grey text
    lineHeight: 18,
    paddingHorizontal: 10,
  },
  linkText: {
    // Text color updated
    color: "#FFFFFF", // White text
    fontWeight: "bold",
    textDecorationLine: "underline",
  },
  loginLinkContainer: {
    // Same as LoginScreen (conceptually, was signupLink)
    marginTop: 20,
    paddingVertical: 10,
    alignItems: "center",
  },
  loginLinkText: {
    // Text color updated
    fontSize: 15,
    color: "#E2E8F0", // White/light grey text
  },
  loginLinkActionText: {
    // Text color updated
    color: "#FFFFFF", // White text
    fontWeight: "bold",
  },
});
