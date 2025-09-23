// app/pages/LoginScreen.js
import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  Dimensions,
  TouchableOpacity,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Image,
  ImageBackground,
  StatusBar,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";

// --- Firebase Imports ---
import auth from "@react-native-firebase/auth";

// --- Google Sign In Import ---
import {
  GoogleSignin,
  statusCodes,
} from "@react-native-google-signin/google-signin";

// --- Component Imports ---
import CustomButton from "../components/CustomButton";
import DividerWithText from "../components/DividerWithText";
import InputField from "../components/InputField";
import PasswordInput from "../components/PasswordInput";
import SocialButtons from "../components/SocialButtons";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");
const backgroundImageSource = require("../assets/background3.jpg"); // Adjust path

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      StatusBar.setBarStyle("light-content");
      if (Platform.OS === "android") {
        StatusBar.setBackgroundColor("transparent");
        StatusBar.setTranslucent(true);
      }
      // Optional cleanup
      // return () => {
      //   StatusBar.setBarStyle("default");
      //   if (Platform.OS === "android") {
      //     StatusBar.setBackgroundColor("#FFFFFF");
      //     StatusBar.setTranslucent(false);
      //   }
      // };
    }, [])
  );

  useEffect(() => {
    try {
      const WEB_CLIENT_ID =
        process.env.EXPO_PUBLIC_WEB_CLIENT_ID ||
        "974448209478-36ecjobnbtsbdalgrdb2bsaa3dehogdf.apps.googleusercontent.com";
      if (!WEB_CLIENT_ID || WEB_CLIENT_ID.includes("YOUR_FALLBACK")) {
        console.warn(
          "LoginScreen: Google Sign-In WEB_CLIENT_ID not set correctly."
        );
      } else {
        GoogleSignin.configure({
          webClientId: WEB_CLIENT_ID,
          scopes: ["profile", "email"],
        });
        console.log("LoginScreen: Google Sign-In Configured.");
      }
    } catch (e) {
      console.error("LoginScreen: Google Sign-In configure error:", e);
    }
  }, []);

  const validateForm = () => {
    let currentErrors = {};
    let isValid = true;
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
    }
    setErrors(currentErrors);
    return isValid;
  };

  const clearError = (fieldName) => {
    if (errors[fieldName]) {
      setErrors((prev) => ({ ...prev, [fieldName]: "" }));
    }
  };

  const handleEmailLogin = async () => {
    if (!validateForm()) return;
    setLoading(true);
    try {
      const userCredential = await auth().signInWithEmailAndPassword(
        email.trim(),
        password
      );
      if (!userCredential.user)
        throw new Error("Login succeeded but user object is null.");
    } catch (error) {
      console.error("Email Sign In Error:", error.code, error.message);
      let message = "Login failed.";
      if (
        error.code === "auth/user-not-found" ||
        error.code === "auth/wrong-password" ||
        error.code === "auth/invalid-credential"
      ) {
        message = "Invalid email or password.";
        setErrors({ email: " ", password: " " });
      } else if (error.code === "auth/invalid-email") {
        message = "Please enter a valid email address.";
        setErrors((prev) => ({ ...prev, email: message }));
      } else if (error.code === "auth/user-disabled") {
        message = "This account has been disabled.";
      } else if (error.code === "auth/too-many-requests") {
        message = "Access temporarily disabled. Try again later.";
      } else {
        message = "An unexpected error occurred. Please try again.";
      }
      Alert.alert("Login Failed", message);
      setLoading(false);
    }
  };

  const onGoogleButtonPress = async () => {
    setLoading(true);
    try {
      try {
        await GoogleSignin.signOut();
      } catch (e) {
        /* ignore */
      }
      await GoogleSignin.hasPlayServices({
        showPlayServicesUpdateDialog: true,
      });
      const googleSignInResult = await GoogleSignin.signIn();
      const idToken =
        googleSignInResult?.data?.idToken || googleSignInResult?.idToken;
      if (!idToken) throw new Error("Google Sign In failed: No ID token.");
      const googleCredential = auth.GoogleAuthProvider.credential(idToken);
      const userCredential = await auth().signInWithCredential(
        googleCredential
      );
      if (!userCredential.user)
        throw new Error(
          "Google sign in succeeded but Firebase user object is null."
        );
    } catch (error) {
      console.error(
        "Google Sign In Error: ",
        error?.code,
        error?.message,
        error
      );
      let alertMessage = "An unknown error occurred during Google Sign In.";
      if (error.code === statusCodes.SIGN_IN_CANCELLED)
        alertMessage = "Google Sign In was cancelled.";
      else if (error.code === statusCodes.IN_PROGRESS)
        alertMessage = "Sign in is already in progress.";
      else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE)
        alertMessage = "Google Play Services is not available or outdated.";
      else if (error.code === "auth/user-disabled")
        alertMessage = "This account has been disabled.";
      else if (
        error.message &&
        typeof error.message === "string" &&
        !error.message.toLowerCase().includes("object object")
      )
        alertMessage = error.message;
      Alert.alert("Google Sign In Failed", alertMessage);
      setLoading(false);
    }
  };

  // Define shared input style props for dark theme
  const darkThemeInputProps = {
    labelStyle: { color: "#FFFFFF" },
    inputStyle: {
      // Styles the input box (InputField) or the row (PasswordInput)
      backgroundColor: "rgba(0,0,0,0.35)",
      borderColor: "rgba(255,255,255,0.6)",
      // For InputField, text color is set here.
      // For PasswordInput, text color is set via textInputStyle.
      color: "#FFFFFF",
    },
    // textInputStyle is specifically for PasswordInput's internal TextInput if inputStyle styles the row
    textInputStyle: {
      color: "#FFFFFF", // Ensures typed text is white
    },
    placeholderTextColor: "rgba(255, 255, 255, 0.8)",
    errorTextStyle: { color: "#FFAB91" }, // Light peach for errors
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
              source={require("../assets/back.png")}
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
          <Image source={require("../assets/logo.png")} style={styles.logo} />
          <Text style={styles.header}>Welcome Back!</Text>
          <Text style={styles.subHeader}>Login to continue your journey.</Text>

          <View style={styles.formContainer}>
            <InputField
              label="Email Address"
              placeholder="you@example.com"
              value={email}
              onChangeText={(text) => {
                setEmail(text.trim());
                clearError("email");
              }}
              error={errors.email}
              keyboardType="email-address"
              autoCapitalize="none"
              returnKeyType="next"
              containerStyle={styles.inputContainer}
              {...darkThemeInputProps} // Spread the themed props
              // inputStyle will apply color: #FFFFFF directly to TextInput in InputField
            />
            <PasswordInput
              label="Password"
              placeholder="Enter your password"
              password={password}
              setPassword={(text) => {
                setPassword(text);
                clearError("password");
              }}
              error={errors.password}
              returnKeyType="done"
              onSubmitEditing={handleEmailLogin}
              containerStyle={styles.inputContainer}
              {...darkThemeInputProps} // Spread the themed props
              // textInputStyle will apply color: #FFFFFF to internal TextInput in PasswordInput
              iconColor="#FFFFFF" // Specific to PasswordInput
            />
            <TouchableOpacity
              style={styles.forgotPasswordButton}
              onPress={() => router.push("/pages/ForgotPasswordScreen")}
              disabled={loading}
            >
              <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
            </TouchableOpacity>

            <CustomButton
              title={loading ? "Logging In..." : "Login"}
              onPress={handleEmailLogin}
              styleType="primary"
              disabled={loading || !email || !password}
              style={styles.loginButton}
            />

            <DividerWithText
              text="OR CONTINUE WITH"
              style={styles.dividerStyle}
              textStyle={styles.dividerTextStyle}
              lineColor="rgba(255, 255, 255, 0.6)"
            />

            <SocialButtons
              onGooglePress={onGoogleButtonPress}
              disabled={loading}
              style={styles.socialButtonsContainer}
            />

            <TouchableOpacity
              style={styles.signupLinkContainer}
              onPress={() => router.push("/pages/RegisterScreen")}
              disabled={loading}
            >
              <Text style={styles.signupLinkText}>
                Don't have an account?{" "}
                <Text style={styles.signupLinkAction}>Sign Up</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}

