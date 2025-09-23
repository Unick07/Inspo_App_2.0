// app/(tabs)/home.tsx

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
  ViewToken,
  Image,
  Animated,
  Easing,
  Platform,
  Pressable,
  Linking,
  TouchableOpacity,
} from "react-native";
import {
  useNavigation,
  NavigationProp,
  ParamListBase,
} from "@react-navigation/native";
import { TAB_BAR_HEIGHT } from "./_layout";
import {
  TapGestureHandler,
  State as GestureState,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

// --- Import from quoteService ---
import {
  getRandomizedQuotesForHome,
  CategorizedQuote,
  QuoteCategory,
} from "../../services/quoteService";

// --- Data Structures and Data ---
interface ListItem extends Omit<CategorizedQuote, "category"> {
  type: "initial" | "quote";
  category?: QuoteCategory;
}

const firstQuoteText = "Everything is Hard Before it is Easy";

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get("window");

const BACKGROUND_IMAGES: ImageSourcePropType[] = [
  require("../assets/background3.jpg"),
  require("../assets/nature2.gif"),
  require("../assets/background1.jpg"),
  require("../assets/background4.jpg"),
  require("../assets/background5.jpg"),
  require("../assets/background2.jpg"),
  require("../assets/nature.gif"),
];

const MeetupImageComponent = (): JSX.Element => (
  <Image
    source={require("../assets/meetup.png") as ImageSourcePropType}
    style={styles.meetupImageStyle}
  />
);

const MEETUP_CARD_RENDERED_HEIGHT = 120;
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

export default function Home(): JSX.Element {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const [isInitialVisible, setIsInitialVisible] = useState(true);
  const [isTabBarManuallyShown, setIsTabBarManuallyShown] = useState(false);
  const [randomizedQuotes, setRandomizedQuotes] = useState<CategorizedQuote[]>(
    []
  );
  const [currentBgIndex, setCurrentBgIndex] = useState(0);

  const isInitialVisibleRef = useRef(true);
  const isTabBarManuallyShownRef = useRef(false);

  const initialScreenContentOpacity = useRef(
    new Animated.Value(isInitialVisible ? 1 : 0)
  ).current;
  const flatListRef = useRef<FlatList<ListItem>>(null);

  const shouldShowElementsInitially = isInitialVisible || isTabBarManuallyShown;
  const tabBarTranslateY = useRef(
    new Animated.Value(
      shouldShowElementsInitially ? 0 : TAB_BAR_HEIGHT + TAB_BAR_HIDE_BUFFER
    )
  ).current;
  const meetupCardTranslateY = useRef(
    new Animated.Value(
      shouldShowElementsInitially ? 0 : MEETUP_CARD_ANIMATION_OFFSET
    )
  ).current;
  const sharedElementsOpacity = useRef(
    new Animated.Value(shouldShowElementsInitially ? 1 : 0)
  ).current;

  const currentTabBarAnimation = useRef<Animated.CompositeAnimation | null>(
    null
  );
  const currentMeetupAnimation = useRef<Animated.CompositeAnimation | null>(
    null
  );
  const currentSharedElementsAnimation =
    useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    setRandomizedQuotes(getRandomizedQuotesForHome(5000));
  }, []);

  const listData = useMemo<ListItem[]>(
    () => [
      {
        id: "initial-screen",
        type: "initial",
        text: firstQuoteText,
        category: "workout",
      },
      ...randomizedQuotes.map((q) => ({
        id: q.id,
        text: q.text,
        author: q.author,
        category: q.category,
        type: "quote" as const,
      })),
    ],
    [randomizedQuotes]
  );

  useEffect(() => {
    isInitialVisibleRef.current = isInitialVisible;
  }, [isInitialVisible]);
  useEffect(() => {
    isTabBarManuallyShownRef.current = isTabBarManuallyShown;
  }, [isTabBarManuallyShown]);

  useEffect(() => {
    Animated.timing(initialScreenContentOpacity, {
      toValue: isInitialVisible ? 1 : 0,
      duration: 200,
      easing: Easing.ease,
      useNativeDriver: true,
    }).start();
  }, [isInitialVisible, initialScreenContentOpacity]);

  useEffect(() => {
    const shouldShowAnimatedElements =
      isInitialVisible || isTabBarManuallyShown;

    if (currentTabBarAnimation.current) currentTabBarAnimation.current.stop();
    if (currentMeetupAnimation.current) currentMeetupAnimation.current.stop();
    if (currentSharedElementsAnimation.current)
      currentSharedElementsAnimation.current.stop();

    currentTabBarAnimation.current = Animated.timing(tabBarTranslateY, {
      toValue: shouldShowAnimatedElements
        ? 0
        : TAB_BAR_HEIGHT + TAB_BAR_HIDE_BUFFER,
      duration: 300,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    currentTabBarAnimation.current.start();

    currentMeetupAnimation.current = Animated.timing(meetupCardTranslateY, {
      toValue: shouldShowAnimatedElements ? 0 : MEETUP_CARD_ANIMATION_OFFSET,
      duration: 350,
      delay:
        shouldShowAnimatedElements && isInitialVisible
          ? 100
          : shouldShowAnimatedElements
          ? 50
          : 0,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    currentMeetupAnimation.current.start();

    currentSharedElementsAnimation.current = Animated.timing(
      sharedElementsOpacity,
      {
        toValue: shouldShowAnimatedElements ? 1 : 0,
        duration: 300,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }
    );
    currentSharedElementsAnimation.current.start();
  }, [
    isInitialVisible,
    isTabBarManuallyShown,
    tabBarTranslateY,
    meetupCardTranslateY,
    sharedElementsOpacity,
  ]);

  useEffect(() => {
    navigation.setOptions({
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
          android: { elevation: 10 },
        }),
        transform: [{ translateY: tabBarTranslateY }],
      },
    });
  }, [navigation, tabBarTranslateY]);

  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 51 }).current;
  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: Array<ViewToken> }) => {
      const firstItemCurrentlyVisible = viewableItems.some(
        (item) => item.item.id === "initial-screen" && item.isViewable
      );
      if (firstItemCurrentlyVisible !== isInitialVisibleRef.current) {
        setIsInitialVisible(firstItemCurrentlyVisible);
        if (firstItemCurrentlyVisible && isTabBarManuallyShownRef.current) {
          setIsTabBarManuallyShown(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    const parentNav = navigation.getParent();
    if (!parentNav) return;
    const unsubscribe = parentNav.addListener("tabPress" as any, (e: any) => {
      const targetRouteKey = e.target;
      const currentRouteKey =
        navigation.getState()?.routes[navigation.getState()?.index]?.key;
      const isHomeTabPressed = targetRouteKey === currentRouteKey;
      if (
        isHomeTabPressed &&
        !isInitialVisibleRef.current &&
        flatListRef.current
      ) {
        e.preventDefault();
        flatListRef.current.scrollToIndex({ index: 0, animated: true });
      }
      if (isTabBarManuallyShownRef.current) {
        setIsTabBarManuallyShown(false);
      }
    });
    return unsubscribe;
  }, [navigation]);

  const onScreenTap = useCallback(
    (event: { nativeEvent: { state: GestureState } }) => {
      if (event.nativeEvent.state === GestureState.ACTIVE) {
        if (!isInitialVisibleRef.current) {
          setIsTabBarManuallyShown((prevState) => !prevState);
        }
      }
    },
    []
  );

  const handleScrollBegin = useCallback(() => {
    if (isTabBarManuallyShownRef.current) {
      setIsTabBarManuallyShown(false);
    }
  }, []);

  const handleChangeBackground = () => {
    setCurrentBgIndex(
      (prevIndex) => (prevIndex + 1) % BACKGROUND_IMAGES.length
    );
  };

  const renderItem = ({ item }: { item: ListItem }): JSX.Element => {
    const itemContainerStyle = [styles.listItemContainer];
    if (item.type === "initial") {
      return (
        <View style={itemContainerStyle}>
          <Animated.View
            style={[
              styles.initialScreenTextsContainer,
              { opacity: initialScreenContentOpacity },
            ]}
            pointerEvents={isInitialVisible ? "auto" : "none"}
          >
            <View style={styles.headerContainer}>
              <Text style={styles.headerText}>Hi, Welcome</Text>
            </View>
            <View style={styles.initialQuoteCard}>
              <Text style={styles.initialQuoteText}>"{firstQuoteText}"</Text>
            </View>
          </Animated.View>
        </View>
      );
    } else {
      return (
        <View style={itemContainerStyle}>
          <View style={styles.quoteScreenContainer}>
            <Text style={styles.subsequentQuoteText}>"{item.text || ""}"</Text>
            {item.author ? (
              <Text style={styles.quoteAuthor}>- {item.author}</Text>
            ) : null}
          </View>
        </View>
      );
    }
  };

  const getFlatListPaddingBottom = () => {
    if (isInitialVisible || isTabBarManuallyShown) {
      return (
        TAB_BAR_HEIGHT + MEETUP_CARD_RENDERED_HEIGHT + GAP_ABOVE_TAB_BAR + 20
      );
    }
    return 20;
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaView style={styles.safeArea}>
        <ImageBackground
          source={BACKGROUND_IMAGES[currentBgIndex]}
          style={StyleSheet.absoluteFillObject}
          resizeMode="cover"
          key={currentBgIndex.toString()}
          // --- MODIFICATION START ---
          blurRadius={Platform.OS === "ios" ? 0 : 0} // Adjust blur strength as needed
          // You can also use imageStyle for more complex styling if needed:
          // imageStyle={{ blurRadius: 5 }}
          // --- MODIFICATION END ---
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
              viewabilityConfig={viewabilityConfig}
              onViewableItemsChanged={onViewableItemsChanged}
              onScrollBeginDrag={handleScrollBegin}
              style={styles.list}
              bounces={false}
              contentContainerStyle={{
                paddingBottom: getFlatListPaddingBottom(),
              }}
            />
          </View>
        </TapGestureHandler>

        <Animated.View
          style={[
            styles.meetupCardAnimatedWrapper,
            { transform: [{ translateY: meetupCardTranslateY }] },
            { opacity: sharedElementsOpacity },
          ]}
          pointerEvents={
            isInitialVisible || isTabBarManuallyShown ? "auto" : "none"
          }
        >
          <Pressable
            style={styles.meetupCardPressable}
            onPress={handleMeetupCardPress}
          >
            <LinearGradient
              colors={["#FF8C00", "#FFA500", "#FFD700"]}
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
            { opacity: sharedElementsOpacity },
          ]}
          pointerEvents={
            isInitialVisible || isTabBarManuallyShown ? "auto" : "none"
          }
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
  tappableAreaContainer: { flex: 1 },
  list: { flex: 1, backgroundColor: "transparent" },
  listItemContainer: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    backgroundColor: "transparent",
    justifyContent: "center",
    alignItems: "center",
  },
  initialScreenTextsContainer: {
    flex: 1,
    width: "100%",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: Platform.OS === "android" ? 65 : 55,
    paddingBottom: MEETUP_CARD_RENDERED_HEIGHT + GAP_ABOVE_TAB_BAR + 20,
    backgroundColor: "transparent", // Ensure this is transparent so blur shows
  },
  headerContainer: {
    alignItems: "center",
  },
  headerText: {
    fontSize: 30,
    textAlign: "center",
    fontWeight: "bold",
    color: "#FFFFFF",
    textShadowColor: "rgba(0, 0, 0, 0.4)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  initialQuoteCard: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    width: "90%",
  },
  initialQuoteText: {
    fontSize: 30,
    fontStyle: "italic",
    fontWeight: "bold",
    textAlign: "center",
    color: "#FFFFFF",
    lineHeight: 42,
    paddingHorizontal: 10,
    textShadowColor: "rgba(0, 0, 0, 0.5)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  quoteScreenContainer: {
    paddingHorizontal: 20,
    backgroundColor: "transparent", // Ensure this is transparent so blur shows
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
  },
  subsequentQuoteText: {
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
});
