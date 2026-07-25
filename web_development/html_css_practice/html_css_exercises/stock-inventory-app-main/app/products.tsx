import { View, Text, ScrollView, TouchableOpacity, TextInput, FlatList, ActivityIndicator, RefreshControl } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";
import { useRouter } from "expo-router";
import { useCallback, useState, useMemo } from "react";
import { useColors } from "@/hooks/use-colors";
import { IconSymbol } from "@/components/ui/icon-symbol";
import * as Haptics from "expo-haptics";

export default function ProductsScreen() {
  const router = useRouter();
  const colors = useColors();
  const { user, isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState<string | null>(null);
  const [filterStockLevel, setFilterStockLevel] = useState<"all" | "low" | "in-stock">("all");
  const [refreshing, setRefreshing] = useState(false);

  // Fetch products
  const { data: products = [], isLoading, refetch } = trpc.products.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    refetch().finally(() => setRefreshing(false));
  }, [refetch]);

  // Get unique categories
  const categories = useMemo(() => {
    const cats = new Set(products.map((p) => p.category));
    return Array.from(cats).sort();
  }, [products]);

  // Filter and search products
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      // Search filter
      const matchesSearch =
        searchQuery === "" ||
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.sku.toLowerCase().includes(searchQuery.toLowerCase());

      // Category filter
      const matchesCategory = filterCategory === null || product.category === filterCategory;

      // Stock level filter
      let matchesStockLevel = true;
      if (filterStockLevel === "low") {
        matchesStockLevel = product.quantityAvailable < product.lowStockThreshold;
      } else if (filterStockLevel === "in-stock") {
        matchesStockLevel = product.quantityAvailable >= product.lowStockThreshold;
      }

      return matchesSearch && matchesCategory && matchesStockLevel;
    });
  }, [products, searchQuery, filterCategory, filterStockLevel]);

  const renderProductItem = ({ item: product }: { item: typeof products[0] }) => {
    const isLowStock = product.quantityAvailable < product.lowStockThreshold;
    const stockColor = isLowStock ? colors.warning : colors.success;

    return (
      <TouchableOpacity
        className="bg-surface border border-border rounded-lg p-4 mb-3 flex-row items-center justify-between"
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          // TODO: Navigate to product detail
        }}
      >
        <View className="flex-1">
          <View className="flex-row items-center gap-2 mb-1">
            <Text className="font-semibold text-foreground flex-1">{product.name}</Text>
            {isLowStock && (
              <View className="bg-warning/20 px-2 py-1 rounded">
                <Text className="text-xs font-semibold text-warning">Low Stock</Text>
              </View>
            )}
          </View>
          <Text className="text-sm text-muted mb-2">SKU: {product.sku}</Text>
          <View className="flex-row gap-4">
            <View>
              <Text className="text-xs text-muted">Category</Text>
              <Text className="text-sm font-semibold text-foreground">{product.category}</Text>
            </View>
            <View>
              <Text className="text-xs text-muted">Price</Text>
              <Text className="text-sm font-semibold text-foreground">${(product.sellingPrice / 100).toFixed(2)}</Text>
            </View>
          </View>
        </View>
        <View className="items-end ml-4">
          <Text className="text-2xl font-bold" style={{ color: stockColor }}>
            {product.quantityAvailable}
          </Text>
          <Text className="text-xs text-muted">units</Text>
          {user?.appRole === "admin" && (
            <TouchableOpacity
              className="mt-2 p-1"
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                // TODO: Navigate to edit product
              }}
            >
              <IconSymbol name="pencil" size={16} color={colors.primary} />
            </TouchableOpacity>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  if (!isAuthenticated) {
    return (
      <ScreenContainer className="items-center justify-center">
        <Text className="text-foreground">Please sign in to view products</Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-4">
      <View className="mb-4">
        <View className="flex-row items-center justify-between mb-4">
          <Text className="text-2xl font-bold text-foreground">Products</Text>
          {user?.appRole === "admin" && (
            <TouchableOpacity
              className="bg-primary rounded-full p-3"
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                // TODO: Navigate to add product
              }}
            >
              <IconSymbol name="plus" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          )}
        </View>

        {/* Search Bar */}
        <View className="flex-row items-center bg-surface border border-border rounded-lg px-3 py-2 mb-3">
          <IconSymbol name="magnifyingglass" size={20} color={colors.muted} />
          <TextInput
            className="flex-1 ml-2 text-foreground"
            placeholder="Search by name or SKU"
            placeholderTextColor={colors.muted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery !== "" && (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <IconSymbol name="xmark" size={20} color={colors.muted} />
            </TouchableOpacity>
          )}
        </View>

        {/* Filters */}
        <View className="mb-3">
          <Text className="text-sm font-semibold text-foreground mb-2">Stock Level</Text>
          <View className="flex-row gap-2">
            {(["all", "in-stock", "low"] as const).map((level) => (
              <TouchableOpacity
                key={level}
                className={`px-3 py-2 rounded-full border ${
                  filterStockLevel === level
                    ? "bg-primary border-primary"
                    : "bg-surface border-border"
                }`}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setFilterStockLevel(level);
                }}
              >
                <Text
                  className={`text-sm font-semibold ${
                    filterStockLevel === level ? "text-white" : "text-foreground"
                  }`}
                >
                  {level === "all" ? "All" : level === "in-stock" ? "In Stock" : "Low Stock"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Category Filter */}
        {categories.length > 0 && (
          <View>
            <Text className="text-sm font-semibold text-foreground mb-2">Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
              <TouchableOpacity
                className={`px-3 py-2 rounded-full border mr-2 ${
                  filterCategory === null
                    ? "bg-primary border-primary"
                    : "bg-surface border-border"
                }`}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setFilterCategory(null);
                }}
              >
                <Text
                  className={`text-sm font-semibold ${
                    filterCategory === null ? "text-white" : "text-foreground"
                  }`}
                >
                  All Categories
                </Text>
              </TouchableOpacity>
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  className={`px-3 py-2 rounded-full border mr-2 ${
                    filterCategory === cat
                      ? "bg-primary border-primary"
                      : "bg-surface border-border"
                  }`}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setFilterCategory(cat);
                  }}
                >
                  <Text
                    className={`text-sm font-semibold ${
                      filterCategory === cat ? "text-white" : "text-foreground"
                    }`}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}
      </View>

      {/* Products List */}
      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : filteredProducts.length === 0 ? (
        <View className="flex-1 items-center justify-center">
          <IconSymbol name="cube.box" size={48} color={colors.muted} />
          <Text className="text-foreground font-semibold mt-4">No products found</Text>
          <Text className="text-muted text-sm mt-2">
            {searchQuery || filterCategory || filterStockLevel !== "all"
              ? "Try adjusting your filters"
              : "Add your first product to get started"}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredProducts}
          renderItem={renderProductItem}
          keyExtractor={(item) => item.id.toString()}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          scrollEnabled={false}
          contentContainerStyle={{ flexGrow: 1 }}
        />
      )}
    </ScreenContainer>
  );
}
