// app/(tabs)/search.tsx

import React, { useState, useEffect, useMemo } from "react";
import {
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ImageSourcePropType,
  FlatList,
  Keyboard,
  ActivityIndicator,
  Alert,
} from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";

// --- Import from quoteService ---
import {
  getAllQuotes,
  getQuotesByCategory,
  searchQuotes,
  CategorizedQuote,
  QuoteCategory,
  VALID_QUOTE_CATEGORIES, // Import all valid categories
} from "../../services/quoteService"; // VERIFY PATH

// ... (Icon Components: WorkoutIcon, ArtIcon, etc. - remain the same)
const WorkoutIcon = (): JSX.Element => (
  <Image
    source={require("../assets/workout.png")}
    style={styles.categoryIconImage}
  />
);
const ArtIcon = (): JSX.Element => (
  <Image
    source={require("../assets/art.png")}
    style={styles.categoryIconImage}
  />
);
const TravellingIcon = (): JSX.Element => (
  <Image
    source={require("../assets/travelling.png")}
    style={styles.categoryIconImage}
  />
);
const SingingIcon = (): JSX.Element => (
  <Image
    source={require("../assets/singing.png")}
    style={styles.categoryIconImage}
  />
);
const WorkIcon = (): JSX.Element => (
  <Image
    source={require("../assets/work.png")}
    style={styles.categoryIconImage}
  />
);
const LoveIcon = (): JSX.Element => (
  <Image
    source={require("../assets/love.png")}
    style={styles.categoryIconImage}
  />
);

// --- Define categories for main card display ---
const MAIN_DISPLAY_CATEGORIES_DATA: {
  name: QuoteCategory;
  IconComponent: () => JSX.Element;
  label: string;
  gradientColors: [string, string, ...string[]];
}[] = [
  // Your existing 6 categories for cards
  {
    name: "workout",
    IconComponent: WorkoutIcon,
    label: "Workout",
    gradientColors: ["#A1FFCE", "#FAFFD1"],
  },
  {
    name: "art",
    IconComponent: ArtIcon,
    label: "Art",
    gradientColors: ["#FFD1FF", "#B3E5FC"],
  },
  {
    name: "travelling",
    IconComponent: TravellingIcon,
    label: "Travelling",
    gradientColors: ["#FFDDC1", "#FFABAB"],
  },
  {
    name: "singing",
    IconComponent: SingingIcon,
    label: "Singing",
    gradientColors: ["#CFD9DF", "#E2EBF0"],
  },
  {
    name: "work",
    IconComponent: WorkIcon,
    label: "Work",
    gradientColors: ["#D4FC79", "#96E6A1"],
  },
  {
    name: "love",
    IconComponent: LoveIcon,
    label: "Love",
    gradientColors: ["#FFC3A0", "#FFABAB"],
  },
];

