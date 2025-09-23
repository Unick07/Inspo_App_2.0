// app/_layout.tsx

// --- Imports ---
import "react-native-gesture-handler";
import React, {
  useState,
  useEffect,
  createContext,
  useContext,
  useMemo,
} from "react";
import { ActivityIndicator, View, StyleSheet } from "react-native";
import { Slot, useRouter, useSegments, usePathname } from "expo-router";

// --- Status Bar Import ---
import { StatusBar } from "expo-status-bar"; // <-- Import StatusBar

// --- Firebase Imports ---
import auth, { FirebaseAuthTypes } from "@react-native-firebase/auth";

// --- Other Imports ---
import { GoogleSignin } from "@react-native-google-signin/google-signin";
import * as Font from "expo-font";
// import FontAwesome from '@expo/vector-icons/FontAwesome'; // Uncomment if you use FontAwesome

// --- AuthContext definition ---
interface AuthContextType {
  user: FirebaseAuthTypes.User | null;
  initializing: boolean;
}
const AuthContext = createContext<AuthContextType | null>(null);

// --- useAuth hook ---
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

// --- Protection Hook (UPDATED for Email Verification & Explicit Redirect) ---
function useProtectedRoute(
  user: FirebaseAuthTypes.User | null | undefined,
  initializing: boolean,
  appIsReady: boolean
) {
  const pathname = usePathname();
  const router = useRouter();
  const segments = useSegments(); // Keep segments check for group

  useEffect(() => {
    // Wait until everything is ready
    if (
      !router ||
      !pathname ||
      !Array.isArray(segments) ||
      !appIsReady ||
      initializing ||
      user === undefined
    ) {
      return;
    }

    const inMainAppGroup = segments.length > 0 && segments[0] === "(tabs)";
    const isVerificationScreen = pathname === "/pages/VerifyAccountScreen";

    if (user) {
      // --- USER IS LOGGED IN ---
      if (!user.emailVerified) {
        // ** Logged in BUT Email is NOT Verified **
        if (!isVerificationScreen) {
          console.log(
            "[Guard] User logged in but not verified. Redirecting to /pages/VerifyAccountScreen ..."
          );
          router.replace("/pages/VerifyAccountScreen");
        }
      } else {
        // ** Logged in AND Email IS Verified **
        if (isVerificationScreen) {
          console.log(
            "[Guard] User verified, on verification screen. Redirecting to /home ..."
          );
          router.replace("/home"); // Redirect directly to '/home'
        } else if (!inMainAppGroup) {
          console.log(
            "[Guard] User verified, not in (tabs). Redirecting to /home ..."
          );
          router.replace("/home"); // Redirect directly to '/home'
        }
      }
    } else {
      // --- USER IS LOGGED OUT ---
      if (inMainAppGroup || isVerificationScreen) {
        console.log(
          "[Guard] User logged out. Redirecting to / from protected area:",
          pathname
        );
        router.replace("/"); // Redirect to onboarding/index
      }
    }
  }, [
    user,
    user?.emailVerified,
    pathname,
    segments,
    router,
    initializing,
    appIsReady,
  ]);
}

// --- Root Layout Component ---
export default function RootLayout() {
  // --- State ---
  const [user, setUser] = useState<FirebaseAuthTypes.User | null | undefined>(
    undefined
  );
  const [firebaseInitializing, setFirebaseInitializing] = useState(true);
  const [fontsLoaded, setFontsLoaded] = useState(false);

  // --- Load Fonts ---
  useEffect(() => {
    async function loadResourcesAndDataAsync() {
      try {
        await Font.loadAsync({
          // Add your custom fonts here if any
        });
      } catch (e) {
        console.warn("Font loading error:", e);
      } finally {
        setFontsLoaded(true);
      }
    }
    loadResourcesAndDataAsync();
  }, []);

  // --- Configure Google Sign In ---
  useEffect(() => {
    const WEB_CLIENT_ID =
      process.env.EXPO_PUBLIC_WEB_CLIENT_ID ||
      "974448209478-36ecjobnbtsbdalgrdb2bsaa3dehogdf.apps.googleusercontent.com"; // Replace fallback if needed
    if (!WEB_CLIENT_ID || WEB_CLIENT_ID.includes("YOUR_FALLBACK")) {
      console.warn(
        "Google Sign-In WEB_CLIENT_ID not set correctly in app/_layout.tsx. Use EXPO_PUBLIC_WEB_CLIENT_ID environment variable."
      );
    } else {
      try {
        GoogleSignin.configure({
          webClientId: WEB_CLIENT_ID,
          scopes: ["profile", "email"],
        });
        console.log("RootLayout: Google Sign-In Configured.");
      } catch (e) {
        console.error("RootLayout: Google Sign-In configuration error:", e);
      }
    }
  }, []);

  // --- Firebase Auth State Listener ---
  useEffect(() => {
    const subscriber = auth().onAuthStateChanged((_user) => {
      setUser(_user);
      if (firebaseInitializing) {
        setFirebaseInitializing(false);
      }
    });
    return subscriber; // Cleanup subscription on unmount
  }, []);

  // Determine app readiness
  const appIsReady = !firebaseInitializing && fontsLoaded;

  // Call the protection hook
  useProtectedRoute(user, firebaseInitializing, appIsReady);

  // Create context value
  const authContextValue = useMemo(
    () => ({
      user: user ?? null,
      initializing: !appIsReady,
    }),
    [user, appIsReady]
  );

  // Display loading indicator until ready
  if (!appIsReady) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007BFF" />
      </View>
    );
  }

  // Render the currently matched route (child component)
  return (
    <AuthContext.Provider value={authContextValue}>
      {/* --- STATUS BAR CONFIGURATION ADDED --- */}
      {/* Make status bar translucent (content goes underneath) */}
      {/* Use 'dark' icons if your app background is mostly light */}
      {/* Use 'light' icons if your app background is mostly dark */}
      <StatusBar style="dark" translucent />
      {/* --- END STATUS BAR CONFIGURATION --- */}

      {/* Your current navigator (Slot renders the matched route) */}
      <Slot />
    </AuthContext.Provider>
  );
}

// --- Styles ---
const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#ffffff",
  },
});
