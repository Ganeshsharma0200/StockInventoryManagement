import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { Text, Card, FAB, Searchbar } from 'react-native-paper';
import MaterialCommunityIcons from '@react-native-vector-icons/material-community-icons';
import { useProductStore } from '../../store/productStore';
import { useAuthStore } from '../../store/authStore';
import { colors, spacing, borderRadius, typography, shadows } from '../../theme/theme';

const ProductsScreen = ({ navigation }: any) => {
  const { products, fetchProducts, loading } = useProductStore();
  const { user } = useAuthStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredProducts, setFilteredProducts] = useState(products);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    const filtered = products.filter(
      (p) =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.barcode.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredProducts(filtered);
  }, [searchQuery, products]);

  const loadProducts = async () => {
    try {
      await fetchProducts();
    } catch (error) {
      console.error('Error loading products:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await loadProducts();
    } finally {
      setRefreshing(false);
    }
  };

  const ProductItem = ({ item }: any) => (
    <TouchableOpacity onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}>
      <Card style={styles.productCard}>
        <View style={styles.productContent}>
          <View style={styles.productInfo}>
            <Text style={styles.productName}>{item.name}</Text>
            <Text style={styles.productSku}>SKU: {item.barcode}</Text>
            <Text style={styles.productCategory}>{item.category}</Text>
            <View style={styles.priceRow}>
              <Text style={styles.price}>${item.sellingPrice.toFixed(2)}</Text>
              <Text
                style={[
                  styles.quantity,
                  {
                    color:
                      item.quantityAvailable < item.reorderLevel
                        ? colors.error
                        : colors.success,
                  },
                ]}
              >
                Stock: {item.quantityAvailable}
              </Text>
            </View>
          </View>
          {item.quantityAvailable < item.reorderLevel && (
            <View style={styles.alertBadge}>
              <MaterialCommunityIcons name="alert" size={16} color={colors.white} />
            </View>
          )}
        </View>
      </Card>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Products</Text>
        {user?.role === 'admin' && (
          <TouchableOpacity onPress={() => navigation.navigate('AddProduct')}>
            <MaterialCommunityIcons name="plus-circle" size={28} color={colors.primary} />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.searchContainer}>
        <Searchbar
          placeholder="Search by name or SKU"
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchBar}
        />
      </View>

      <FlatList
        data={filteredProducts}
        renderItem={ProductItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons name="package-outline" size={60} color={colors.gray} />
            <Text style={styles.emptyText}>No products found</Text>
            <Text style={styles.emptySubtext}>
              {searchQuery ? 'Try a different search' : 'Add your first product'}
            </Text>
          </View>
        }
      />

      {user?.role === 'admin' && (
        <FAB
          icon="plus"
          onPress={() => navigation.navigate('AddProduct')}
          style={styles.fab}
          color={colors.white}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  title: {
    ...typography.h2,
    color: colors.text,
    fontWeight: '700',
  },
  searchContainer: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  searchBar: {
    elevation: 0,
    backgroundColor: colors.white,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  productCard: {
    marginBottom: spacing.md,
    borderRadius: borderRadius.md,
    ...shadows.small,
  },
  productContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    ...typography.body1,
    color: colors.text,
    fontWeight: '700',
    marginBottom: spacing.xs,
  },
  productSku: {
    ...typography.caption,
    color: colors.lightText,
    marginBottom: spacing.xs,
  },
  productCategory: {
    ...typography.caption,
    color: colors.lightText,
    marginBottom: spacing.sm,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    ...typography.h4,
    color: colors.primary,
    fontWeight: '700',
  },
  quantity: {
    ...typography.body2,
    fontWeight: '600',
  },
  alertBadge: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.full,
    backgroundColor: colors.error,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: spacing.md,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.xl * 2,
  },
  emptyText: {
    ...typography.h3,
    color: colors.text,
    marginTop: spacing.lg,
    fontWeight: '700',
  },
  emptySubtext: {
    ...typography.body2,
    color: colors.lightText,
    marginTop: spacing.sm,
  },
  fab: {
    position: 'absolute',
    margin: spacing.lg,
    right: 0,
    bottom: spacing.xl,
    backgroundColor: colors.primary,
  },
});

export default ProductsScreen;
