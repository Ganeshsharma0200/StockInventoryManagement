import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Text, FAB, Card } from 'react-native-paper';
import MaterialCommunityIcons from '@react-native-vector-icons/material-community-icons';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { useProductStore, Product } from '../../store/productStore';
import { useAuthStore } from '../../store/authStore';
import { colors, spacing, borderRadius, typography, shadows } from '../../theme/theme';

const screenWidth = Dimensions.get('window').width;

const DashboardScreen = ({ navigation }: any) => {
  const { products, fetchProducts, loading } = useProductStore();
  const { user } = useAuthStore();
  const [lowStockCount, setLowStockCount] = useState(0);
  const [totalValue, setTotalValue] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      await fetchProducts();
    } catch (error) {
      console.error('Error loading dashboard:', error);
    }
  };

  useEffect(() => {
    const lowStock = products.filter((p) => p.quantityAvailable < p.reorderLevel).length;
    const value = products.reduce((sum, p) => sum + p.sellingPrice * p.quantityAvailable, 0);
    setLowStockCount(lowStock);
    setTotalValue(value);
  }, [products]);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await loadDashboard();
    } finally {
      setRefreshing(false);
    }
  };

  const StatCard = ({ icon, label, value, color }: any) => (
    <Card style={[styles.statCard, { borderLeftColor: color }]}>
      <View style={styles.statContent}>
        <View style={[styles.iconCircle, { backgroundColor: `${color}20` }]}>
          <MaterialCommunityIcons name={icon} size={24} color={color} />
        </View>
        <View style={styles.statText}>
          <Text style={styles.statLabel}>{label}</Text>
          <Text style={styles.statValue}>{value}</Text>
        </View>
      </View>
    </Card>
  );

  const chartData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    datasets: [
      {
        data: [
          Math.random() * 100,
          Math.random() * 100,
          Math.random() * 100,
          Math.random() * 100,
          Math.random() * 100,
          Math.random() * 100,
        ],
      },
    ],
  };

  const categoryData = {
    labels: ['Electronics', 'Clothing', 'Food', 'Books'],
    datasets: [
      {
        data: [30, 45, 60, 25],
      },
    ],
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Welcome Back!</Text>
            <Text style={styles.userInfo}>{user?.displayName || user?.email}</Text>
          </View>
          <MaterialCommunityIcons name="bell-outline" size={24} color={colors.primary} />
        </View>

        {/* Stats Section */}
        <View style={styles.section}>
          <StatCard
            icon="package"
            label="Total Products"
            value={products.length}
            color={colors.primary}
          />
          <StatCard
            icon="currency-usd"
            label="Stock Value"
            value={`$${(totalValue / 1000).toFixed(1)}K`}
            color={colors.secondary}
          />
          <StatCard
            icon="alert-circle"
            label="Low Stock Items"
            value={lowStockCount}
            color={colors.warning}
          />
        </View>

        {/* Stock Movement Chart */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Stock Movement</Text>
          <Card style={styles.chartCard}>
            <LineChart
              data={chartData}
              width={screenWidth - spacing.lg * 2 - spacing.lg * 2}
              height={220}
              chartConfig={{
                backgroundGradientFrom: colors.white,
                backgroundGradientTo: colors.white,
                color: () => colors.primary,
                strokeWidth: 2,
                barPercentage: 0.5,
              }}
              style={styles.chart}
            />
          </Card>
        </View>

        {/* Category Distribution */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Products by Category</Text>
          <Card style={styles.chartCard}>
            <BarChart
              data={categoryData}
              width={screenWidth - spacing.lg * 2 - spacing.lg * 2}
              height={220}
              chartConfig={{
                backgroundGradientFrom: colors.white,
                backgroundGradientTo: colors.white,
                color: () => colors.secondary,
                strokeWidth: 2,
                barPercentage: 0.7,
              }}
              style={styles.chart}
            />
          </Card>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('Products', { screen: 'AddProduct' })}
          >
            <MaterialCommunityIcons name="plus-circle" size={20} color={colors.primary} />
            <Text style={styles.actionButtonText}>Add New Product</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('StockMovement')}
          >
            <MaterialCommunityIcons name="warehouse" size={20} color={colors.secondary} />
            <Text style={styles.actionButtonText}>Manage Stock</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingBottom: spacing.xl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  greeting: {
    ...typography.h3,
    color: colors.text,
    fontWeight: '700',
  },
  userInfo: {
    ...typography.body2,
    color: colors.lightText,
    marginTop: spacing.xs,
  },
  section: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.text,
    marginBottom: spacing.md,
    fontWeight: '700',
  },
  statCard: {
    marginBottom: spacing.md,
    borderLeftWidth: 4,
    ...shadows.small,
  },
  statContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
  },
  iconCircle: {
    width: 50,
    height: 50,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  statText: {
    flex: 1,
  },
  statLabel: {
    ...typography.body2,
    color: colors.lightText,
  },
  statValue: {
    ...typography.h3,
    color: colors.text,
    fontWeight: '700',
  },
  chartCard: {
    padding: spacing.md,
    ...shadows.small,
  },
  chart: {
    borderRadius: borderRadius.md,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    marginBottom: spacing.md,
    ...shadows.small,
  },
  actionButtonText: {
    ...typography.body2,
    color: colors.text,
    marginLeft: spacing.md,
    fontWeight: '600',
  },
});

export default DashboardScreen;
