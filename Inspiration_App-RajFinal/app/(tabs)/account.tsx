// app/(tabs)/account.tsx

import {
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Alert,
  ScrollView,
  ActivityIndicator,
  Image,
  Platform,
} from "react-native";
import React, { useState, useEffect } from "react";
import { Link, useRouter } from "expo-router";

// --- Import Firebase Services ---
import auth, { FirebaseAuthTypes } from "@react-native-firebase/auth";
import firestore, {
  FirebaseFirestoreTypes,
} from "@react-native-firebase/firestore";

// --- Import React Navigation Hook ---
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";

// --- Import SVG Icons ---
import EditIcon from "../assets/edit.svg";
import NotificationIcon from "../assets/notifications.svg";
import SignOutIcon from "../assets/sign-out.svg";

// --- Define a type/interface for your profile data ---
interface UserProfile {
  displayName?: string;
  email?: string;
  role?: string;
  createdAt?: FirebaseFirestoreTypes.Timestamp;
}

// --- Reusable ProfileImage Component using PNG ---
const ProfileImage = (): JSX.Element => {
  return (
    <Image
      source={require("../assets/profilepic.png")} // Ensure this path is correct
      style={styles.profileImage}
      resizeMode="cover"
    />
  );
};

// --- Main AccountScreen Component ---
export default function AccountScreen(): JSX.Element {
  const router = useRouter();
  const tabBarHeight = useBottomTabBarHeight();
  const iconStrokeColor = "#000000"; // Black for Edit, Notifications icon strokes
  const destructiveStrokeColor = "#DC3545"; // Red for Sign Out icon stroke
  const iconStrokeWidth = 1.5;

  // --- State ---
  const [currentUser, setCurrentUser] = useState<FirebaseAuthTypes.User | null>(
    null
  );
  const [profileData, setProfileData] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // --- Calculate bottom padding ---
  const tabBarBottomOffset = 0;
  const extraVisualPadding = 10;
  const requiredBottomPadding =
    tabBarHeight + tabBarBottomOffset + extraVisualPadding;

  // --- Effect to get current user AND fetch profile data ---
  useEffect(() => {
    setIsLoading(true);
    const user = auth().currentUser;
    setCurrentUser(user);

    let firestoreUnsubscribe: (() => void) | null = null;

    if (user) {
      firestoreUnsubscribe = firestore()
        .collection("users")
        .doc(user.uid)
        .onSnapshot(
          (documentSnapshot) => {
            if (documentSnapshot.exists()) {
              setProfileData(documentSnapshot.data() as UserProfile);
            } else {
              setProfileData(null);
            }
            setIsLoading(false);
          },
          (error) => {
            console.error(
              "[AccountScreen] Firestore profile fetch error:",
              error
            );
            setProfileData(null);
            setIsLoading(false);
          }
        );
    } else {
      setProfileData(null);
      setIsLoading(false);
    }

    return () => {
      if (firestoreUnsubscribe) {
        firestoreUnsubscribe();
      }
    };
  }, []);

  // --- Sign Out Handler ---
  const handleSignOut = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          try {
            await auth().signOut();
            router.replace("/");
          } catch (error) {
            console.error("Sign out error:", error);
            Alert.alert("Error", "Could not sign out.");
          }
        },
      },
    ]);
  };

  // --- Loading UI ---
  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={iconStrokeColor} />
        </View>
      </SafeAreaView>
    );
  }

  // --- No User UI ---
  if (!currentUser) {
    return (
      <SafeAreaView style={styles.safeArea}>
        {/* Custom header removed from here as well */}
        <View style={styles.mainContainer}>
          <Text style={styles.name}>Not Logged In</Text>
        </View>
      </SafeAreaView>
    );
  }

  // --- Main Render Logic ---
  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Custom Header has been removed from here */}
      <View
        style={[styles.mainContainer, { paddingBottom: requiredBottomPadding }]}
      >
        {/* Scrollable Content */}
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Profile Header Section (user image, name, role) */}
          <View style={styles.profileHeader}>
            <ProfileImage />
            <Text style={styles.name}>
              {profileData?.displayName ||
                currentUser.displayName ||
                currentUser.email ||
                "User"}
            </Text>
            {profileData?.role ? (
              <Text style={styles.role}>{profileData.role}</Text>
            ) : (
              <Text style={styles.role}>Member</Text>
            )}
          </View>

          {/* Options List Section */}
          <View style={styles.optionsList}>
            {/* Edit Profile Link */}
            <Link href="/edit-profile" asChild>
              <TouchableOpacity style={styles.option}>
                <EditIcon
                  width={24}
                  height={24}
                  stroke={iconStrokeColor}
                  fill="none"
                  strokeWidth={iconStrokeWidth}
                />
                <Text style={styles.optionText}>Edit Profile</Text>
              </TouchableOpacity>
            </Link>

            {/* Notifications Link */}
            <Link href="/notifications" asChild>
              <TouchableOpacity style={styles.option}>
                <View style={styles.notificationWrapper}>
                  <NotificationIcon
                    width={24}
                    height={24}
                    stroke={iconStrokeColor}
                    fill="none"
                    strokeWidth={iconStrokeWidth}
                  />
                  <View style={styles.notificationBadge}>
                    <Text style={styles.badgeText}>2</Text>
                  </View>
                </View>
                <Text style={styles.optionText}>Notifications</Text>
              </TouchableOpacity>
            </Link>

            {/* Sign Out Button */}
            <TouchableOpacity style={styles.option} onPress={handleSignOut}>
              <SignOutIcon
                width={24}
                height={24}
                stroke={destructiveStrokeColor} // This makes the icon red
                fill="none"
                strokeWidth={iconStrokeWidth}
              />
              <Text
                style={[styles.optionText, { color: destructiveStrokeColor }]}
              >
                Sign Out
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

// --- Styles ---
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#fff",
  },
  // Custom Header Styles (customHeaderContainer, customHeaderText) are REMOVED
  mainContainer: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20, // Add back padding at the top of the scroll content if needed
    flexGrow: 1,
  },
  optionsList: {
    marginTop: 20,
  },
  profileHeader: {
    // This is the section with the user image, name, and role
    alignItems: "center",
    marginBottom: 30,
    // marginTop: 20, // Adjust if needed, since custom header is gone.
    // Or rely on scrollContent.paddingTop
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 15,
    overflow: "hidden",
  },
  name: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#000000",
    marginBottom: 5,
    textAlign: "center",
  },
  role: {
    fontSize: 16,
    color: "#333333",
    textAlign: "center",
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: "#E6E6FA",
  },
  optionText: {
    fontSize: 18,
    color: "#000000",
    marginLeft: 15,
    flex: 1,
  },
  notificationWrapper: {
    marginRight: 5,
  },
  notificationBadge: {
    position: "absolute",
    top: -5,
    right: -8,
    backgroundColor: "#FF6F61",
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#fff",
  },
  badgeText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "bold",
  },
});