// --- Styles ---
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
    left: 15,
    zIndex: 10,
    padding: 10,
  },
  backButtonIcon: {
    width: 24,
    height: 24,
    resizeMode: "contain",
    // Added tintColor for white back button
  },
  scrollViewContent: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 25,
    backgroundColor: "transparent",
  },
  logo: {
    width: screenWidth * 0.3,
    height: screenWidth * 0.3,
    resizeMode: "contain",
    marginBottom: 20,
  },
  header: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: 8,
    textShadowColor: "rgba(0, 0, 0, 0.5)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  subHeader: {
    fontSize: 16,
    color: "#E2E8F0",
    textAlign: "center",
    marginBottom: 30,
    textShadowColor: "rgba(0, 0, 0, 0.4)",
    textShadowOffset: { width: 0, height: 1.5 },
    textShadowRadius: 3,
  },
  formContainer: {
    width: "100%",
    maxWidth: 400,
    padding: 20,
    backgroundColor: "rgba(0,0,0,0.35)",
    borderRadius: 10,
  },
  inputContainer: {
    marginBottom: 18,
  },
  forgotPasswordButton: {
    alignSelf: "flex-end",
    paddingVertical: 8,
    marginBottom: 25,
  },
  forgotPasswordText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  loginButton: {
    marginTop: 10,
    width: "100%",
  },
  dividerStyle: {
    marginVertical: 30,
  },
  dividerTextStyle: {
    color: "#E2E8F0",
    fontSize: 12,
    fontWeight: "600",
  },
  socialButtonsContainer: {
    marginBottom: 30,
    alignSelf: "center",
  },
  signupLinkContainer: {
    marginTop: 10,
    paddingVertical: 10,
    alignItems: "center",
  },
  signupLinkText: {
    fontSize: 15,
    color: "#E2E8F0",
  },
  signupLinkAction: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
});
