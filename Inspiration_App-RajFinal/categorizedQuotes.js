// categorizeQuotes.js
const fs = require("fs");
const path = require("path");

// --- 1. Define Your Categories and Keywords ---
const categoryKeywords = {
  workout: [
    "fitness",
    "exercise",
    "gym",
    "strong",
    "muscle",
    "run",
    "training",
    "sweat",
    "lift",
    "health",
    "body",
    "strength",
    "active",
    "endurance",
    "stamina",
    "athlete",
    "workout",
    "cardio",
    "weights",
    "physical",
    "motion",
    "move",
    "effort",
    "push",
    "limit",
  ],
  art: [
    "art",
    "artist",
    "paint",
    "creativity",
    "canvas",
    "sculpture",
    "design",
    "masterpiece",
    "gallery",
    "museum",
    "draw",
    "express",
    "beauty",
    "aesthetic",
    "visual",
    "palette",
    "brush",
    "chisel",
    "inspire",
    "imagine",
    "vision",
    "craft",
  ],
  travelling: [
    // Note: 'traveling' is also a common spelling
    "travel",
    "journey",
    "adventure",
    "explore",
    "wander",
    "destination",
    "voyage",
    "road",
    "map",
    "passport",
    "world",
    "discover",
    "trip",
    "tour",
    "expedition",
    "nomad",
    "sightseeing",
    "abroad",
    "roam",
    "route",
    "path",
    "distant",
  ],
  singing: [
    "sing",
    "music",
    "song",
    "melody",
    "voice",
    "harmony",
    "choir",
    "lyrics",
    "vocal",
    "tune",
    "concert",
    "opera",
    "ballad",
    "anthem",
    "perform",
    "chant",
    "aria",
    "chorus",
    "rhythm",
  ],
  work: [
    "work",
    "job",
    "career",
    "effort",
    "business",
    "success",
    "task",
    "office",
    "profession",
    "achieve",
    "deadline",
    "project",
    "employment",
    "labor",
    "industry",
    "occupation",
    "duty",
    "grind",
    "productivity",
    "endeavor",
    "company",
  ],
  love: [
    "love",
    "heart",
    "passion",
    "romance",
    "affection",
    "darling",
    "soulmate",
    "relationship",
    "adore",
    "cherish",
    "beloved",
    "emotion",
    "feeling",
    "desire",
    "devotion",
    "intimacy",
    "kindred",
    "sweetheart",
    "tenderness",
  ],
  inspiration: [
    "inspire",
    "dream",
    "achieve",
    "motivation",
    "potential",
    "believe",
    "aspire",
    "encourage",
    "hope",
    "vision",
    "uplift",
    "spirit",
    "imagine",
    "create",
    "positive",
    "catalyst",
    "spark",
    "ambition",
    "goal",
  ],
  life: [
    "life",
    "live",
    "moment",
    "exist",
    "journey",
    "purpose",
    "experience",
    "time",
    "breath",
    "mankind",
    "humanity",
    "being",
    "reality",
    "world",
    "everyday",
    "mortal",
    "vitality",
    "existence",
    "story",
    "chapter",
  ],
  happiness: [
    "happy",
    "joy",
    "smile",
    "laugh",
    "pleasure",
    "content",
    "bliss",
    "cheerful",
    "delight",
    "gladness",
    "elation",
    "glee",
    "positive",
    "well-being",
    "fulfill",
    "bright",
    "sunny",
    "upbeat",
  ],
  motivation: [
    "motivate",
    "drive",
    "ambition",
    "goal",
    "purpose",
    "focus",
    "dedication",
    "persevere",
    "strength",
    "encourage",
    "action",
    "achieve",
    "inspire",
    "willpower",
    "desire",
    "incentive",
    "stimulus",
    "momentum",
  ],
  friendship: [
    "friend",
    "companion",
    "bond",
    "trust",
    "loyalty",
    "support",
    "company",
    "partner",
    "ally",
    "kinship",
    "brotherhood",
    "sisterhood",
    "camaraderie",
    "confidant",
    "pal",
    "buddy",
    "together",
  ],
  nature: [
    "nature",
    "earth",
    "tree",
    "flower",
    "mountain",
    "ocean",
    "sky",
    "sun",
    "moon",
    "forest",
    "wild",
    "season",
    "landscape",
    "environment",
    "planet",
    "elements",
    "river",
    "sea",
    "stars",
    "universe",
    "green",
    "bloom",
  ],
  wisdom: [
    "wise",
    "wisdom",
    "knowledge",
    "learn",
    "understand",
    "truth",
    "insight",
    "proverb",
    "philosophy",
    "experience",
    "mind",
    "lesson",
    "teach",
    "sage",
    "reflect",
    "contemplate",
    "enlighten",
    "judgment",
  ],
  humor: [
    "humor",
    "funny",
    "laugh",
    "joke",
    "silly",
    "comedy",
    "wit",
    "chuckle",
    "smile",
    "jest",
    "amuse",
    "playful",
    "lighthearted",
    "jester",
    "banter",
    "irony",
  ],
  success: [
    "success",
    "achieve",
    "win",
    "goal",
    "triumph",
    "prosper",
    "accomplish",
    "victory",
    "fortune",
    "excel",
    "attain",
    "prevail",
    "mastery",
    "summit",
    "breakthrough",
    "milestone",
    "flourish",
  ],
  perseverance: [
    "persevere",
    "endure",
    "persist",
    "grit",
    "determination",
    "resilience",
    "patience",
    "steadfast",
    "unwavering",
    "tenacity",
    "resolve",
    "dedication",
    "commitment",
    "never give up",
    "keep going",
  ],
  change: [
    "change",
    "transform",
    "evolve",
    "adapt",
    "grow",
    "shift",
    "new",
    "different",
    "transition",
    "progress",
    "metamorphosis",
    "innovation",
    "revolution",
    "adjust",
    "modify",
    "alter",
    "renewal",
  ],
  dreams: [
    "dream",
    "vision",
    "aspiration",
    "goal",
    "hope",
    "wish",
    "fantasy",
    "ambition",
    "imagine",
    "desire",
    "yearn",
    "pursuit",
    "objective",
    "star",
    "future",
  ],
  courage: [
    "courage",
    "brave",
    "fearless",
    "bold",
    "valor",
    "strength",
    "daring",
    "heroic",
    "guts",
    "spirit",
    "heart",
    "nerve",
    "defy",
    "stand tall",
    "undaunted",
  ],
  gratitude: [
    "grateful",
    "thankful",
    "appreciation",
    "thanks",
    "blessing",
    "acknowledge",
    "recognize",
    "praise",
    "grace",
    "contentment",
    "appreciate",
    "value",
    "cherish",
  ],
  kindness: [
    "kind",
    "compassion",
    "gentle",
    "caring",
    "empathy",
    "benevolence",
    "generous",
    "goodwill",
    "humane",
    "charity",
    "tender",
    "thoughtful",
    "warmth",
    "help",
  ],
  learning: [
    "learn",
    "knowledge",
    "study",
    "education",
    "discover",
    "teach",
    "wisdom",
    "grow",
    "skill",
    "student",
    "mind",
    "insight",
    "curiosity",
    "explore",
    "school",
    "university",
  ],
  mindfulness: [
    "mindful",
    "present",
    "aware",
    "meditate",
    "focus",
    "calm",
    "peace",
    "observe",
    "conscious",
    "serene",
    "stillness",
    "breathe",
    "center",
    "zen",
    "clarity",
    "presence",
  ],
  "famous people": [
    // Less about keywords in quote, more about author name if available
    // This category is harder with keywords in the text itself.
    // You might primarily rely on author names or phrases like "said by", "quote by"
    // For now, we'll keep it light or focus on author matching if your data has it.
    "biography",
    "legend",
    "icon",
    "celebrity", // these are very broad
  ],
  // 'general' will be the fallback, so no specific keywords for it.
};

