// app/pages/ForgotPasswordScreen.js
import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  Image,
  TouchableOpacity,
  Alert,
  Platform,
  Dimensions,
  ImageBackground,
  StatusBar,
  KeyboardAvoidingView,
  ScrollView,
  Keyboard, // Make sure Keyboard is imported from react-native
} from "react-native";
import CustomButton from "../components/CustomButton";
import InputField from "../components/InputField";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import auth from "@react-native-firebase/auth";

const { width: screenWidth } = Dimensions.get("window");
const backgroundImageSource = require("../assets/background3.jpg"); // VERIFY PATH
const backIconSource = require("../assets/back.png"); // VERIFY PATH

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isErrorType, setIsErrorType] = useState(false);
  const [loading, setLoading] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      StatusBar.setBarStyle("light-content");
      if (Platform.OS === "android") {
        StatusBar.setBackgroundColor("transparent");
        StatusBar.setTranslucent(true);
      }
    }, [])
  );

  const validateEmail = () => {
    setMessage("");
    setIsErrorType(false);
    setError("");
    if (!email.trim()) {
      setError("Email address is required.");
      return false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      setError("Please enter a valid email address.");
      return false;
    }
    setError("");
    return true;
  };

  const handleSendResetLink = async () => {
    Keyboard.dismiss(); // Dismiss keyboard before starting async operation
    if (!validateEmail()) {
      return;
    }
    setLoading(true);
    setMessage("");
    setIsErrorType(false);
    try {
      await auth().sendPasswordResetEmail(email.trim());
      setMessage(
        `Password reset link sent to ${email}. Please check your inbox (and spam folder).`
      );
      setIsErrorType(false);
      Alert.alert(
        "Reset Link Sent",
        `A password reset link has been sent to ${email}. Please check your inbox.`
      );
    } catch (firebaseError) {
      console.error(
        "Password Reset Email Error:",
        firebaseError.code,
        firebaseError.message
      );
      setIsErrorType(true);
      let displayMessage =
        "Failed to send password reset email. Please try again.";
      if (firebaseError.code === "auth/user-not-found") {
        displayMessage = "No user found with this email address.";
        setError("No user found with this email.");
      } else if (firebaseError.code === "auth/invalid-email") {
        displayMessage = "The email address format is invalid.";
        setError("Invalid email format.");
      }
      setMessage(displayMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleEmailChange = (text) => {
    setEmail(text);
    if (error) setError("");
    if (message) setMessage("");
  };

  const darkThemeInputProps = {
    labelStyle: { color: "#FFFFFF" },
    inputStyle: {
      backgroundColor: "rgba(0,0,0,0.25)",
      borderColor: "rgba(255,255,255,0.5)",
      color: "#FFFFFF",
    },
    placeholderTextColor: "rgba(255, 255, 255, 0.7)",
    errorTextStyle: { color: "#FFAB91" },
  };

  const handleGoBack = () => {
    Keyboard.dismiss(); // Dismiss keyboard
    router.back(); // Then navigate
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
        <View
          style={[
            styles.outerContainer,
            { paddingTop: insets.top, paddingBottom: insets.bottom },
          ]}
        >
          {router.canGoBack() && (
            <TouchableOpacity
              style={[
                styles.backButtonContainer,
                { top: insets.top + (Platform.OS === "ios" ? 20 : 25) },
              ]}
              onPress={handleGoBack} // Use the new handler
            >
              <Image source={backIconSource} style={styles.backButtonIcon} />
            </TouchableOpacity>
          )}

          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContentContainer}
            keyboardShouldPersistTaps="handled" // Good for dismissing keyboard on tap outside input
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.header}>Forgot Password</Text>
            <Text style={styles.subHeader}>
              No worries! Enter your email address below and we will send you a
              link to reset your password.
            </Text>

            <View style={styles.formContainer}>
              <InputField
                label="Email Address"
                placeholder="you@example.com"
                value={email}
                onChangeText={handleEmailChange}
                error={error}
                keyboardType="email-address"
                autoCapitalize="none"
                textContentType="emailAddress"
                containerStyle={styles.inputContainerStyle}
                {...darkThemeInputProps}
                onSubmitEditing={handleSendResetLink} // Optional: trigger send on keyboard submit
              />

              {message ? (
                <View style={styles.messageDisplayContainer}>
                  <Text
                    style={[
                      styles.messageTextBase,
                      isErrorType
                        ? styles.errorMessageTextStyling
                        : styles.successMessageTextStyling,
                    ]}
                  >
                    {message}
                  </Text>
                </View>
              ) : (
                <View style={styles.messageDisplayContainerPlaceholder} />
              )}
            </View>
          </ScrollView>

          <View style={styles.bottomButtonContainer}>
            <CustomButton
              title={loading ? "Sending Link..." : "Send Reset Link"}
              onPress={handleSendResetLink}
              disabled={loading || !email}
              styleType="secondary"
              style={styles.actionButtonStyle}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}

// Styles
const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
  },
  keyboardAvoiding: {
    flex: 1,
    backgroundColor: "transparent",
  },
  outerContainer: {
    flex: 1,
    paddingHorizontal: 20,
    justifyContent: "space-between",
    backgroundColor: "transparent",
  },
  backButtonContainer: {
    position: "absolute",
    left: 15,
    zIndex: 10,
    padding: 10,
  },
  backButtonIcon: {
    width: 24,
    height: 24,
    resizeMode: "contain",
  },
  scrollView: {
    width: "100%",
    flex: 1,
    marginTop: 70,
  },
  scrollContentContainer: {
    alignItems: "center",
    paddingBottom: 20,
  },
  header: {
    textAlign: "center",
    marginBottom: 20,
    fontSize: 28,
    fontWeight: "bold",
    color: "#FFFFFF",
    textShadowColor: "rgba(0, 0, 0, 0.5)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  subHeader: {
    textAlign: "center",
    marginBottom: 30,
    color: "#E2E8F0",
    fontSize: 16,
    lineHeight: 24,
    paddingHorizontal: 10,
    textShadowColor: "rgba(0, 0, 0, 0.3)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  formContainer: {
    width: "100%",
    alignItems: "center",
  },
  inputContainerStyle: {
    width: "100%",
    marginBottom: 20,
  },
  messageDisplayContainer: {
    minHeight: 50,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
    maxWidth: 380,
    marginBottom: 20,
    paddingHorizontal: 5,
  },
  messageDisplayContainerPlaceholder: {
    minHeight: 50,
    marginBottom: 20,
  },
  messageTextBase: {
    width: "100%",
    textAlign: "center",
    fontSize: 14.5,
    paddingVertical: 8,
    paddingHorizontal: 10,
    fontWeight: "500",
  },
  errorMessageTextStyling: {
    color: "#FFFFFF",
    backgroundColor: "rgba(198, 40, 40, 0.85)",
    borderRadius: 8,
    overflow: "hidden",
  },
  successMessageTextStyling: {
    color: "#FFFFFF",
  },
  bottomButtonContainer: {
    width: "100%",
    paddingBottom: 30,
    alignItems: "center",
  },
  actionButtonStyle: {
    width: "100%",
    maxWidth: 400,
  },
});
