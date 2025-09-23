// app/(tabs)/edit-profile.tsx

import {
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
  KeyboardTypeOptions,
  ScrollView,
  ActivityIndicator,
  Image,
} from "react-native";
import React, { useState, useEffect, useCallback } from "react";
import { useRouter, useNavigation } from "expo-router";
import CustomButton from "../components/CustomButton"; // <-- VERIFY THIS PATH
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs"; // <-- Import the hook

// --- Firebase Imports ---
import auth, { FirebaseAuthTypes } from "@react-native-firebase/auth";
import firestore, {
  FirebaseFirestoreTypes,
} from "@react-native-firebase/firestore";
// --- End Firebase Imports ---

// --- Define UserProfile Interface ---
interface UserProfile {
  displayName?: string;
  email?: string;
  phone?: string;
  birthDay?: string;
  birthMonth?: string;
  birthYear?: string;
  role?: string;
}
// --- End Interface ---

// Reusable ProfileImage Component using PNG
const ProfileImage = (): JSX.Element => {
  return (
    <View style={styles.profileImageContainer}>
      <Image
        source={require("../assets/profilepic.png")} // Using profilepic.png
        style={styles.profileImageStyle}
        resizeMode="cover"
      />
    </View>
  );
};

// --- Main EditProfileScreen Component ---
export default function EditProfileScreen(): JSX.Element {
  const router = useRouter();
  const navigation = useNavigation();
  const tabBarHeight = useBottomTabBarHeight(); // Get the tab bar's height

  // --- State Hooks ---
  const [fullName, setFullName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [birthDay, setBirthDay] = useState<string>("");
  const [birthMonth, setBirthMonth] = useState<string>("");
  const [birthYear, setBirthYear] = useState<string>("");
  const [role, setRole] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // --- Calculate bottom padding to avoid tab bar ---
  const tabBarBottomOffset = 0; // Assuming no extra offset below the tab bar itself
  const extraVisualPadding = 20; // Extra space above the tab bar for the buttons
  const requiredBottomPadding =
    tabBarHeight + tabBarBottomOffset + extraVisualPadding;
  // ---

  // --- Effect to Load User Data ---
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      const user = auth().currentUser;
      if (!user) {
        console.error("Edit Profile: No user found!");
        Alert.alert("Authentication Error", "Could not load profile.", [
          { text: "OK", onPress: () => router.replace("/") },
        ]);
        setIsLoading(false);
        return;
      }
      setEmail(user.email || "");
      try {
        const userDoc = await firestore()
          .collection("users")
          .doc(user.uid)
          .get();
        if (userDoc.exists()) {
          const data = userDoc.data() as UserProfile;
          setFullName(data.displayName || user.displayName || "");
          setPhone(data.phone || "");
          setBirthDay(data.birthDay || "");
          setBirthMonth(data.birthMonth || "");
          setBirthYear(data.birthYear || "");
          setRole(data.role || "Member");
        } else {
          setFullName(user.displayName || "");
          setRole("Member");
          setPhone("");
          setBirthDay("");
          setBirthMonth("");
          setBirthYear("");
        }
      } catch (error) {
        console.error("[EditProfile] Error fetching profile data:", error);
        Alert.alert("Loading Error", "Could not load profile details.");
        setFullName(user.displayName || "");
        setRole("Member");
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [router, navigation]);

  // --- Handlers ---
  const handleUpdate = useCallback(async () => {
    const cleanedPhone = phone.trim();
    const phoneDigits = cleanedPhone.replace(/\D/g, "");
    if (cleanedPhone && (phoneDigits.length < 7 || phoneDigits.length > 15)) {
      Alert.alert("Invalid Input", "Please enter a valid phone number.");
      return;
    }
    if (!fullName.trim()) {
      Alert.alert("Invalid Input", "Full name cannot be empty.");
      return;
    }

    setIsSaving(true);
    const user = auth().currentUser;
    if (!user) {
      Alert.alert("Error", "Not logged in.");
      setIsSaving(false);
      return;
    }

    const authUpdate = { displayName: fullName.trim() };
    const firestoreUpdate: UserProfile = {
      displayName: fullName.trim(),
      phone: cleanedPhone,
      birthDay: birthDay.trim(),
      birthMonth: birthMonth.trim(),
      birthYear: birthYear.trim(),
    };

    try {
      await Promise.all([
        user.updateProfile(authUpdate),
        firestore()
          .collection("users")
          .doc(user.uid)
          .set(firestoreUpdate, { merge: true }),
      ]);
      Alert.alert("Success", "Profile Updated", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (error: any) {
      let errorMessage = "Could not update profile.";
      if (error.message) errorMessage += ` ${error.message}`;
      Alert.alert("Error", errorMessage);
    } finally {
      setIsSaving(false);
    }
  }, [fullName, phone, birthDay, birthMonth, birthYear, router]);

  const handleCancel = () => {
    if (!isSaving) {
      router.back();
    }
  };

  // --- Loading UI ---
  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#000000" />
        </View>
      </SafeAreaView>
    );
  }

  // --- Main Render ---
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        // Apply dynamic paddingBottom to the ScrollView's content container
        contentContainerStyle={[
          styles.scrollContainer,
          { paddingBottom: requiredBottomPadding },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Image Section */}
        <View style={styles.profileHeader}>
          <ProfileImage />
          <Text style={styles.name}>{fullName || "Set Your Name"}</Text>
          <Text style={styles.role}>{role || "Member"}</Text>
        </View>

        {/* Form Section */}
        <View style={styles.form}>
          <Text style={styles.label}>Full Name</Text>
          <TextInput
            style={styles.input}
            value={fullName}
            onChangeText={setFullName}
            autoCapitalize="words"
            editable={!isSaving}
          />
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={[styles.input, styles.readOnlyInput]}
            value={email}
            editable={false}
            selectTextOnFocus={false}
          />
          <Text style={styles.label}>Phone Number</Text>
          <TextInput
            style={styles.input}
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            textContentType="telephoneNumber"
            autoComplete="tel"
            editable={!isSaving}
          />
          <Text style={styles.label}>Birth Date</Text>
          <View style={styles.birthDateRow}>
            <TextInput
              style={[styles.input, styles.birthInput]}
              value={birthDay}
              onChangeText={setBirthDay}
              keyboardType="number-pad"
              placeholder="DD"
              placeholderTextColor="#A0A0A0"
              maxLength={2}
              editable={!isSaving}
            />
            <TextInput
              style={[styles.input, styles.birthInput]}
              value={birthMonth}
              onChangeText={setBirthMonth}
              keyboardType="default"
              placeholder="Month"
              placeholderTextColor="#A0A0A0"
              autoCapitalize="words"
              editable={!isSaving}
            />
            <TextInput
              style={[styles.input, styles.birthInput]}
              value={birthYear}
              onChangeText={setBirthYear}
              keyboardType="number-pad"
              placeholder="YYYY"
              placeholderTextColor="#A0A0A0"
              maxLength={4}
              editable={!isSaving}
            />
          </View>
        </View>

        {/* Buttons Section */}
        <View style={styles.buttonRow}>
          <View style={styles.buttonContainer}>
            <CustomButton
              title="Cancel"
              onPress={handleCancel}
              styleType="secondary"
              disabled={isSaving}
            />
          </View>
          <View style={styles.buttonContainer}>
            <CustomButton
              title="Update"
              onPress={handleUpdate}
              styleType="primary"
              disabled={isSaving}
              isLoading={isSaving}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// --- Styles ---
const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#fff" },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: 20,
    // paddingBottom: 40, // This will be dynamically set now
    paddingTop: 0,
  },
  profileHeader: { alignItems: "center", marginVertical: 25 },
  profileImageContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 10,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#E6E6FA",
  },
  profileImageStyle: {
    width: "100%",
    height: "100%",
  },
  name: { fontSize: 22, fontWeight: "bold", color: "#000000", marginBottom: 5 },
  role: { fontSize: 16, color: "#333333" },
  form: { marginTop: 10, marginBottom: 20 }, // Provides space before the buttons
  label: { fontSize: 14, color: "#000000", marginBottom: 8, fontWeight: "500" },
  input: {
    backgroundColor: "#F8FAFC",
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 18,
    color: "#333",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  readOnlyInput: { backgroundColor: "#E2E8F0", color: "#64748B" },
  birthDateRow: { flexDirection: "row", justifyContent: "space-between" },
  birthInput: { width: "31%" },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    // marginTop: "auto", // REMOVED: This was pushing buttons to the absolute bottom
    marginTop: -10, // ADDED: Specific margin to position buttons after the form
    paddingTop: 0, // Reduced from 20, as marginTop provides main spacing now. Adjust if needed.
  },
  buttonContainer: { width: "48%" },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
});