// --- Paths ---
// Assuming this script is in your project root, and assets are in app/assets/
const inputFilePath = path.join(
  __dirname,
  "app",
  "assets",
  "data",
  "quotes2.json"
);
const outputFilePath = path.join(
  __dirname,
  "app",
  "assets",
  "data",
  "quotes3_categorized.json"
);

// --- Helper Function to Assign Category ---
function assignCategory(quoteText, quoteAuthor) {
  const textToSearch = `${quoteText.toLowerCase()} ${
    quoteAuthor ? quoteAuthor.toLowerCase() : ""
  }`;

  // --- STRATEGY: Prioritize more specific categories first if there's overlap ---
  // You can re-order the keys in categoryKeywords or create a priority list here.
  // For now, it iterates in the order they are defined in categoryKeywords.

  for (const category in categoryKeywords) {
    // Special handling for 'famous people' - might be better to check author against a list
    // if (category === "famous people" && quoteAuthor) {
    //   // Add logic here if you have a list of famous authors
    //   // if (listOfFamousAuthors.includes(quoteAuthor.toLowerCase())) return category;
    //   continue; // Skip keyword search for this if relying on author only
    // }

    for (const keyword of categoryKeywords[category]) {
      const regex = new RegExp(`\\b${keyword}\\b`, "i");
      if (regex.test(textToSearch)) {
        return category;
      }
    }
  }
  return "general";
}

// --- Main Script Logic (remains the same as your provided version) ---
try {
  console.log(`Reading quotes from: ${inputFilePath}`);
  const rawQuotesData = fs.readFileSync(inputFilePath, "utf8");
  const quotesArray = JSON.parse(rawQuotesData);

  if (!Array.isArray(quotesArray)) {
    console.error("Error: Input JSON is not an array.");
    process.exit(1);
  }

  console.log(`Found ${quotesArray.length} quotes. Starting categorization...`);
  let categorizedCounts = {}; // To track how many fall into each category

  const categorizedQuotes = quotesArray.map((quote, index) => {
    const text = quote.quoteText || "Missing Text";
    const author = quote.quoteAuthor || "Unknown";
    const category = assignCategory(text, author);

    categorizedCounts[category] = (categorizedCounts[category] || 0) + 1; // Count categories

    const id = `q2-${Date.now()}-${index}-${Math.random()
      .toString(16)
      .slice(2)}`;

    if (index > 0 && index % 5000 === 0) {
      console.log(`Processed ${index} quotes...`);
    }

    return {
      id: id,
      text: text,
      author: author,
      category: category,
    };
  });

  console.log("--- Categorization Summary ---");
  for (const cat in categorizedCounts) {
    console.log(`${cat}: ${categorizedCounts[cat]}`);
  }
  console.log("-----------------------------");

  console.log(
    `Categorization complete. Writing ${categorizedQuotes.length} quotes to: ${outputFilePath}`
  );
  fs.writeFileSync(
    outputFilePath,
    JSON.stringify(categorizedQuotes, null, 2),
    "utf8"
  );
  console.log("Successfully wrote categorized quotes!");
} catch (error) {
  console.error("An error occurred:", error);
}