export default function SearchScreen(): JSX.Element {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [searchResults, setSearchResults] = useState<CategorizedQuote[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [highlightedCategory, setHighlightedCategory] =
    useState<QuoteCategory | null>(null);
  const [isShowingExtraCategories, setIsShowingExtraCategories] =
    useState<boolean>(false); // New state

  const allQuotes = useMemo(() => getAllQuotes(), []);

  // Derive the list of "extra" categories not shown in main cards
  const extraCategories = useMemo(() => {
    const mainCategoryNames = MAIN_DISPLAY_CATEGORIES_DATA.map(
      (cat) => cat.name
    );
    return VALID_QUOTE_CATEGORIES.filter(
      (cat) => !mainCategoryNames.includes(cat) && cat !== "general" // Optionally exclude 'general' too
    ).sort(); // Sort alphabetically
  }, []); // Depends only on constants

  useEffect(() => {
    // When switching to/from extra categories view, or when search term clears
    if (isShowingExtraCategories || searchTerm.trim().length === 0) {
      setSearchResults([]); // Clear previous search results
    }

    if (searchTerm.trim().length > 0 && !isShowingExtraCategories) {
      setIsLoading(true);
      try {
        const results = searchQuotes(searchTerm);
        setSearchResults(results);
      } catch (error) {
        console.error("Error executing searchQuotes:", error);
        Alert.alert(
          "Search Error",
          "An unexpected error occurred during search."
        );
        setSearchResults([]);
      } finally {
        setIsLoading(false);
      }
    }
  }, [searchTerm, allQuotes, isShowingExtraCategories]);

  const handleCategoryPress = (category: QuoteCategory) => {
    Keyboard.dismiss();
    setHighlightedCategory(category); // For main cards, if needed
    setIsShowingExtraCategories(false); // Ensure we are not in extra categories view
    setSearchTerm(""); // Clear search term when a category is pressed

    const categoryQuotes = getQuotesByCategory(category);
    if (categoryQuotes.length > 0) {
      router.push({
        pathname: "/(tabs)/categorizedQuotes", // Or just "categorizedQuotes" if preferred
        params: {
          quotes: JSON.stringify(categoryQuotes),
          categoryName: category.charAt(0).toUpperCase() + category.slice(1), // Capitalize for display
        },
      });
    } else {
      Alert.alert("No Quotes", `No quotes found for "${category}" category.`);
    }
  };

  const handleClearSearch = () => {
    setSearchTerm("");
    setHighlightedCategory(null);
    setIsShowingExtraCategories(false); // Go back to main category cards view
    Keyboard.dismiss();
  };

  // Modified to toggle the "extra categories" view
  const handleFilterPress = () => {
    Keyboard.dismiss();
    setSearchTerm(""); // Clear search term when toggling filter view
    setHighlightedCategory(null);
    setIsShowingExtraCategories((prev) => !prev); // Toggle the view
  };

  const renderQuoteItem = ({ item }: { item: CategorizedQuote }) => (
    <View style={styles.quoteItem}>
      <Text style={styles.quoteText}>"{item.text}"</Text>
      {item.author && <Text style={styles.quoteAuthor}>- {item.author}</Text>}
      <Text style={styles.quoteCategoryLabel}>Category: {item.category}</Text>
    </View>
  );

  const renderMainCategoryCard = ({
    item,
  }: {
    item: (typeof MAIN_DISPLAY_CATEGORIES_DATA)[0];
  }) => (
    <TouchableOpacity
      style={styles.categoryCardTouchable}
      onPress={() => handleCategoryPress(item.name)}
    >
      <LinearGradient
        colors={item.gradientColors}
        style={[
          styles.categoryCardGradient,
          highlightedCategory === item.name && styles.selectedCategoryCard,
        ]}
        start={{ x: 0.1, y: 0.1 }}
        end={{ x: 0.9, y: 0.9 }}
      >
        <View style={styles.categoryIconWrapper}>
          <item.IconComponent />
        </View>
      </LinearGradient>
      <View style={styles.categoryTextPill}>
        <Text style={styles.categoryText}>{item.label}</Text>
      </View>
    </TouchableOpacity>
  );

  // New renderer for the "extra categories" list
  const renderExtraCategoryItem = ({
    item: category,
  }: {
    item: QuoteCategory;
  }) => (
    <TouchableOpacity
      style={styles.extraCategoryItem}
      onPress={() => handleCategoryPress(category)}
    >
      <Text style={styles.extraCategoryText}>
        {/* Capitalize first letter for display */}
        {category.charAt(0).toUpperCase() + category.slice(1)}
      </Text>
      <Text style={styles.extraCategoryArrow}>›</Text>
    </TouchableOpacity>
  );

  // Determine what content to show
  const showMainCategories =
    !isShowingExtraCategories && searchTerm.trim().length === 0;
  const showSearchResultsList =
    !isShowingExtraCategories && searchTerm.trim().length > 0;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.searchBarContainer}>
          <Image
            source={require("../assets/search2.png")}
            style={styles.searchIconStyle}
          />
          <TextInput
            placeholder={
              isShowingExtraCategories
                ? "Select from list below or clear filter"
                : "Search all quotes..."
            }
            placeholderTextColor="#94A3B8"
            style={styles.searchInput}
            value={searchTerm}
            onChangeText={(text) => {
              setSearchTerm(text);
              if (isShowingExtraCategories && text.trim().length > 0) {
                setIsShowingExtraCategories(false); // Switch back to search if user types
              }
            }}
            returnKeyType="search"
            onSubmitEditing={() => Keyboard.dismiss()}
            editable={!isShowingExtraCategories} // Optionally disable search bar when showing extra categories
          />
          {searchTerm.length > 0 &&
            !isShowingExtraCategories && ( // Show clear only for text search
              <TouchableOpacity
                onPress={handleClearSearch}
                style={styles.clearButtonContainer}
              >
                <Text style={styles.clearButtonText}>Clear</Text>
              </TouchableOpacity>
            )}
          <TouchableOpacity
            onPress={handleFilterPress}
            style={styles.filterButton}
          >
            <Image
              source={
                isShowingExtraCategories
                  ? require("../assets/close.png")
                  : require("../assets/filter.png")
              } // Change icon
              style={styles.filterIconStyle}
            />
          </TouchableOpacity>
        </View>

        {/* Display "Showing filter for: CategoryName" if a category from extra list was picked */}
        {/* This part is tricky as results are immediately shown on CategorizedQuotesScreen */}
        {/* We might not need to show the active filter here if navigation happens instantly */}

        {isLoading ? (
          <ActivityIndicator
            size="large"
            color="#333"
            style={styles.loadingIndicator}
          />
        ) : isShowingExtraCategories ? (
          <View>
            <Text style={styles.extraCategoriesHeader}>More Categories</Text>
            <FlatList
              key="extra-categories-list"
              data={extraCategories}
              renderItem={renderExtraCategoryItem}
              keyExtractor={(item) => item}
              showsVerticalScrollIndicator={false}
              ItemSeparatorComponent={() => <View style={styles.separator} />}
            />
          </View>
        ) : showMainCategories ? (
          <FlatList
            key="main-categories-list"
            data={MAIN_DISPLAY_CATEGORIES_DATA}
            renderItem={renderMainCategoryCard}
            keyExtractor={(item) => item.name}
            numColumns={2}
            columnWrapperStyle={styles.categoryRow}
            showsVerticalScrollIndicator={false}
          />
        ) : showSearchResultsList ? (
          <FlatList
            key="search-results-list"
            data={searchResults}
            renderItem={renderQuoteItem}
            keyExtractor={(item: CategorizedQuote) =>
              item.id || `fallback-${Math.random()}`
            }
            style={styles.resultsList}
            ListEmptyComponent={
              <Text style={styles.emptyResultsText}>
                No quotes found matching "{searchTerm}".
              </Text>
            }
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          />
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#fff" },
  container: {
    flex: 1,
    paddingHorizontal: 15,
    paddingTop: 20,
  },
  searchBarContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1F5F9",
    borderRadius: 10,
    paddingHorizontal: 12,
    marginBottom: 25,
  },
  searchIconStyle: {
    width: 20,
    height: 20,
    marginRight: 8,
    resizeMode: "contain",
  },
  searchInput: { flex: 1, paddingVertical: 12, fontSize: 16, color: "#333" },
  clearButtonContainer: { paddingLeft: 8, paddingVertical: 8 },
  clearButtonText: { color: "#4B0082", fontWeight: "600" },
  filterButton: { paddingLeft: 10, paddingVertical: 8 },
  filterIconStyle: { width: 22, height: 22, resizeMode: "contain" },

  categoryRow: { justifyContent: "space-between" },
  categoryCardTouchable: {
    width: "48%",
    marginBottom: 20,
    borderRadius: 18,
    position: "relative",
  },
  categoryCardGradient: {
    borderRadius: 18,
    height: 140,
    alignItems: "center",
    justifyContent: "center",
  },
  selectedCategoryCard: {
    opacity: 0.9 /* Consider adding a border or other visual cue */,
  },
  categoryIconWrapper: {
    width: "70%",
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  categoryIconImage: { width: "100%", height: "100%", resizeMode: "contain" },
  categoryTextPill: {
    position: "absolute",
    bottom: 10,
    right: 10,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    paddingVertical: 5,
    paddingHorizontal: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3,
  },
  categoryText: { fontSize: 14, fontWeight: "600", color: "#000000" },

  resultsList: { flex: 1 },
  quoteItem: {
    backgroundColor: "#f9f9f9",
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    marginBottom: 10,
    borderRadius: 8,
  },
  quoteText: {
    fontSize: 16,
    fontStyle: "italic",
    color: "#333",
    lineHeight: 22,
  },
  quoteAuthor: {
    fontSize: 14,
    textAlign: "right",
    color: "#777",
    marginTop: 5,
  },
  quoteCategoryLabel: {
    fontSize: 12,
    color: "#aaa",
    marginTop: 8,
    fontStyle: "italic",
  },

  emptyResultsText: {
    textAlign: "center",
    marginTop: 50,
    fontSize: 16,
    color: "gray",
  },
  loadingIndicator: { flex: 1, justifyContent: "center", alignItems: "center" },

  // Styles for "Extra Categories" list
  extraCategoriesHeader: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 15,
    paddingLeft: 5, // Align with list items
  },
  extraCategoryItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 5, // Minimal horizontal padding for items
    // borderBottomWidth: 1, // Optional separator, use ItemSeparatorComponent instead
    // borderBottomColor: '#f0f0f0',
  },
  extraCategoryText: {
    fontSize: 17,
    color: "#444",
  },
  extraCategoryArrow: {
    fontSize: 18,
    color: "#888",
  },
  separator: {
    height: 1,
    backgroundColor: "#f0f0f0",
    marginLeft: 5, // Align separator if items have padding
  },
});
