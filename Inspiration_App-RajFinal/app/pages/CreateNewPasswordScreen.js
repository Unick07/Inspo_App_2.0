import React, { useState } from "react";
import { StyleSheet, Text, View, Image, TouchableOpacity, Alert } from "react-native";
import CustomButton from "../components/CustomButton"; // Assuming this uses default export
// --- CORRECTED IMPORT for PasswordInput ---
import PasswordInput from "../components/PasswordInput"; // Import the default export
// --- End Correction ---
import BackButtonIcon from "../assets/back.png";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router"; // Using useLocalSearchParams as per previous step

export default function CreateNewPasswordScreen() {
  const router = useRouter();
  const params = useLocalSearchParams(); // Using useLocalSearchParams
  const { email = "" } = params;

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState({
    newPassword: "",
    confirmPassword: "",
  });
  const [focusedInput, setFocusedInput] = useState(null);

  const validateForm = () => {
    let newErrors = { newPassword: "", confirmPassword: "" };
    let isValid = true;

    if (!newPassword) {
      newErrors.newPassword = "Password is required";
      isValid = false;
    } else if (newPassword.length < 6) {
      newErrors.newPassword = "Password must be at least 6 characters";
      isValid = false;
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
      isValid = false;
    } else if (newPassword !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSave = async () => {
    if (validateForm()) {
      console.log("New password validated for email:", email);
      // --- TODO: Implement Firebase Password Update ---
      Alert.alert("Password Updated", "Your password has been changed successfully.");
      router.replace("/pages/LoginScreen"); // Use replace
      // --- End of TODO ---
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <TouchableOpacity style={styles.backButtonContainer} onPress={() => router.back()}>
          <Image source={BackButtonIcon} style={styles.backButtonIcon} />
        </TouchableOpacity>

        <Text style={styles.header}>Create New Password</Text>
        <Text style={styles.infoText}>
           Enter and confirm your new password. {email ? `(For ${email})` : ''}
        </Text>

        {/* This should now render correctly */}
        <PasswordInput
          // label="New Password" // Label was part of PasswordInput component itself in your code
          placeholder="New Password"
          password={newPassword}
          setPassword={setNewPassword}
          error={errors.newPassword}
          isFocused={focusedInput === "newPassword"}
          onFocus={() => setFocusedInput("newPassword")}
          onBlur={() => setFocusedInput(null)}
        />
        {/* This should also render correctly */}
        <PasswordInput
          // label="Confirm New Password" // Label was part of PasswordInput component itself
          placeholder="Confirm New Password"
          password={confirmPassword}
          setPassword={setConfirmPassword}
          error={errors.confirmPassword}
          isFocused={focusedInput === "confirmPassword"}
          onFocus={() => setFocusedInput("confirmPassword")}
          onBlur={() => setFocusedInput(null)}
        />

        <View style={{ flex: 1 }} />

        <CustomButton title="Save Password" onPress={handleSave} />
      </View>
    </SafeAreaView>
  );
}

// Styles remain the same as before
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#fff",
  },
  container: {
    flex: 1,
    padding: 20,
  },
  backButtonContainer: {
    position: "absolute",
    top: 10,
    left: 10,
    zIndex: 1,
    padding: 10,
  },
  backButtonIcon: {
    width: 24,
    height: 24,
  },
  header: {
    textAlign: "center",
    marginTop: 50,
    marginBottom: 10,
    fontSize: 28,
    fontWeight: "bold",
  },
   infoText: {
    textAlign: "center",
    marginBottom: 25,
    fontSize: 16,
    color: '#64748B'
  },
});