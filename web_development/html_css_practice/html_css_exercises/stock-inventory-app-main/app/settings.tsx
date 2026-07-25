import { View, Text, ScrollView, TouchableOpacity, Switch, Alert, ActivityIndicator } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "expo-router";
import { useState } from "react";
import { useColors } from "@/hooks/use-colors";
import { IconSymbol } from "@/components/ui/icon-symbol";
import * as Haptics from "expo-haptics";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { ThemeProvider } from "@/lib/theme-provider";

export default function SettingsScreen() {
  const router = useRouter();
  const colors = useColors();
  const colorScheme = useColorScheme();
  const { user, logout, isAuthenticated } = useAuth();
  const [isDarkMode, setIsDarkMode] = useState(colorScheme === "dark");
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [lowStockThreshold, setLowStockThreshold] = useState(10);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          setIsLoggingOut(true);
          try {
            await logout();
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            router.replace("/");
          } catch (error) {
            Alert.alert("Error", "Failed to sign out");
          } finally {
            setIsLoggingOut(false);
          }
        },
      },
    ]);
  };

  if (!isAuthenticated) {
    return (
      <ScreenContainer className="items-center justify-center">
        <Text className="text-foreground">Please sign in to access settings</Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-row items-center gap-3 mb-6">
          <TouchableOpacity onPress={() => router.back()}>
            <IconSymbol name="arrow.left" size={24} color={colors.primary} />
          </TouchableOpacity>
          <Text className="text-2xl font-bold text-foreground">Settings</Text>
        </View>

        {/* User Profile Section */}
        <View className="bg-surface border border-border rounded-lg p-4 mb-6">
          <View className="flex-row items-center gap-3">
            <View className="bg-primary/20 rounded-full p-3">
              <IconSymbol name="person" size={32} color={colors.primary} />
            </View>
            <View className="flex-1">
              <Text className="text-lg font-semibold text-foreground">{user?.name || "User"}</Text>
              <Text className="text-sm text-muted">{user?.email}</Text>
              <View className="flex-row gap-2 mt-1">
                <View className="bg-primary/20 px-2 py-1 rounded">
                  <Text className="text-xs font-semibold text-primary">
                    {user?.appRole === "admin" ? "Admin" : "Staff"}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Display Settings */}
        <View className="mb-6">
          <Text className="text-lg font-semibold text-foreground mb-3">Display</Text>
          <View className="bg-surface border border-border rounded-lg overflow-hidden">
            <View className="p-4 flex-row items-center justify-between border-b border-border">
              <View className="flex-row items-center gap-3">
                <IconSymbol name="gear" size={20} color={colors.primary} />
                <Text className="text-foreground">Dark Mode</Text>
              </View>
              <Switch
                value={isDarkMode}
                onValueChange={(value) => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setIsDarkMode(value);
                  // TODO: Implement theme switching
                }}
              />
            </View>
          </View>
        </View>

        {/* Notification Settings */}
        <View className="mb-6">
          <Text className="text-lg font-semibold text-foreground mb-3">Notifications</Text>
          <View className="bg-surface border border-border rounded-lg overflow-hidden">
            <View className="p-4 flex-row items-center justify-between border-b border-border">
              <View className="flex-row items-center gap-3">
                <IconSymbol name="bell" size={20} color={colors.primary} />
                <View>
                  <Text className="text-foreground">Push Notifications</Text>
                  <Text className="text-xs text-muted mt-1">Low stock alerts & updates</Text>
                </View>
              </View>
              <Switch
                value={notificationsEnabled}
                onValueChange={(value) => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setNotificationsEnabled(value);
                  // TODO: Implement notification settings
                }}
              />
            </View>
          </View>
        </View>

        {/* Inventory Settings */}
        <View className="mb-6">
          <Text className="text-lg font-semibold text-foreground mb-3">Inventory</Text>
          <View className="bg-surface border border-border rounded-lg p-4">
            <View className="flex-row items-center justify-between mb-4">
              <View>
                <Text className="text-foreground">Low Stock Threshold</Text>
                <Text className="text-xs text-muted mt-1">Alert when quantity falls below</Text>
              </View>
              <View className="bg-primary/10 px-3 py-2 rounded">
                <Text className="text-lg font-bold text-primary">{lowStockThreshold}</Text>
              </View>
            </View>
            <View className="flex-row gap-2">
              {[5, 10, 15, 20].map((threshold) => (
                <TouchableOpacity
                  key={threshold}
                  className={`flex-1 py-2 rounded border ${
                    lowStockThreshold === threshold
                      ? "bg-primary border-primary"
                      : "bg-surface border-border"
                  }`}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setLowStockThreshold(threshold);
                    // TODO: Save setting to backend
                  }}
                >
                  <Text
                    className={`text-center font-semibold ${
                      lowStockThreshold === threshold ? "text-white" : "text-foreground"
                    }`}
                  >
                    {threshold}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* Admin Settings */}
        {user?.appRole === "admin" && (
          <View className="mb-6">
            <Text className="text-lg font-semibold text-foreground mb-3">Admin</Text>
            <View className="bg-surface border border-border rounded-lg overflow-hidden">
              <TouchableOpacity
                className="p-4 flex-row items-center justify-between border-b border-border"
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  // TODO: Navigate to staff management
                }}
              >
                <View className="flex-row items-center gap-3">
                  <IconSymbol name="person" size={20} color={colors.primary} />
                  <Text className="text-foreground">Manage Staff</Text>
                </View>
                <IconSymbol name="arrow.right" size={20} color={colors.muted} />
              </TouchableOpacity>

              <TouchableOpacity
                className="p-4 flex-row items-center justify-between"
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  // TODO: Navigate to business settings
                }}
              >
                <View className="flex-row items-center gap-3">
                  <IconSymbol name="gear" size={20} color={colors.primary} />
                  <Text className="text-foreground">Business Settings</Text>
                </View>
                <IconSymbol name="arrow.right" size={20} color={colors.muted} />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* About Section */}
        <View className="mb-6">
          <Text className="text-lg font-semibold text-foreground mb-3">About</Text>
          <View className="bg-surface border border-border rounded-lg p-4">
            <View className="flex-row justify-between mb-3">
              <Text className="text-foreground">App Version</Text>
              <Text className="font-semibold text-foreground">1.0.0</Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-foreground">Build</Text>
              <Text className="font-semibold text-foreground">691b8982</Text>
            </View>
          </View>
        </View>

        {/* Sign Out Button */}
        <TouchableOpacity
          className={`${isLoggingOut ? "opacity-50" : ""} bg-error rounded-lg p-4 items-center mt-auto mb-4`}
          onPress={handleLogout}
          disabled={isLoggingOut}
        >
          {isLoggingOut ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <>
              <IconSymbol name="arrow.left" size={24} color="#FFFFFF" />
              <Text className="text-white font-semibold mt-2">Sign Out</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </ScreenContainer>
  );
}
