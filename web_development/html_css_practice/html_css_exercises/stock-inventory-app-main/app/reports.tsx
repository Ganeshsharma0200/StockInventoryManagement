import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert, FlatList } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";
import { useRouter } from "expo-router";
import { useState, useMemo } from "react";
import { useColors } from "@/hooks/use-colors";
import { IconSymbol } from "@/components/ui/icon-symbol";
import * as Haptics from "expo-haptics";

type ReportType = "daily" | "weekly" | "monthly";

export default function ReportsScreen() {
  const router = useRouter();
  const colors = useColors();
  const { user, isAuthenticated } = useAuth();
  const [reportType, setReportType] = useState<ReportType>("daily");
  const [isLoading, setIsLoading] = useState(false);

  // Fetch stock movements for report
  const { data: movements = [] } = trpc.stockMovements.list.useQuery({}, {
    enabled: isAuthenticated,
  });

  // Calculate date range based on report type
  const dateRange = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    if (reportType === "daily") {
      return {
        start: today,
        end: new Date(today.getTime() + 24 * 60 * 60 * 1000),
        label: today.toLocaleDateString(),
      };
    } else if (reportType === "weekly") {
      const dayOfWeek = today.getDay();
      const start = new Date(today.getTime() - dayOfWeek * 24 * 60 * 60 * 1000);
      const end = new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000);
      return {
        start,
        end,
        label: `${start.toLocaleDateString()} - ${end.toLocaleDateString()}`,
      };
    } else {
      const start = new Date(now.getFullYear(), now.getMonth(), 1);
      const end = new Date(now.getFullYear(), now.getMonth() + 1, 1);
      return {
        start,
        end,
        label: start.toLocaleDateString("en-US", { month: "long", year: "numeric" }),
      };
    }
  }, [reportType]);

  // Filter movements by date range
  const filteredMovements = useMemo(() => {
    return movements.filter((m) => {
      const movementDate = new Date(m.createdAt);
      return movementDate >= dateRange.start && movementDate < dateRange.end;
    });
  }, [movements, dateRange]);

  // Calculate report statistics
  const stats = useMemo(() => {
    const inMovements = filteredMovements.filter((m) => m.type === "IN");
    const outMovements = filteredMovements.filter((m) => m.type === "OUT");

    const totalIn = inMovements.reduce((sum, m) => sum + m.quantity, 0);
    const totalOut = outMovements.reduce((sum, m) => sum + m.quantity, 0);

    return {
      totalMovements: filteredMovements.length,
      inMovements: inMovements.length,
      outMovements: outMovements.length,
      totalIn,
      totalOut,
    };
  }, [filteredMovements]);

  const handleExport = async (format: "pdf" | "excel") => {
    setIsLoading(true);
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      // TODO: Implement export functionality
      Alert.alert("Export", `Exporting report as ${format.toUpperCase()}...`);
    } catch (error) {
      Alert.alert("Error", "Failed to export report");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <ScreenContainer className="items-center justify-center">
        <Text className="text-foreground">Please sign in to view reports</Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-row items-center gap-3 mb-6">
          <IconSymbol name="chart.bar" size={32} color={colors.primary} />
          <Text className="text-2xl font-bold text-foreground">Reports</Text>
        </View>

        {/* Report Type Selector */}
        <View className="mb-6">
          <Text className="text-sm font-semibold text-foreground mb-3">Report Period</Text>
          <View className="flex-row gap-2">
            {(["daily", "weekly", "monthly"] as const).map((type) => (
              <TouchableOpacity
                key={type}
                className={`flex-1 px-3 py-2 rounded-lg border ${
                  reportType === type
                    ? "bg-primary border-primary"
                    : "bg-surface border-border"
                }`}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setReportType(type);
                }}
              >
                <Text
                  className={`text-sm font-semibold text-center ${
                    reportType === type ? "text-white" : "text-foreground"
                  }`}
                >
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Date Range Display */}
        <View className="bg-surface border border-border rounded-lg p-3 mb-6">
          <Text className="text-xs text-muted mb-1">Period</Text>
          <Text className="text-sm font-semibold text-foreground">{dateRange.label}</Text>
        </View>

        {/* Statistics Cards */}
        <View className="gap-3 mb-6">
          {/* Total Movements */}
          <View className="bg-surface border border-border rounded-lg p-4 flex-row items-center justify-between">
            <View>
              <Text className="text-sm text-muted mb-1">Total Movements</Text>
              <Text className="text-2xl font-bold text-foreground">{stats.totalMovements}</Text>
            </View>
            <IconSymbol name="arrow.up.arrow.down" size={32} color={colors.primary} />
          </View>

          {/* Stock IN */}
          <View className="flex-row gap-3">
            <View className="flex-1 bg-surface border border-border rounded-lg p-4">
              <View className="flex-row items-center gap-2 mb-2">
                <View className="bg-success/10 rounded-lg p-2">
                  <IconSymbol name="arrow.down.doc" size={20} color={colors.success} />
                </View>
                <Text className="text-xs text-muted">Stock IN</Text>
              </View>
              <Text className="text-2xl font-bold text-foreground">{stats.inMovements}</Text>
              <Text className="text-xs text-muted mt-1">{stats.totalIn} units</Text>
            </View>

            {/* Stock OUT */}
            <View className="flex-1 bg-surface border border-border rounded-lg p-4">
              <View className="flex-row items-center gap-2 mb-2">
                <View className="bg-error/10 rounded-lg p-2">
                  <IconSymbol name="arrow.up.arrow.down" size={20} color={colors.error} />
                </View>
                <Text className="text-xs text-muted">Stock OUT</Text>
              </View>
              <Text className="text-2xl font-bold text-foreground">{stats.outMovements}</Text>
              <Text className="text-xs text-muted mt-1">{stats.totalOut} units</Text>
            </View>
          </View>
        </View>

        {/* Export Buttons */}
        <View className="mb-6">
          <Text className="text-sm font-semibold text-foreground mb-3">Export Report</Text>
          <View className="gap-2">
            <TouchableOpacity
              className={`${isLoading ? "opacity-50" : ""} bg-primary rounded-lg p-4 flex-row items-center justify-center gap-2`}
              onPress={() => handleExport("pdf")}
              disabled={isLoading}
            >
              <IconSymbol name="doc" size={20} color="#FFFFFF" />
              <Text className="text-white font-semibold">Export as PDF</Text>
            </TouchableOpacity>

            <TouchableOpacity
              className={`${isLoading ? "opacity-50" : ""} bg-accent rounded-lg p-4 flex-row items-center justify-center gap-2`}
              onPress={() => handleExport("excel")}
              disabled={isLoading}
            >
              <IconSymbol name="doc" size={20} color="#FFFFFF" />
              <Text className="text-white font-semibold">Export as Excel</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Recent Movements */}
        <View>
          <Text className="text-sm font-semibold text-foreground mb-3">Recent Movements</Text>
          {filteredMovements.length === 0 ? (
            <View className="bg-surface border border-border rounded-lg p-4 items-center">
              <Text className="text-muted">No movements in this period</Text>
            </View>
          ) : (
            <FlatList
              data={filteredMovements.slice(0, 10)}
              renderItem={({ item }) => (
                <View className="bg-surface border border-border rounded-lg p-3 mb-2 flex-row items-center justify-between">
                  <View className="flex-1">
                    <View className="flex-row items-center gap-2 mb-1">
                      <View
                        className={`px-2 py-1 rounded ${
                          item.type === "IN" ? "bg-success/20" : "bg-error/20"
                        }`}
                      >
                        <Text
                          className={`text-xs font-semibold ${
                            item.type === "IN" ? "text-success" : "text-error"
                          }`}
                        >
                          {item.type}
                        </Text>
                      </View>
                      <Text className="text-xs text-muted">
                        {new Date(item.createdAt).toLocaleTimeString()}
                      </Text>
                    </View>
                    <Text className="text-sm font-semibold text-foreground">
                      {item.quantity} units
                    </Text>
                    {item.reason && (
                      <Text className="text-xs text-muted mt-1">{item.reason}</Text>
                    )}
                  </View>
                  <Text className={`text-lg font-bold ${
                    item.type === "IN" ? "text-success" : "text-error"
                  }`}>
                    {item.type === "IN" ? "+" : "-"}{item.quantity}
                  </Text>
                </View>
              )}
              keyExtractor={(item) => item.id.toString()}
              scrollEnabled={false}
            />
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
