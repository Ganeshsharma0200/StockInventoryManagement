export type FoodStorageItem = {
  id: string;
  name: string;
  aliases: string[];
  storageMethod: "refrigerator" | "freezer" | "pantry";
  minDays: number;
  maxDays: number;
  guidance: string;
  warning: string;
  sourceName: string;
  sourceUrl: string;
  reviewedAt: string;
};

export const foodStorageData: FoodStorageItem[] = [
  { id: "cooked-chicken-fridge", name: "Cooked chicken", aliases: ["chicken leftovers", "rotisserie chicken"], storageMethod: "refrigerator", minDays: 3, maxDays: 4, guidance: "Keep refrigerated at 40°F or below in a sealed container.", warning: "Discard if it smells off, feels slimy, or was left out over 2 hours.", sourceName: "FoodSafety.gov", sourceUrl: "https://www.foodsafety.gov/food-safety-charts/cold-food-storage-charts", reviewedAt: "2026-07-10" },
  { id: "ground-beef-fridge", name: "Ground beef", aliases: ["hamburger meat", "minced beef"], storageMethod: "refrigerator", minDays: 1, maxDays: 2, guidance: "Use quickly after purchase or freeze for longer storage.", warning: "Do not use if odor, color, or texture seems unsafe.", sourceName: "FoodSafety.gov", sourceUrl: "https://www.foodsafety.gov/food-safety-charts/cold-food-storage-charts", reviewedAt: "2026-07-10" },
  { id: "eggs-fridge", name: "Eggs", aliases: ["shell eggs"], storageMethod: "refrigerator", minDays: 21, maxDays: 35, guidance: "Store in the carton in the refrigerator, not the door.", warning: "Discard cracked or dirty eggs.", sourceName: "FoodSafety.gov", sourceUrl: "https://www.foodsafety.gov/food-safety-charts/cold-food-storage-charts", reviewedAt: "2026-07-10" },
  { id: "milk-fridge", name: "Milk", aliases: ["dairy milk"], storageMethod: "refrigerator", minDays: 5, maxDays: 7, guidance: "Use within about a week after opening when kept cold.", warning: "Discard sour-smelling or curdled milk.", sourceName: "USDA", sourceUrl: "https://ask.usda.gov/", reviewedAt: "2026-07-10" },
  { id: "rice-pantry", name: "White rice", aliases: ["uncooked rice"], storageMethod: "pantry", minDays: 365, maxDays: 730, guidance: "Store dry rice in a cool, dry, sealed container.", warning: "Discard if insects, moisture, or mold appear.", sourceName: "USDA", sourceUrl: "https://ask.usda.gov/", reviewedAt: "2026-07-10" },
  { id: "bread-freezer", name: "Bread", aliases: ["sliced bread"], storageMethod: "freezer", minDays: 60, maxDays: 90, guidance: "Wrap tightly before freezing to reduce freezer burn.", warning: "Discard moldy bread; do not just remove the moldy part.", sourceName: "FoodSafety.gov", sourceUrl: "https://www.foodsafety.gov/", reviewedAt: "2026-07-10" },
  { id: "leftover-pizza-fridge", name: "Pizza leftovers", aliases: ["leftover pizza"], storageMethod: "refrigerator", minDays: 3, maxDays: 4, guidance: "Refrigerate within 2 hours and reheat thoroughly.", warning: "Discard if left at room temperature too long.", sourceName: "FoodSafety.gov", sourceUrl: "https://www.foodsafety.gov/", reviewedAt: "2026-07-10" },
  { id: "bell-pepper-fridge", name: "Bell pepper", aliases: ["capsicum", "sweet pepper"], storageMethod: "refrigerator", minDays: 7, maxDays: 14, guidance: "Store whole peppers in the crisper drawer.", warning: "Discard if moldy, slimy, or very soft.", sourceName: "USDA", sourceUrl: "https://ask.usda.gov/", reviewedAt: "2026-07-10" },
];
