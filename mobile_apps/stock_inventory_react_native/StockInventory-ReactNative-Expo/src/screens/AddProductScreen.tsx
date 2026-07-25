import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Text, TextInput, Button, Card } from 'react-native-paper';
import MaterialCommunityIcons from '@react-native-vector-icons/material-community-icons';
import { useProductStore, Product } from '../../store/productStore';
import { colors, spacing, borderRadius, typography, shadows } from '../../theme/theme';

const AddProductScreen = ({ route, navigation }: any) => {
  const { productId } = route?.params || {};
  const { products, addProduct, updateProduct, fetchProducts, loading } = useProductStore();
  
  const [name, setName] = useState('');
  const [barcode, setBarcode] = useState('');
  const [category, setCategory] = useState('');
  const [supplier, setSupplier] = useState('');
  const [purchasePrice, setPurchasePrice] = useState('');
  const [sellingPrice, setSellingPrice] = useState('');
  const [quantity, setQuantity] = useState('');
  const [reorderLevel, setReorderLevel] = useState('10');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (productId) {
      loadProduct();
    }
  }, []);

  const loadProduct = async () => {
    await fetchProducts();
    const product = products.find((p) => p.id === productId);
    if (product) {
      setName(product.name);
      setBarcode(product.barcode);
      setCategory(product.category);
      setSupplier(product.supplierName);
      setPurchasePrice(product.purchasePrice.toString());
      setSellingPrice(product.sellingPrice.toString());
      setQuantity(product.quantityAvailable.toString());
      setReorderLevel(product.reorderLevel.toString());
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) newErrors.name = 'Product name is required';
    if (!barcode.trim()) newErrors.barcode = 'SKU/Barcode is required';
    if (!category.trim()) newErrors.category = 'Category is required';
    if (!supplier.trim()) newErrors.supplier = 'Supplier name is required';
    if (!purchasePrice) newErrors.purchasePrice = 'Purchase price is required';
    if (!sellingPrice) newErrors.sellingPrice = 'Selling price is required';
    if (!quantity) newErrors.quantity = 'Quantity is required';
    if (!reorderLevel) newErrors.reorderLevel = 'Reorder level is required';

    const purPrice = parseFloat(purchasePrice);
    const selPrice = parseFloat(sellingPrice);
    if (isNaN(purPrice)) newErrors.purchasePrice = 'Must be a valid number';
    if (isNaN(selPrice)) newErrors.sellingPrice = 'Must be a valid number';
    if (selPrice <= purPrice) newErrors.sellingPrice = 'Must be greater than purchase price';

    const qty = parseInt(quantity);
    const reorder = parseInt(reorderLevel);
    if (isNaN(qty) || qty < 0) newErrors.quantity = 'Must be a valid number';
    if (isNaN(reorder) || reorder < 0) newErrors.reorderLevel = 'Must be a valid number';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    try {
      const productData = {
        name,
        barcode,
        category,
        supplierName: supplier,
        purchasePrice: parseFloat(purchasePrice),
        sellingPrice: parseFloat(sellingPrice),
        quantityAvailable: parseInt(quantity),
        reorderLevel: parseInt(reorderLevel),
      };

      if (productId) {
        await updateProduct(productId, productData);
        Alert.alert('Success', 'Product updated successfully');
      } else {
        await addProduct(productData);
        Alert.alert('Success', 'Product added successfully');
      }
      navigation.goBack();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to save product');
    }
  };

  const InputField = ({ label, value, onChangeText, placeholder, icon, error, keyboardType = 'default' }: any) => (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        mode="outlined"
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        editable={!loading}
        style={styles.input}
        left={<TextInput.Icon icon={icon} color={colors.primary} />}
        outlineColor={error ? colors.error : colors.border}
        activeOutlineColor={error ? colors.error : colors.primary}
      />
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <MaterialCommunityIcons name="arrow-left" size={24} color={colors.primary} />
          </TouchableOpacity>
          <Text style={styles.title}>{productId ? 'Edit Product' : 'Add New Product'}</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* Form Card */}
        <Card style={styles.formCard}>
          <View style={styles.cardContent}>
            <Text style={styles.sectionTitle}>Product Information</Text>

            <InputField
              label="Product Name"
              value={name}
              onChangeText={setName}
              placeholder="Enter product name"
              icon="package-variant"
              error={errors.name}
            />

            <InputField
              label="SKU / Barcode"
              value={barcode}
              onChangeText={setBarcode}
              placeholder="12345678"
              icon="barcode"
              error={errors.barcode}
            />

            <InputField
              label="Category"
              value={category}
              onChangeText={setCategory}
              placeholder="e.g., Electronics"
              icon="tag"
              error={errors.category}
            />

            <InputField
              label="Supplier Name"
              value={supplier}
              onChangeText={setSupplier}
              placeholder="Enter supplier name"
              icon="truck"
              error={errors.supplier}
            />

            <Text style={[styles.sectionTitle, { marginTop: spacing.lg }]}>Pricing</Text>

            <View style={styles.priceRow}>
              <View style={styles.priceField}>
                <Text style={styles.label}>Purchase Price</Text>
                <TextInput
                  mode="outlined"
                  placeholder="0.00"
                  value={purchasePrice}
                  onChangeText={setPurchasePrice}
                  keyboardType="decimal-pad"
                  editable={!loading}
                  style={styles.input}
                  left={<TextInput.Icon icon="cash" color={colors.primary} />}
                  outlineColor={errors.purchasePrice ? colors.error : colors.border}
                  activeOutlineColor={errors.purchasePrice ? colors.error : colors.primary}
                />
                {errors.purchasePrice && <Text style={styles.errorText}>{errors.purchasePrice}</Text>}
              </View>

              <View style={styles.priceField}>
                <Text style={styles.label}>Selling Price</Text>
                <TextInput
                  mode="outlined"
                  placeholder="0.00"
                  value={sellingPrice}
                  onChangeText={setSellingPrice}
                  keyboardType="decimal-pad"
                  editable={!loading}
                  style={styles.input}
                  left={<TextInput.Icon icon="currency-usd" color={colors.primary} />}
                  outlineColor={errors.sellingPrice ? colors.error : colors.border}
                  activeOutlineColor={errors.sellingPrice ? colors.error : colors.primary}
                />
                {errors.sellingPrice && <Text style={styles.errorText}>{errors.sellingPrice}</Text>}
              </View>
            </View>

            {purchasePrice && sellingPrice && (
              <View style={styles.marginInfo}>
                <Text style={styles.marginLabel}>Profit Margin:</Text>
                <Text style={styles.marginValue}>
                  {(
                    ((parseFloat(sellingPrice) - parseFloat(purchasePrice)) /
                      parseFloat(purchasePrice)) *
                    100
                  ).toFixed(1)}
                  %
                </Text>
              </View>
            )}

            <Text style={[styles.sectionTitle, { marginTop: spacing.lg }]}>Stock Management</Text>

            <View style={styles.priceRow}>
              <View style={styles.priceField}>
                <Text style={styles.label}>Current Stock</Text>
                <TextInput
                  mode="outlined"
                  placeholder="0"
                  value={quantity}
                  onChangeText={setQuantity}
                  keyboardType="number-pad"
                  editable={!loading}
                  style={styles.input}
                  left={<TextInput.Icon icon="package-multiple" color={colors.primary} />}
                  outlineColor={errors.quantity ? colors.error : colors.border}
                  activeOutlineColor={errors.quantity ? colors.error : colors.primary}
                />
                {errors.quantity && <Text style={styles.errorText}>{errors.quantity}</Text>}
              </View>

              <View style={styles.priceField}>
                <Text style={styles.label}>Reorder Level</Text>
                <TextInput
                  mode="outlined"
                  placeholder="10"
                  value={reorderLevel}
                  onChangeText={setReorderLevel}
                  keyboardType="number-pad"
                  editable={!loading}
                  style={styles.input}
                  left={<TextInput.Icon icon="alert-outline" color={colors.primary} />}
                  outlineColor={errors.reorderLevel ? colors.error : colors.border}
                  activeOutlineColor={errors.reorderLevel ? colors.error : colors.primary}
                />
                {errors.reorderLevel && <Text style={styles.errorText}>{errors.reorderLevel}</Text>}
              </View>
            </View>
          </View>
        </Card>

        {/* Save Button */}
        <Button
          mode="contained"
          onPress={handleSave}
          loading={loading}
          disabled={loading}
          style={styles.saveButton}
          contentStyle={styles.buttonContent}
          labelStyle={styles.buttonLabel}
        >
          {productId ? 'Update Product' : 'Add Product'}
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  title: {
    ...typography.h3,
    color: colors.text,
    fontWeight: '700',
  },
  formCard: {
    marginBottom: spacing.lg,
    borderRadius: borderRadius.md,
    ...shadows.medium,
  },
  cardContent: {
    padding: spacing.lg,
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.text,
    fontWeight: '700',
    marginBottom: spacing.md,
  },
  inputGroup: {
    marginBottom: spacing.lg,
  },
  label: {
    ...typography.body2,
    color: colors.text,
    marginBottom: spacing.sm,
    fontWeight: '600',
  },
  input: {
    backgroundColor: colors.white,
  },
  errorText: {
    ...typography.caption,
    color: colors.error,
    marginTop: spacing.xs,
  },
  priceRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  priceField: {
    flex: 1,
    marginBottom: spacing.lg,
  },
  marginInfo: {
    backgroundColor: '#E8F5E9',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginBottom: spacing.lg,
    borderLeftWidth: 4,
    borderLeftColor: colors.success,
  },
  marginLabel: {
    ...typography.body2,
    color: colors.success,
    marginBottom: spacing.xs,
  },
  marginValue: {
    ...typography.h3,
    color: colors.success,
    fontWeight: '700',
  },
  saveButton: {
    marginBottom: spacing.xl,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
  },
  buttonContent: {
    paddingVertical: spacing.md,
  },
  buttonLabel: {
    ...typography.button,
    fontSize: 16,
  },
});

export default AddProductScreen;
