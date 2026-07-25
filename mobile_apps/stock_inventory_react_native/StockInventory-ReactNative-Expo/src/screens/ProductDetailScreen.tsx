import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Text, Card, Button, FAB, Divider } from 'react-native-paper';
import MaterialCommunityIcons from '@react-native-vector-icons/material-community-icons';
import { useProductStore, Product } from '../../store/productStore';
import { useAuthStore } from '../../store/authStore';
import { colors, spacing, borderRadius, typography, shadows } from '../../theme/theme';

const ProductDetailScreen = ({ route, navigation }: any) => {
  const { productId } = route.params;
  const { products, deleteProduct, fetchProducts } = useProductStore();
  const { user } = useAuthStore();
  const [product, setProduct] = useState<Product | null>(null);

  useEffect(() => {
    loadProduct();
  }, []);

  const loadProduct = async () => {
    await fetchProducts();
    const found = products.find((p) => p.id === productId);
    setProduct(found || null);
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Product',
      'Are you sure you want to delete this product?',
      [
        { text: 'Cancel', onPress: () => {} },
        {
          text: 'Delete',
          onPress: async () => {
            try {
              await deleteProduct(productId);
              navigation.goBack();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete product');
            }
          },
          style: 'destructive',
        },
      ]
    );
  };

  if (!product) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
      </View>
    );
  }

  const stockStatus =
    product.quantityAvailable < product.reorderLevel ? 'low' : 'healthy';
  const stockColor = stockStatus === 'low' ? colors.error : colors.success;

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={colors.primary} />
        </TouchableOpacity>

        {/* Product Image / Icon */}
        <View style={styles.imageContainer}>
          <View style={styles.imagePlaceholder}>
            <MaterialCommunityIcons name="package" size={80} color={colors.primary} />
          </View>
        </View>

        {/* Product Info */}
        <Card style={styles.infoCard}>
          <View style={styles.cardContent}>
            <Text style={styles.productName}>{product.name}</Text>
            <Text style={styles.barcode}>SKU: {product.barcode}</Text>

            <Divider style={styles.divider} />

            {/* Details Grid */}
            <View style={styles.detailsGrid}>
              <DetailItem label="Category" value={product.category} icon="tag" />
              <DetailItem label="Supplier" value={product.supplierName} icon="truck" />
              <DetailItem label="Purchase Price" value={`$${product.purchasePrice.toFixed(2)}`} icon="cash-multiple" />
              <DetailItem label="Selling Price" value={`$${product.sellingPrice.toFixed(2)}`} icon="currency-usd" />
            </View>

            <Divider style={styles.divider} />

            {/* Stock Information */}
            <View style={styles.stockSection}>
              <Text style={styles.sectionTitle}>Stock Information</Text>
              <View style={styles.stockCards}>
                <StockCard
                  label="Available"
                  value={product.quantityAvailable.toString()}
                  icon="package-outline"
                  color={colors.primary}
                />
                <StockCard
                  label="Reorder Level"
                  value={product.reorderLevel.toString()}
                  icon="alert-outline"
                  color={colors.warning}
                />
                <StockCard
                  label="Status"
                  value={stockStatus.toUpperCase()}
                  icon={stockStatus === 'low' ? 'alert-circle' : 'check-circle'}
                  color={stockColor}
                />
              </View>

              {stockStatus === 'low' && (
                <View style={styles.lowStockWarning}>
                  <MaterialCommunityIcons name="alert" size={20} color={colors.error} />
                  <Text style={styles.warningText}>Stock is below reorder level!</Text>
                </View>
              )}
            </View>

            <Divider style={styles.divider} />

            {/* Timestamps */}
            <View style={styles.timestampContainer}>
              <Text style={styles.timestampLabel}>Created:</Text>
              <Text style={styles.timestamp}>
                {new Date(product.createdAt).toLocaleDateString()}
              </Text>
              <Text style={styles.timestampLabel}>Updated:</Text>
              <Text style={styles.timestamp}>
                {new Date(product.updatedAt).toLocaleDateString()}
              </Text>
            </View>
          </View>
        </Card>

        {/* Profit Margin */}
        <Card style={styles.profitCard}>
          <View style={styles.cardContent}>
            <Text style={styles.sectionTitle}>Profit Margin</Text>
            <Text style={styles.marginValue}>
              {(
                ((product.sellingPrice - product.purchasePrice) / product.purchasePrice) *
                100
              ).toFixed(1)}
              %
            </Text>
            <View style={styles.marginBar}>
              <View
                style={[
                  styles.marginFill,
                  {
                    width: `${Math.min(
                      ((product.sellingPrice - product.purchasePrice) / product.purchasePrice) *
                        100,
                      100
                    )}%`,
                  },
                ]}
              />
            </View>
          </View>
        </Card>
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.actionsContainer}>
        {user?.role === 'admin' && (
          <>
            <Button
              mode="outlined"
              icon="pencil"
              onPress={() => navigation.navigate('AddProduct', { productId })}
              style={styles.actionButton}
            >
              Edit
            </Button>
            <Button
              mode="contained"
              icon="delete"
              onPress={handleDelete}
              style={[styles.actionButton, styles.deleteButton]}
              textColor={colors.white}
            >
              Delete
            </Button>
          </>
        )}
      </View>

      {/* Stock Actions FAB */}
      {user?.role === 'admin' && (
        <FAB
          icon="warehouse"
          label="Manage Stock"
          onPress={() => navigation.navigate('StockMovement', { productId })}
          style={styles.fab}
          color={colors.white}
        />
      )}
    </View>
  );
};

