// app/(tabs)/notifications.tsx

import {
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  // TouchableOpacity, // No longer needed for custom header
  View,
  ListRenderItemInfo,
} from "react-native";
import React from "react";

// --- Expo Router Navigation ---
// useRouter might still be needed if you add other navigation from this screen later
// import { useRouter } from 'expo-router';

// --- Import SVG Icons ---
// BackIcon is no longer needed as the custom header is removed
// import BackIcon from '../assets/back.svg';

// --- Define Type for Notification Data ---
interface NotificationItem {
  id: string;
  time: string;
  message: string;
}

// --- Static Notification Data ---
const notifications: NotificationItem[] = [
  {
    id: "1",
    time: "Today 10:30 PM",
    message: "Your request has been approved.",
  },

  { id: "4", time: "3 days ago 11:20 AM", message: "Welcome to the app!" },
  // Add more notifications if needed
];

// --- Main NotificationsScreen Component ---
export default function NotificationsScreen(): JSX.Element {
  // const router = useRouter(); // Keep if you plan to add other navigation

  // handleBack function is removed as custom header is removed

  // Function to render each notification item in the list
  const renderItem = ({
    item,
  }: ListRenderItemInfo<NotificationItem>): JSX.Element => (
    <View style={styles.notificationItem}>
      <Text style={styles.time}>{item.time}</Text>
      <Text style={styles.message}>{item.message}</Text>
    </View>
  );

  // Function to extract unique keys for list items
  const keyExtractor = (item: NotificationItem): string => item.id;

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Main container view */}
      <View style={styles.container}>
        {/* Header Section is REMOVED */}

        {/* Notifications List */}
        <FlatList
          data={notifications}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContentContainer}
        />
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
  container: {
    flex: 1,
    // paddingTop: 40, // REMOVED: This was likely for the custom header.
    // The navigator's header will now dictate top spacing.
  },
  // Styles for header, backButton, headerText are REMOVED
  listContentContainer: {
    paddingHorizontal: 20,
    paddingTop: 20, // This will now be the space below the navigator's header
    paddingBottom: 20,
  },
  notificationItem: {
    backgroundColor: "#F8FAFC",
    borderRadius: 10,
    paddingVertical: 15,
    paddingHorizontal: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  time: {
    fontSize: 13,
    color: "#64748B",
    marginBottom: 5,
  },
  message: {
    fontSize: 16,
    color: "#334155",
    lineHeight: 22,
  },
});
