import { ScrollView, Text, View, TouchableOpacity, ActivityIndicator, RefreshControl } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";
import { useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { useColors } from "@/hooks/use-colors";
import { IconSymbol } from "@/components/ui/icon-symbol";
import * as Haptics from "expo-haptics";

export default function HomeScreen() {
  const router = useRouter();
  const colors = useColors();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [refreshing, setRefreshing] = useState(false);

  // Fetch dashboard metrics
  const { data: metrics, isLoading, refetch } = trpc.dashboard.getMetrics.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    refetch().finally(() => setRefreshing(false));
  }, [refetch]);

  if (authLoading) {
    return (
      <ScreenContainer className="items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }

  if (!isAuthenticated) {
    return (
      <ScreenContainer className="items-center justify-center p-6">
        <View className="gap-6 items-center">
          <IconSymbol name="cube.box" size={64} color={colors.primary} />
          <Text className="text-3xl font-bold text-foreground text-center">Stock Inventory Pro</Text>
          <Text className="text-base text-muted text-center">
            Professional inventory management for small businesses
          </Text>
          <TouchableOpacity
            className="bg-primary px-8 py-4 rounded-lg mt-4"
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              // TODO: Implement login screen
            }}
          >
            <Text className="text-background font-semibold text-center">Sign In</Text>
          </TouchableOpacity>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-4">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Header */}
        <View className="flex-row items-center justify-between mb-6">
          <View>
            <Text className="text-sm text-muted">Welcome back,</Text>
            <Text className="text-2xl font-bold text-foreground">{user?.name || "User"}</Text>
          </View>
          <TouchableOpacity
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              // TODO: Navigate to settings
            }}
          >
            <IconSymbol name="gear" size={28} color={colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Key Metrics */}
        {isLoading ? (
          <ActivityIndicator size="large" color={colors.primary} />
        ) : (
          <>
            <View className="gap-3 mb-6">
              {/* Total Products */}
              <View className="flex-row gap-3">
                <View className="flex-1 bg-surface rounded-lg p-4 border border-border">
                  <View className="flex-row items-center gap-3 mb-2">
                    <View className="bg-primary/10 rounded-lg p-2">
                      <IconSymbol name="cube.box" size={24} color={colors.primary} />
                    </View>
                    <Text className="text-sm text-muted">Total Products</Text>
                  </View>
                  <Text className="text-3xl font-bold text-foreground">{metrics?.totalProducts || 0}</Text>
                </View>

                {/* Total Stock Value */}
                <View className="flex-1 bg-surface rounded-lg p-4 border border-border">
                  <View className="flex-row items-center gap-3 mb-2">
                    <View className="bg-success/10 rounded-lg p-2">
                      <IconSymbol name="chart.bar" size={24} color={colors.success} />
                    </View>
                    <Text className="text-sm text-muted">Stock Value</Text>
                  </View>
                  <Text className="text-2xl font-bold text-foreground">
                    ${((metrics?.totalStockValue || 0) / 100).toFixed(2)}
                  </Text>
                </View>
              </View>

              {/* Low Stock Count */}
              <View className="flex-row gap-3">
                <View className="flex-1 bg-surface rounded-lg p-4 border border-border">
                  <View className="flex-row items-center gap-3 mb-2">
                    <View className="bg-warning/10 rounded-lg p-2">
                      <IconSymbol name="exclamationmark.triangle" size={24} color={colors.warning} />
                    </View>
                    <Text className="text-sm text-muted">Low Stock Items</Text>
                  </View>
                  <Text className="text-3xl font-bold text-foreground">{metrics?.lowStockCount || 0}</Text>
                </View>

                {/* Unresolved Alerts */}
                <View className="flex-1 bg-surface rounded-lg p-4 border border-border">
                  <View className="flex-row items-center gap-3 mb-2">
                    <View className="bg-error/10 rounded-lg p-2">
                      <IconSymbol name="bell" size={24} color={colors.error} />
                    </View>
                    <Text className="text-sm text-muted">Alerts</Text>
                  </View>
                  <Text className="text-3xl font-bold text-foreground">{metrics?.unresolvedAlerts || 0}</Text>
                </View>
              </View>
            </View>

            {/* Quick Actions */}
            <View className="mb-6">
              <Text className="text-lg font-semibold text-foreground mb-3">Quick Actions</Text>
              <View className="flex-row gap-3">
                <TouchableOpacity
                  className="flex-1 bg-primary rounded-lg p-4 items-center"
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    // TODO: Navigate to stock IN
                  }}
                >
                  <IconSymbol name="arrow.down.doc" size={24} color="#FFFFFF" />
                  <Text className="text-white font-semibold text-sm mt-2">Stock IN</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  className="flex-1 bg-primary rounded-lg p-4 items-center"
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    // TODO: Navigate to stock OUT
                  }}
                >
                  <IconSymbol name="arrow.up.arrow.down" size={24} color="#FFFFFF" />
                  <Text className="text-white font-semibold text-sm mt-2">Stock OUT</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  className="flex-1 bg-accent rounded-lg p-4 items-center"
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    // TODO: Navigate to products
                  }}
                >
                  <IconSymbol name="cube.box" size={24} color="#FFFFFF" />
                  <Text className="text-white font-semibold text-sm mt-2">Products</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Low Stock Products */}
            {metrics && metrics.lowStockProducts.length > 0 && (
              <View className="mb-6">
                <View className="flex-row items-center justify-between mb-3">
                  <Text className="text-lg font-semibold text-foreground">Low Stock Items</Text>
                  <TouchableOpacity
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      // TODO: Navigate to products
                    }}
                  >
                    <Text className="text-primary font-semibold">View All</Text>
                  </TouchableOpacity>
                </View>
                <View className="gap-2">
                  {metrics.lowStockProducts.slice(0, 3).map((product) => (
                    <View key={product.id} className="bg-warning/10 border border-warning rounded-lg p-3 flex-row items-center justify-between">
                      <View className="flex-1">
                        <Text className="font-semibold text-foreground">{product.name}</Text>
                        <Text className="text-sm text-muted">SKU: {product.sku}</Text>
                      </View>
                      <View className="items-end">
                        <Text className="font-bold text-warning">{product.quantityAvailable}</Text>
                        <Text className="text-xs text-muted">units</Text>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Admin Only: Fast Moving Products */}
            {user?.appRole === "admin" && metrics && metrics.fastMovingProducts.length > 0 && (
              <View className="mb-6">
                <Text className="text-lg font-semibold text-foreground mb-3">Fast Moving Products</Text>
                <View className="gap-2">
                  {metrics.fastMovingProducts.slice(0, 3).map((product: any) => (
                    <View key={product.id} className="bg-surface border border-border rounded-lg p-3 flex-row items-center justify-between">
                      <View className="flex-1">
                        <Text className="font-semibold text-foreground">{product.name}</Text>
                        <Text className="text-sm text-muted">{product.movements} movements</Text>
                      </View>
                      <View className="items-end">
                        <Text className="font-bold text-primary">${(product.sellingPrice / 100).toFixed(2)}</Text>
                        <Text className="text-xs text-muted">{product.quantityAvailable} in stock</Text>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