const DetailItem = ({ label, value, icon }: any) => (
  <View style={styles.detailItem}>
    <View style={styles.detailLabel}>
      <MaterialCommunityIcons name={icon} size={18} color={colors.primary} />
      <Text style={styles.detailLabelText}>{label}</Text>
    </View>
    <Text style={styles.detailValue}>{value}</Text>
  </View>
);

const StockCard = ({ label, value, icon, color }: any) => (
  <View style={styles.stockCard}>
    <MaterialCommunityIcons name={icon} size={28} color={color} />
    <Text style={styles.stockValue}>{value}</Text>
    <Text style={styles.stockLabel}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl * 2,
  },
  backButton: {
    marginBottom: spacing.lg,
  },
  imageContainer: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  imagePlaceholder: {
    width: 120,
    height: 120,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoCard: {
    marginBottom: spacing.lg,
    borderRadius: borderRadius.md,
    ...shadows.medium,
  },
  cardContent: {
    padding: spacing.lg,
  },
  productName: {
    ...typography.h3,
    color: colors.text,
    fontWeight: '700',
    marginBottom: spacing.sm,
  },
  barcode: {
    ...typography.body2,
    color: colors.lightText,
  },
  divider: {
    marginVertical: spacing.md,
  },
  detailsGrid: {
    marginBottom: spacing.md,
  },
  detailItem: {
    marginBottom: spacing.md,
  },
  detailLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  detailLabelText: {
    ...typography.body2,
    color: colors.lightText,
    marginLeft: spacing.sm,
  },
  detailValue: {
    ...typography.body1,
    color: colors.text,
    fontWeight: '600',
    marginLeft: 26,
  },
  stockSection: {
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.text,
    fontWeight: '700',
    marginBottom: spacing.md,
  },
  stockCards: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: spacing.md,
  },
  stockCard: {
    alignItems: 'center',
    backgroundColor: colors.surfaceVariant,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    flex: 1,
    marginHorizontal: spacing.sm,
  },
  stockValue: {
    ...typography.h3,
    color: colors.text,
    fontWeight: '700',
    marginVertical: spacing.sm,
  },
  stockLabel: {
    ...typography.caption,
    color: colors.lightText,
  },
  lowStockWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFEBEE',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderLeftWidth: 4,
    borderLeftColor: colors.error,
  },
  warningText: {
    ...typography.body2,
    color: colors.error,
    marginLeft: spacing.md,
    fontWeight: '600',
  },
  timestampContainer: {
    marginVertical: spacing.sm,
  },
  timestampLabel: {
    ...typography.caption,
    color: colors.lightText,
    marginTop: spacing.sm,
  },
  timestamp: {
    ...typography.body2,
    color: colors.text,
  },
  profitCard: {
    marginBottom: spacing.lg,
    borderRadius: borderRadius.md,
    ...shadows.medium,
  },
  marginValue: {
    ...typography.h2,
    color: colors.success,
    fontWeight: '700',
    marginVertical: spacing.md,
  },
  marginBar: {
    height: 8,
    backgroundColor: colors.surfaceVariant,
    borderRadius: borderRadius.full,
    overflow: 'hidden',
    marginTop: spacing.md,
  },
  marginFill: {
    height: '100%',
    backgroundColor: colors.success,
  },
  actionsContainer: {
    position: 'absolute',
    bottom: spacing.xl,
    left: spacing.lg,
    right: spacing.lg,
    flexDirection: 'row',
    gap: spacing.md,
  },
  actionButton: {
    flex: 1,
  },
  deleteButton: {
    backgroundColor: colors.error,
  },
  fab: {
    position: 'absolute',
    margin: spacing.lg,
    right: 0,
    bottom: spacing.xl + 60,
    backgroundColor: colors.secondary,
  },
});

export default ProductDetailScreen;
