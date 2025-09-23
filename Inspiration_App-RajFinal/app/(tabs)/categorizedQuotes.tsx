// app/(tabs)/categorizedQuotes.tsx

import React, {
  useState,
  useRef,
  useCallback,
  useEffect,
  useMemo,
} from "react";
import {
  FlatList,
  ImageBackground,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
  Dimensions,
  ImageSourcePropType,
  // ViewToken, // Not used in this version's onViewableItemsChanged
  Image,
  Animated,
  Easing,
  Platform,
  Pressable,
  Linking,
  TouchableOpacity, // For theme button
} from "react-native";
import { useNavigation, useLocalSearchParams, router } from "expo-router"; // Keep these from expo-router
import { NavigationProp, ParamListBase } from "@react-navigation/native"; // Correct import for NavigationProp
import { TAB_BAR_HEIGHT } from "./_layout";
import {
  TapGestureHandler,
  State as GestureState,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { CategorizedQuote, QuoteCategory } from "../../services/quoteService";

interface ScreenListItem extends Omit<CategorizedQuote, "category"> {
  type: "quote"; // Only quote type in this screen
  category?: QuoteCategory;
}

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get("window");

// --- Background Images (Copied from home.tsx) ---
const BACKGROUND_IMAGES: ImageSourcePropType[] = [
  require("../assets/background3.jpg"),
  require("../assets/nature2.gif"),
  require("../assets/background1.jpg"),
  require("../assets/background4.jpg"),
  require("../assets/background5.jpg"),
  require("../assets/background2.jpg"),
  require("../assets/nature.gif"),
];
// ---

const MeetupImageComponent = (): JSX.Element => (
  <Image
    source={require("../assets/meetup.png") as ImageSourcePropType}
    style={styles.meetupImageStyle}
  />
);

const MEETUP_CARD_RENDERED_HEIGHT = 120; // Match home.tsx
const GAP_ABOVE_TAB_BAR = 25;
const MEETUP_CARD_BOTTOM_POSITION = TAB_BAR_HEIGHT + GAP_ABOVE_TAB_BAR;
const MEETUP_CARD_ANIMATION_OFFSET =
  MEETUP_CARD_RENDERED_HEIGHT + MEETUP_CARD_BOTTOM_POSITION + 30;
const TAB_BAR_HIDE_BUFFER = 25;

const handleMeetupCardPress = async () => {
  const url = "https://thelaughingotter.com/podcasts/";
  const supported = await Linking.canOpenURL(url);
  if (supported) {
    await Linking.openURL(url);
  } else {
    console.error(`Don't know how to open this URL: ${url}`);
  }
};

export default function CategorizedQuotesScreen(): JSX.Element {
  const navigation = useNavigation<NavigationProp<ParamListBase>>(); // Typed navigation
  const params = useLocalSearchParams<{
    quotes: string;
    categoryName?: string | undefined;
  }>();

  const [currentQuotes, setCurrentQuotes] = useState<CategorizedQuote[]>([]);
  const [isTabBarAndElementsVisible, setIsTabBarAndElementsVisible] =
    useState(true); // Renamed for clarity
  const [currentBgIndex, setCurrentBgIndex] = useState(0); // For background cycling

  const flatListRef = useRef<FlatList<ScreenListItem>>(null);

  const tabBarTranslateY = useRef(new Animated.Value(0)).current;
  const meetupCardTranslateY = useRef(new Animated.Value(0)).current;
  // Opacity for elements that show/hide together (Meetup card, Theme button)
  const sharedElementsOpacity = useRef(
    new Animated.Value(isTabBarAndElementsVisible ? 1 : 0)
  ).current;

  const currentTabBarAnimation = useRef<Animated.CompositeAnimation | null>(
    null
  );
  const currentMeetupAnimation = useRef<Animated.CompositeAnimation | null>(
    null
  );
  const currentSharedElementsAnim = useRef<Animated.CompositeAnimation | null>(
    null
  );

  useEffect(() => {
    let parsedQuotesArray: CategorizedQuote[] = [];
    if (params.quotes) {
      try {
        parsedQuotesArray = JSON.parse(params.quotes) as CategorizedQuote[];
      } catch (e) {
        console.error("Failed to parse quotes param:", e);
        // router.replace("/(tabs)/search"); // Optionally navigate back on error
        // return;
      }
    }
    // Shuffle only if there are quotes to avoid error on empty array
    const shuffled =
      parsedQuotesArray.length > 0
        ? [...parsedQuotesArray].sort(() => 0.5 - Math.random())
        : [];
    setCurrentQuotes(shuffled);

    navigation.setOptions({ headerShown: false });
  }, [params.quotes, navigation]);

  const listData = useMemo<ScreenListItem[]>(
    () =>
      currentQuotes.map((q) => ({
        id: q.id,
        text: q.text,
        author: q.author,
        category: q.category,
        type: "quote" as const,
      })),
    [currentQuotes]
  );

  // Animation for TabBar, MeetupCard, and ThemeButton
  useEffect(() => {
    if (currentTabBarAnimation.current) currentTabBarAnimation.current.stop();
    if (currentMeetupAnimation.current) currentMeetupAnimation.current.stop();
    if (currentSharedElementsAnim.current)
      currentSharedElementsAnim.current.stop();

    currentTabBarAnimation.current = Animated.timing(tabBarTranslateY, {
      toValue: isTabBarAndElementsVisible
        ? 0
        : TAB_BAR_HEIGHT + TAB_BAR_HIDE_BUFFER,
      duration: 300,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    currentTabBarAnimation.current.start();

    currentMeetupAnimation.current = Animated.timing(meetupCardTranslateY, {
      toValue: isTabBarAndElementsVisible ? 0 : MEETUP_CARD_ANIMATION_OFFSET,
      duration: 350,
      delay: isTabBarAndElementsVisible ? 50 : 0, // Simplified delay
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    currentMeetupAnimation.current.start();

    currentSharedElementsAnim.current = Animated.timing(sharedElementsOpacity, {
      toValue: isTabBarAndElementsVisible ? 1 : 0,
      duration: 300,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    currentSharedElementsAnim.current.start();
  }, [
    isTabBarAndElementsVisible,
    tabBarTranslateY,
    meetupCardTranslateY,
    sharedElementsOpacity,
  ]);

  // Set tab bar style for animation
  useEffect(() => {
    navigation.setOptions({
      tabBarStyle: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: "#fff", // This will be overridden by _layout.tsx if this screen is part of Tabs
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
          android: { elevation: 10 },
        }),
        transform: [{ translateY: tabBarTranslateY }],
      },
    });
  }, [navigation, tabBarTranslateY]);

  const onScreenTap = useCallback(
    (event: { nativeEvent: { state: GestureState } }) => {
      if (event.nativeEvent.state === GestureState.ACTIVE) {
        setIsTabBarAndElementsVisible((prev) => !prev);
      }
    },
    []
  );

  const handleScrollBegin = useCallback(() => {
    if (isTabBarAndElementsVisible) {
      setIsTabBarAndElementsVisible(false);
    }
  }, [isTabBarAndElementsVisible]);

  const handleChangeBackground = () => {
    setCurrentBgIndex(
      (prevIndex) => (prevIndex + 1) % BACKGROUND_IMAGES.length
    );
  };

  const renderItem = ({ item }: { item: ScreenListItem }): JSX.Element => (
    <View style={styles.listItemContainer}>
      <View style={styles.quoteScreenContainer}>
        <Text style={styles.quoteText}>"{item.text || ""}"</Text>
        {item.author ? (
          <Text style={styles.quoteAuthor}>- {item.author}</Text>
        ) : null}
      </View>
    </View>
  );

  // Padding for FlatList content to not be obscured by bottom elements
  const flatListPaddingBottom = isTabBarAndElementsVisible
    ? TAB_BAR_HEIGHT + MEETUP_CARD_RENDERED_HEIGHT + GAP_ABOVE_TAB_BAR + 20
    : 20;

  if (!params.quotes && currentQuotes.length === 0) {
    // Simplified check
    return (
      <SafeAreaView style={styles.safeAreaForEmptyState}>
        <ImageBackground
          source={BACKGROUND_IMAGES[currentBgIndex]}
          style={StyleSheet.absoluteFillObject}
          resizeMode="cover"
          key={currentBgIndex.toString()}
        />
        <View style={styles.centered}>
          <Text style={styles.emptyStateText}>
            No quotes to display for this category.
          </Text>
          <Pressable
            onPress={() => router.replace("/(tabs)/search")}
            style={styles.backButton}
          >
            <Text style={styles.backButtonText}>Go to Search</Text>
          </Pressable>
        </View>
        <Animated.View style={[styles.changeBgButtonWrapper, { opacity: 1 }]}>
          <TouchableOpacity
            style={styles.changeBgButton}
            onPress={handleChangeBackground}
          >
            <Ionicons name="color-palette-outline" size={26} color="#FFFFFF" />
          </TouchableOpacity>
        </Animated.View>
      </SafeAreaView>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaView style={styles.safeArea}>
        <ImageBackground
          source={BACKGROUND_IMAGES[currentBgIndex]}
          style={StyleSheet.absoluteFillObject}
          resizeMode="cover"
          key={currentBgIndex.toString()}
        />
        <TapGestureHandler onHandlerStateChange={onScreenTap}>
          <View style={styles.tappableAreaContainer}>
            <FlatList
              ref={flatListRef}
              data={listData}
              renderItem={renderItem}
              keyExtractor={(item) => item.id}
              pagingEnabled
              showsVerticalScrollIndicator={false}
              snapToInterval={SCREEN_HEIGHT}
              decelerationRate="fast"
              onScrollBeginDrag={handleScrollBegin}
              style={styles.list}
              bounces={false}
              contentContainerStyle={{ paddingBottom: flatListPaddingBottom }}
            />
          </View>
        </TapGestureHandler>

        <Animated.View
          style={[
            styles.meetupCardAnimatedWrapper,
            { transform: [{ translateY: meetupCardTranslateY }] },
            { opacity: sharedElementsOpacity },
          ]}
          pointerEvents={isTabBarAndElementsVisible ? "auto" : "none"}
        >
          <Pressable
            style={styles.meetupCardPressable}
            onPress={handleMeetupCardPress}
          >
            <LinearGradient
              colors={["#FF8C00", "#FFA500", "#FFD700"]} // Orange gradient
              style={styles.meetupCardGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.meetupTextContainer}>
                <Text style={styles.meetupTitle}>MEETUP</Text>
                <Text style={styles.meetupSubtitle}>
                  Learn more things from your mentor Face-to-Face
                </Text>
              </View>
              <View style={styles.meetupImageWrapper}>
                <MeetupImageComponent />
              </View>
            </LinearGradient>
          </Pressable>
        </Animated.View>

        <Animated.View
          style={[
            styles.changeBgButtonWrapper,
            { opacity: sharedElementsOpacity }, // Use shared opacity
          ]}
          pointerEvents={isTabBarAndElementsVisible ? "auto" : "none"}
        >
          <TouchableOpacity
            style={styles.changeBgButton}
            onPress={handleChangeBackground}
          >
            <Ionicons name="color-palette-outline" size={26} color="#FFFFFF" />
          </TouchableOpacity>
        </Animated.View>
      </SafeAreaView>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "transparent" },
  safeAreaForEmptyState: {
    flex: 1,
    backgroundColor: "#E0E0E0" /* Fallback bg */,
  },
  tappableAreaContainer: { flex: 1 },
  list: { flex: 1, backgroundColor: "transparent" },
  listItemContainer: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    backgroundColor: "transparent",
    justifyContent: "center",
    alignItems: "center",
    paddingTop: Platform.OS === "android" ? 25 : 0,
  },
  quoteScreenContainer: {
    paddingHorizontal: 20,
    backgroundColor: "transparent",
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
  },
  // Copied quote text styles from home.tsx
  quoteText: {
    // Renamed from subsequentQuoteText for consistency
    fontSize: 32,
    fontStyle: "italic",
    fontWeight: "bold",
    textAlign: "center",
    color: "#FFFFFF",
    lineHeight: 44,
    marginBottom: 20,
    textShadowColor: "rgba(0, 0, 0, 0.5)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  quoteAuthor: {
    fontSize: 18,
    textAlign: "center",
    color: "rgba(255, 255, 255, 0.85)",
    marginTop: 10,
    textShadowColor: "rgba(0, 0, 0, 0.4)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  // Meetup card styles (copied and adjusted from home.tsx)
  meetupCardAnimatedWrapper: {
    position: "absolute",
    bottom: MEETUP_CARD_BOTTOM_POSITION,
    left: 20,
    right: 20,
    zIndex: 10,
  },
  meetupCardPressable: {
    borderRadius: 20,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  meetupCardGradient: {
    borderRadius: 20,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    height: MEETUP_CARD_RENDERED_HEIGHT,
    overflow: "hidden",
  },
  meetupTextContainer: {
    flex: 1,
    paddingRight: 10,
    justifyContent: "center",
  },
  meetupTitle: {
    fontSize: 22,
    fontWeight: Platform.OS === "ios" ? "700" : "bold",
    color: "#FFFFFF",
    marginBottom: 6,
  },
  meetupSubtitle: {
    fontSize: 13,
    color: "rgba(255, 255, 255, 0.9)",
    lineHeight: 18,
  },
  meetupImageWrapper: {
    width: 85,
    height: 85,
    alignItems: "center",
    justifyContent: "center",
  },
  meetupImageStyle: {
    width: "100%",
    height: "100%",
    resizeMode: "contain",
  },
  // Theme change button styles (copied from home.tsx)
  changeBgButtonWrapper: {
    position: "absolute",
    top: Platform.OS === "android" ? 30 : 50,
    right: 15,
    zIndex: 20,
  },
  changeBgButton: {
    backgroundColor: "rgba(100, 100, 100, 0.35)",
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  // Styles for empty/loading state
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    // Removed fixed background, will use ImageBackground
  },
  emptyStateText: {
    fontSize: 18, // Made text larger
    color: "#FFFFFF", // White text
    textAlign: "center",
    marginBottom: 20,
    fontWeight: "500",
    textShadowColor: "rgba(0, 0, 0, 0.7)", // Stronger shadow
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  backButton: {
    marginTop: 20,
    backgroundColor: "rgba(0,0,0,0.5)", // Semi-transparent black
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 25, // More rounded
  },
  backButtonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});
