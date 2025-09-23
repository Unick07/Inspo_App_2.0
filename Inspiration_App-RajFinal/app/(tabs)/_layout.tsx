// app/(tabs)/_layout.tsx

import { Tabs, useRouter } from "expo-router";
import React from "react";
import {
  StyleSheet,
  View,
  Platform,
  Image,
  TouchableOpacity,
} from "react-native";

// Assuming assets folder is at the root, relative to app/(tabs)/_layout.tsx
import HomeIcon from "../assets/home.svg";
import SearchIcon from "../assets/search.svg";
import AccountIcon from "../assets/profile.svg";
const backIconSource = require("../assets/back.png"); // Define once

export const TAB_BAR_HEIGHT = 70;

export default function TabLayout() {
  const router = useRouter();

  // Define common styles for back button to reduce repetition
  const backButtonStyle = {
    marginLeft: Platform.OS === "ios" ? 15 : 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
  };
  const backButtonIconStyle = {
    width: 24,
    height: 24,
    resizeMode: "contain" as "contain", // Explicitly type resizeMode for TS
    // tintColor removed, assuming back.png is already desired color or has transparency
  };

  return (
    <Tabs
      initialRouteName="home"
      screenOptions={{
        headerShown: true,
        headerTitleAlign: "center",
        headerStyle: {
          backgroundColor: "#fff",
          elevation: 0,
          shadowOpacity: 0,
          borderBottomWidth: 0,
        },
        headerTitleStyle: {
          fontWeight: "bold",
          fontSize: 30,
          color: "#000000",
        },
        // Global fallback headerLeft
        headerLeft: () => {
          if (router.canGoBack()) {
            return (
              <TouchableOpacity
                onPress={() => router.back()}
                style={backButtonStyle}
              >
                <Image source={backIconSource} style={backButtonIconStyle} />
              </TouchableOpacity>
            );
          }
          return null;
        },
        tabBarShowLabel: true,
        tabBarStyle: {
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: "#fff",
          borderTopWidth: 0,
          height: TAB_BAR_HEIGHT,
          borderColor: "transparent",
          borderTopLeftRadius: 25,
          borderTopRightRadius: 25,
          ...Platform.select({
            ios: {
              shadowColor: "#000",
              shadowOffset: { width: 0, height: -5 },
              shadowOpacity: 0.1,
              shadowRadius: 8,
            },
            android: {
              elevation: 10,
            },
          }),
        },
        tabBarActiveTintColor: "#F5A623",
        tabBarInactiveTintColor: "#94A3B8",
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          headerShown: false,
          title: "Home",
          tabBarIcon: ({ color }) => (
            <HomeIcon width={30} height={30} fill={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="search"
        options={{
          title: "Categories",
          tabBarIcon: ({ focused }) => (
            <View style={styles.searchIconContainer}>
              <SearchIcon width={30} height={30} fill="#F5A623" />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          headerTitle: "Profile",
          title: "Account",
          tabBarIcon: ({ color }) => (
            <AccountIcon width={30} height={30} fill={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="categorizedQuotes"
        options={{
          headerShown: false,
          href: null,
        }}
      />
      <Tabs.Screen
        name="edit-profile"
        options={{
          headerTitle: "Edit Profile",
          href: null,
          // Specific headerLeft for edit-profile
          headerLeft: () => (
            <TouchableOpacity
              onPress={() => router.push("/(tabs)/account")} // Explicitly go to account screen
              style={backButtonStyle}
            >
              <Image source={backIconSource} style={backButtonIconStyle} />
            </TouchableOpacity>
          ),
        }}
      />
      <Tabs.Screen
        name="notifications"
        options={{
          headerTitle: "Notifications",
          href: null,
          // Specific headerLeft for notifications
          headerLeft: () => (
            <TouchableOpacity
              onPress={() => router.push("/(tabs)/account")} // Explicitly go to account screen
              style={backButtonStyle}
            >
              <Image source={backIconSource} style={backButtonIconStyle} />
            </TouchableOpacity>
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  searchIconContainer: {
    width: 60,
    height: 60,
    backgroundColor: "#FFF5E6",
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
    shadowColor: "#F5A623",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 5,
  },
});
