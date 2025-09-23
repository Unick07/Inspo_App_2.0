// app/pages/VerifyAccountScreen.js
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
  Platform,
  Dimensions,
  // Image, // No longer needed if back button icon is removed and no other images
  ImageBackground,
  StatusBar,
  KeyboardAvoidingView,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import auth from "@react-native-firebase/auth";
import { useAuth } from "../_layout";
import { useRouter, useLocalSearchParams, useFocusEffect } from "expo-router";

import CustomButton from "../components/CustomButton";

const { width: screenWidth } = Dimensions.get("window");
const backgroundImageSource = require("../assets/background3.jpg"); // IMPORTANT: Check path

export default function VerifyAccountScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();

  const passedEmail = typeof params.email === "string" ? params.email : null;
  const displayEmail = user?.email || passedEmail || "your email address";

  const [loadingResend, setLoadingResend] = useState(false);
  const [loadingLogin, setLoadingLogin] = useState(false);
  const [message, setMessage] = useState("");
  const [isErrorType, setIsErrorType] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      StatusBar.setBarStyle("light-content");
      if (Platform.OS === "android") {
        StatusBar.setBackgroundColor("transparent");
        StatusBar.setTranslucent(true);
      }
    }, [])
  );

  const handleResendVerification = async () => {
    setMessage("");
    setIsErrorType(false);
    const currentUser = auth().currentUser;
    if (!currentUser) {
      Alert.alert("Session Expired", "Please log in again.");
      router.replace("/pages/LoginScreen");
      return;
    }
    setLoadingResend(true);
    try {
      await currentUser.sendEmailVerification();
      const successMsg =
        "Verification email sent! Please check your inbox (and spam folder).";
      setMessage(successMsg);
      setIsErrorType(false);
      Alert.alert("Email Sent", successMsg);
    } catch (error) {
      console.error("Resend Verification Error:", error);
      let errorMsg = `Error sending email: ${error.message}`;
      if (error.code === "auth/too-many-requests") {
        errorMsg = "Too many requests. Please wait a moment and try again.";
      }
      setMessage(errorMsg);
      setIsErrorType(true);
      Alert.alert("Resend Failed", errorMsg);
    } finally {
      setLoadingResend(false);
    }
  };

  const handleGoToLogin = async () => {
    setLoadingLogin(true);
    setMessage("");
    setIsErrorType(false);
    try {
      if (auth().currentUser) {
        await auth().signOut();
      } else {
        router.replace("/pages/LoginScreen");
      }
    } catch (error) {
      console.error("Sign Out Error before going to Login:", error);
      Alert.alert(
        "Error",
        "Could not prepare to go to login. Please try again."
      );
      setLoadingLogin(false);
    }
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
          {/* Top-left back button REMOVED */}
          {/* {router.canGoBack() && ( ... )} */}

          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContentContainer}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.topContent}>
              <Text style={styles.header}>Verify Your Email</Text>
              <Text style={styles.infoText}>
                A verification link has been sent to:
              </Text>
              <Text style={styles.emailText}>{displayEmail}</Text>
              <Text style={styles.infoText}>
                Please click the link in the email to activate your account.
                Remember to check your spam or junk folder!
              </Text>
            </View>

            <View style={styles.middleContent}>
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

              {(loadingResend || loadingLogin) && (
                <ActivityIndicator
                  size="large"
                  color="#FFFFFF"
                  style={styles.activityIndicator}
                />
              )}
            </View>
          </ScrollView>

          <View style={styles.bottomButtonContainer}>
            <CustomButton
              title={loadingResend ? "Sending..." : "Resend Verification Email"}
              onPress={handleResendVerification}
              disabled={loadingResend || loadingLogin}
              styleType="secondary" // CHANGED styleType
              style={styles.actionButtonStyle}
            />
            <TouchableOpacity
              onPress={handleGoToLogin}
              style={styles.loginLinkButton}
              disabled={loadingLogin || loadingResend}
            >
              <Text style={styles.loginLinkText}>
                Already Verified?{" "}
                <Text style={styles.loginLinkActionText}>Go to Login</Text>
              </Text>
            </TouchableOpacity>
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
    paddingHorizontal: 25,
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "transparent",
  },
  // backButtonContainer and backButtonIcon styles are REMOVED
  scrollView: {
    width: "100%",
    flex: 1,
    // marginTop: 50, // No longer needed if no back button at top, adjust topContent paddingTop instead
  },
  scrollContentContainer: {
    alignItems: "center",
    paddingBottom: 20,
    paddingTop: Platform.OS === "ios" ? 60 : 70, // Increased paddingTop for topContent
    // as no back button is above it now. Tune this.
  },
  topContent: {
    width: "100%",
    alignItems: "center",
    marginBottom: 20,
    // paddingTop: 0, // Content starts from the top of ScrollView's content area now
  },
  middleContent: {
    width: "100%",
    alignItems: "center",
    minHeight: 100,
  },
  bottomButtonContainer: {
    width: "90%",
    maxWidth: 380,
    paddingBottom: 20,
    alignItems: "center",
  },
  header: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: 25,
    textShadowColor: "rgba(0, 0, 0, 0.5)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  infoText: {
    fontSize: 17,
    color: "#E2E8F0",
    textAlign: "center",
    marginBottom: 15,
    lineHeight: 25,
    paddingHorizontal: 10,
    textShadowColor: "rgba(0, 0, 0, 0.3)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  emailText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: 30,
    paddingHorizontal: 10,
    textShadowColor: "rgba(0, 0, 0, 0.3)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  messageDisplayContainer: {
    minHeight: 50,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
    maxWidth: 380,
    marginBottom: 25,
    paddingHorizontal: 5,
  },
  messageDisplayContainerPlaceholder: {
    minHeight: 50,
    marginBottom: 25,
  },
  messageTextBase: {
    width: "100%",
    textAlign: "center",
    fontSize: 15,
    paddingVertical: 8,
    paddingHorizontal: 10,
    fontWeight: "500",
  },
  successMessageTextStyling: {
    color: "#FFFFFF",
  },
  errorMessageTextStyling: {
    color: "#FFFFFF",
    backgroundColor: "rgba(198, 40, 40, 0.85)",
    borderRadius: 8,
    overflow: "hidden",
  },
  activityIndicator: {
    marginVertical: 20,
  },
  actionButtonStyle: {
    // For the "Resend" CustomButton
    width: "100%",
    marginBottom: 15,
  },
  loginLinkButton: {
    paddingVertical: 10,
  },
  loginLinkText: {
    fontSize: 15,
    color: "#E2E8F0",
    textAlign: "center",
  },
  loginLinkActionText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    textDecorationLine: "underline",
  },
});
