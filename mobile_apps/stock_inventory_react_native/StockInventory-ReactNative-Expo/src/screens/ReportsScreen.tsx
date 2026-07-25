import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Dimensions,
} from 'react-native';
import { Text, Card, Button } from 'react-native-paper';
import MaterialCommunityIcons from '@react-native-vector-icons/material-community-icons';
import { BarChart, LineChart } from 'react-native-chart-kit';
import { useProductStore } from '../../store/productStore';
import { colors, spacing, borderRadius, typography, shadows } from '../../theme/theme';

const screenWidth = Dimensions.get('window').width;

const ReportsScreen = () => {
  const { products, stockMovements, fetchProducts, fetchStockMovements } = useProductStore();
  const [selectedPeriod, setSelectedPeriod] = useState<'daily' | 'weekly' | 'monthly'>('monthly');

  useEffect(() => {
    loadReportData();
  }, []);

  const loadReportData = async () => {
    try {
      await fetchProducts();
      await fetchStockMovements();
    } catch (error) {
      console.error('Error loading report data:', error);
    }
  };

  const handleExportPDF = () => {
    Alert.alert('Export PDF', 'PDF export functionality coming soon!');
  };

  const handleExportExcel = () => {
    Alert.alert('Export Excel', 'Excel export functionality coming soon!');
  };

  // Calculate statistics
  const totalProducts = products.length;
  const totalStockValue = products.reduce((sum, p) => sum + p.sellingPrice * p.quantityAvailable, 0);
  const lowStockCount = products.filter((p) => p.quantityAvailable < p.reorderLevel).length;
  const fastMoving = products.slice(0, 5);

  // Chart data
  const topProductsData = {
    labels: fastMoving.slice(0, 4).map((p) => p.name.substring(0, 10)),
    datasets: [
      {
        data: fastMoving.slice(0, 4).map((p) => p.quantityAvailable),
      },
    ],
  };

  const stockTrendData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    datasets: [
      {
        data: [50, 65, 45, 80, 60, 75],
      },
    ],
  };

  const StatBox = ({ icon, label, value, color }: any) => (
    <Card style={styles.statBox}>
      <View style={styles.statBoxContent}>
        <View style={[styles.statIcon, { backgroundColor: `${color}20` }]}>
          <MaterialCommunityIcons name={icon} size={24} color={color} />
        </View>
        <View style={styles.statBoxText}>
          <Text style={styles.statLabel}>{label}</Text>
          <Text style={[styles.statBoxValue, { color }]}>{value}</Text>
        </View>
      </View>
    </Card>
  );

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Reports & Analytics</Text>
        </View>

        {/* Period Selection */}
        <View style={styles.periodSelector}>
          {(['daily', 'weekly', 'monthly'] as const).map((period) => (
            <TouchableOpacity
              key={period}
              style={[
                styles.periodButton,
                selectedPeriod === period && styles.periodButtonActive,
              ]}
              onPress={() => setSelectedPeriod(period)}
            >
              <Text
                style={[
                  styles.periodButtonText,
                  selectedPeriod === period && styles.periodButtonTextActive,
                ]}
              >
                {period.charAt(0).toUpperCase() + period.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Statistics */}
        <View style={styles.statsGrid}>
          <StatBox
            icon="package-multiple"
            label="Total Products"
            value={totalProducts}
            color={colors.primary}
          />
          <StatBox
            icon="currency-usd"
            label="Stock Value"
            value={`$${(totalStockValue / 1000).toFixed(1)}K`}
            color={colors.secondary}
          />
          <StatBox
            icon="alert-circle"
            label="Low Stock"
            value={lowStockCount}
            color={colors.warning}
          />
        </View>

        {/* Top Products Chart */}
        <Card style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <Text style={styles.chartTitle}>Top Products by Stock</Text>
          </View>
          <BarChart
            data={topProductsData}
            width={screenWidth - spacing.lg * 2 - spacing.lg * 2}
            height={220}
            chartConfig={{
              backgroundGradientFrom: colors.white,
              backgroundGradientTo: colors.white,
              color: () => colors.primary,
              strokeWidth: 2,
              barPercentage: 0.7,
            }}
            style={styles.chart}
          />
        </Card>

        {/* Stock Trend Chart */}
        <Card style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <Text style={styles.chartTitle}>Stock Trend ({selectedPeriod})</Text>
          </View>
          <LineChart
            data={stockTrendData}
            width={screenWidth - spacing.lg * 2 - spacing.lg * 2}
            height={220}
            chartConfig={{
              backgroundGradientFrom: colors.white,
              backgroundGradientTo: colors.white,
              color: () => colors.secondary,
              strokeWidth: 2,
            }}
            style={styles.chart}
          />
        </Card>

        {/* Low Stock Products */}
        <Card style={styles.listCard}>
          <View style={styles.listHeader}>
            <Text style={styles.listTitle}>Low Stock Items</Text>
            {lowStockCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{lowStockCount}</Text>
              </View>
            )}
          </View>
          {products
            .filter((p) => p.quantityAvailable < p.reorderLevel)
            .slice(0, 5)
            .map((product, index) => (
              <View key={product.id}>
                <View style={styles.listItem}>
                  <MaterialCommunityIcons
                    name="alert-circle"
                    size={20}
                    color={colors.error}
                    style={styles.itemIcon}
                  />
                  <View style={styles.itemContent}>
                    <Text style={styles.itemName}>{product.name}</Text>
                    <Text style={styles.itemInfo}>
                      Current: {product.quantityAvailable} | Reorder: {product.reorderLevel}
                    </Text>
                  </View>
                </View>
                {index < Math.min(4, products.filter((p) => p.quantityAvailable < p.reorderLevel).length - 1) && (
                  <View style={styles.divider} />
                )}
              </View>
            ))}
        </Card>

        {/* Quick Stats */}
        <Card style={styles.summaryCard}>
          <View style={styles.summaryContent}>
            <SummaryRow label="Total Transactions" value={stockMovements.length} />
            <SummaryRow
              label="Avg Stock Value per Product"
              value={`$${(totalStockValue / totalProducts).toFixed(2)}`}
            />
            <SummaryRow
              label="Stock Turnover Rate"
              value={((stockMovements.length / totalProducts) * 100).toFixed(1) + '%'}
            />
          </View>
        </Card>

        {/* Export Options */}
        <View style={styles.exportSection}>
          <Text style={styles.exportTitle}>Export Report</Text>
          <View style={styles.exportButtons}>
            <Button
              mode="outlined"
              icon="file-pdf-box"
              onPress={handleExportPDF}
              style={styles.exportButton}
              labelStyle={styles.exportButtonLabel}
            >
              PDF
            </Button>
            <Button
              mode="outlined"
              icon="file-excel-box"
              onPress={handleExportExcel}
              style={styles.exportButton}
              labelStyle={styles.exportButtonLabel}
            >
              Excel
            </Button>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const SummaryRow = ({ label, value }: any) => (
  <View style={styles.summaryRow}>
    <Text style={styles.summaryLabel}>{label}</Text>
    <Text style={styles.summaryValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    paddingBottom: spacing.xl,
  },
  header: {
    marginBottom: spacing.lg,
  },
  title: {
    ...typography.h2,
    color: colors.text,
    fontWeight: '700',
  },
  periodSelector: {
    flexDirection: 'row',
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  periodButton: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  periodButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  periodButtonText: {
    ...typography.body2,
    textAlign: 'center',
    color: colors.text,
    fontWeight: '600',
  },
  periodButtonTextActive: {
    color: colors.white,
  },
  statsGrid: {
    marginBottom: spacing.lg,
  },
  statBox: {
    marginBottom: spacing.md,
    borderRadius: borderRadius.md,
    ...shadows.small,
  },
  statBoxContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
  },
  statIcon: {
    width: 50,
    height: 50,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  statBoxText: {
    flex: 1,
  },
  statLabel: {
    ...typography.body2,
    color: colors.lightText,
  },
  statBoxValue: {
    ...typography.h3,
    fontWeight: '700',
  },
  chartCard: {
    marginBottom: spacing.lg,
    borderRadius: borderRadius.md,
    overflow: 'hidden',
    ...shadows.small,
  },
  chartHeader: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
  },
  chartTitle: {
    ...typography.body2,
    color: colors.text,
    fontWeight: '700',
  },
  chart: {
    borderRadius: borderRadius.md,
  },
  listCard: {
    marginBottom: spacing.lg,
    borderRadius: borderRadius.md,
    ...shadows.small,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  listTitle: {
    ...typography.h4,
    color: colors.text,
    fontWeight: '700',
  },
  badge: {
    backgroundColor: colors.error,
    borderRadius: borderRadius.full,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    ...typography.body2,
    color: colors.white,
    fontWeight: '700',
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
  },
  itemIcon: {
    marginRight: spacing.md,
  },
  itemContent: {
    flex: 1,
  },
  itemName: {
    ...typography.body2,
    color: colors.text,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  itemInfo: {
    ...typography.caption,
    color: colors.lightText,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginHorizontal: spacing.md,
  },
  summaryCard: {
    marginBottom: spacing.lg,
    borderRadius: borderRadius.md,
    ...shadows.small,
  },
  summaryContent: {
    padding: spacing.lg,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  summaryLabel: {
    ...typography.body2,
    color: colors.lightText,
  },
  summaryValue: {
    ...typography.body2,
    color: colors.text,
    fontWeight: '700',
  },
  exportSection: {
    marginBottom: spacing.xl,
  },
  exportTitle: {
    ...typography.h4,
    color: colors.text,
    fontWeight: '700',
    marginBottom: spacing.md,
  },
  exportButtons: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  exportButton: {
    flex: 1,
    borderColor: colors.primary,
  },
  exportButtonLabel: {
    fontSize: 12,
  },
});

export default ReportsScreen;
