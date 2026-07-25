import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Text, TextInput, Button, Card, Snackbar } from 'react-native-paper';
import MaterialCommunityIcons from '@react-native-vector-icons/material-community-icons';
import { useProductStore } from '../../store/productStore';
import { colors, spacing, borderRadius, typography, shadows } from '../../theme/theme';

const StockMovementScreen = ({ route, navigation }: any) => {
  const { productId: selectedProductId } = route?.params || {};
  const { products, stockIn, stockOut, fetchStockMovements, stockMovements, loading } =
    useProductStore();

  const [productId, setProductId] = useState(selectedProductId || '');
  const [quantity, setQuantity] = useState('');
  const [notes, setNotes] = useState('');
  const [movementType, setMovementType] = useState<'IN' | 'OUT'>('IN');
  const [showDropdown, setShowDropdown] = useState(false);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');

  const handleMovement = async () => {
    if (!productId) {
      Alert.alert('Error', 'Please select a product');
      return;
    }

    if (!quantity || parseInt(quantity) <= 0) {
      Alert.alert('Error', 'Please enter a valid quantity');
      return;
    }

    try {
      if (movementType === 'IN') {
        await stockIn(productId, parseInt(quantity), notes);
        setSnackbarMessage('Stock added successfully');
      } else {
        await stockOut(productId, parseInt(quantity), notes);
        setSnackbarMessage('Stock removed successfully');
      }

      setQuantity('');
      setNotes('');
      setSnackbarVisible(true);
      await fetchStockMovements();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to update stock');
    }
  };

  const selectedProduct = products.find((p) => p.id === productId);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <Text style={styles.title}>Stock Management</Text>

        {/* Movement Type Selection */}
        <View style={styles.typeSelector}>
          <TouchableOpacity
            style={[
              styles.typeButton,
              movementType === 'IN' && styles.typeButtonActive,
            ]}
            onPress={() => setMovementType('IN')}
          >
            <MaterialCommunityIcons
              name="arrow-bottom"
              size={24}
              color={movementType === 'IN' ? colors.white : colors.primary}
            />
            <Text
              style={[
                styles.typeButtonText,
                movementType === 'IN' && styles.typeButtonTextActive,
              ]}
            >
              Stock In
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.typeButton,
              movementType === 'OUT' && styles.typeButtonActive,
            ]}
            onPress={() => setMovementType('OUT')}
          >
            <MaterialCommunityIcons
              name="arrow-top"
              size={24}
              color={movementType === 'OUT' ? colors.white : colors.secondary}
            />
            <Text
              style={[
                styles.typeButtonText,
                movementType === 'OUT' && styles.typeButtonTextActive,
              ]}
            >
              Stock Out
            </Text>
          </TouchableOpacity>
        </View>

        {/* Form Card */}
        <Card style={styles.formCard}>
          <View style={styles.cardContent}>
            {/* Product Selection */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Select Product</Text>
              <TouchableOpacity
                style={styles.selectButton}
                onPress={() => setShowDropdown(!showDropdown)}
              >
                <MaterialCommunityIcons name="package" size={20} color={colors.primary} />
                <Text style={styles.selectButtonText}>
                  {selectedProduct ? selectedProduct.name : 'Choose a product'}
                </Text>
                <MaterialCommunityIcons
                  name={showDropdown ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color={colors.primary}
                />
              </TouchableOpacity>

              {showDropdown && (
                <View style={styles.dropdown}>
                  {products.map((product) => (
                    <TouchableOpacity
                      key={product.id}
                      style={styles.dropdownItem}
                      onPress={() => {
                        setProductId(product.id);
                        setShowDropdown(false);
                      }}
                    >
                      <Text style={styles.dropdownItemText}>{product.name}</Text>
                      <Text style={styles.dropdownItemSubtext}>
                        Current: {product.quantityAvailable}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            {/* Product Info */}
            {selectedProduct && (
              <View style={styles.infoBox}>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Current Stock:</Text>
                  <Text style={styles.infoValue}>{selectedProduct.quantityAvailable}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Reorder Level:</Text>
                  <Text style={styles.infoValue}>{selectedProduct.reorderLevel}</Text>
                </View>
              </View>
            )}

            {/* Quantity Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Quantity</Text>
              <TextInput
                mode="outlined"
                placeholder="Enter quantity"
                value={quantity}
                onChangeText={setQuantity}
                keyboardType="number-pad"
                editable={!loading}
                style={styles.input}
                left={<TextInput.Icon icon="warehouse" color={colors.primary} />}
              />
            </View>

            {/* Notes Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Notes (Optional)</Text>
              <TextInput
                mode="outlined"
                placeholder="Add any notes about this movement"
                value={notes}
                onChangeText={setNotes}
                multiline
                numberOfLines={3}
                editable={!loading}
                style={styles.input}
              />
            </View>

            {/* Action Button */}
            <Button
              mode="contained"
              onPress={handleMovement}
              loading={loading}
              disabled={loading || !productId}
              style={[
                styles.submitButton,
                { backgroundColor: movementType === 'IN' ? colors.secondary : colors.tertiary },
              ]}
              contentStyle={styles.buttonContent}
              labelStyle={styles.buttonLabel}
            >
              {movementType === 'IN' ? 'Add Stock' : 'Remove Stock'}
            </Button>
          </View>
        </Card>

        {/* Recent Movements */}
        {stockMovements.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recent Movements</Text>
            {stockMovements.slice(0, 5).map((movement) => (
              <Card key={movement.id} style={styles.movementCard}>
                <View style={styles.movementContent}>
                  <View style={styles.movementHeader}>
                    <MaterialCommunityIcons
                      name={movement.type === 'IN' ? 'arrow-bottom' : 'arrow-top'}
                      size={20}
                      color={movement.type === 'IN' ? colors.success : colors.error}
                    />
                    <View style={styles.movementInfo}>
                      <Text style={styles.movementProduct}>
                        {products.find((p) => p.id === movement.productId)?.name || 'Product'}
                      </Text>
                      <Text style={styles.movementTime}>
                        {new Date(movement.date).toLocaleString()}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.movementRight}>
                    <Text
                      style={[
                        styles.movementQty,
                        {
                          color: movement.type === 'IN' ? colors.success : colors.error,
                        },
                      ]}
                    >
                      {movement.type === 'IN' ? '+' : '-'}{movement.quantity}
                    </Text>
                    <Text style={styles.movementUser}>{movement.userName}</Text>
                  </View>
                </View>
                {movement.notes && (
                  <Text style={styles.movementNotes}>{movement.notes}</Text>
                )}
              </Card>
            ))}
          </View>
        )}
      </ScrollView>

      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        duration={3000}
        style={styles.snackbar}
      >
        {snackbarMessage}
      </Snackbar>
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
  title: {
    ...typography.h2,
    color: colors.text,
    marginBottom: spacing.lg,
    fontWeight: '700',
  },
  typeSelector: {
    flexDirection: 'row',
    marginBottom: spacing.lg,
    gap: spacing.md,
  },
  typeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  typeButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  typeButtonText: {
    ...typography.body2,
    color: colors.text,
    fontWeight: '600',
  },
  typeButtonTextActive: {
    color: colors.white,
  },
  formCard: {
    marginBottom: spacing.lg,
    borderRadius: borderRadius.md,
    ...shadows.medium,
  },
  cardContent: {
    padding: spacing.lg,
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
  selectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    backgroundColor: colors.white,
  },
  selectButtonText: {
    ...typography.body2,
    color: colors.text,
    flex: 1,
    marginLeft: spacing.md,
  },
  dropdown: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    backgroundColor: colors.white,
    marginTop: spacing.xs,
    maxHeight: 200,
  },
  dropdownItem: {
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  dropdownItemText: {
    ...typography.body2,
    color: colors.text,
    fontWeight: '600',
  },
  dropdownItemSubtext: {
    ...typography.caption,
    color: colors.lightText,
    marginTop: spacing.xs,
  },
  infoBox: {
    backgroundColor: colors.surfaceVariant,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginBottom: spacing.lg,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  infoLabel: {
    ...typography.body2,
    color: colors.lightText,
  },
  infoValue: {
    ...typography.body2,
    color: colors.text,
    fontWeight: '700',
  },
  input: {
    backgroundColor: colors.white,
  },
  submitButton: {
    marginTop: spacing.lg,
    borderRadius: borderRadius.md,
  },
  buttonContent: {
    paddingVertical: spacing.md,
  },
  buttonLabel: {
    ...typography.button,
    fontSize: 16,
  },
  section: {
    marginTop: spacing.lg,
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.text,
    marginBottom: spacing.md,
    fontWeight: '700',
  },
  movementCard: {
    marginBottom: spacing.md,
    borderRadius: borderRadius.md,
    ...shadows.small,
  },
  movementContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
  },
  movementHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  movementInfo: {
    marginLeft: spacing.md,
    flex: 1,
  },
  movementProduct: {
    ...typography.body2,
    color: colors.text,
    fontWeight: '600',
  },
  movementTime: {
    ...typography.caption,
    color: colors.lightText,
  },
  movementRight: {
    alignItems: 'flex-end',
  },
  movementQty: {
    ...typography.h4,
    fontWeight: '700',
  },
  movementUser: {
    ...typography.caption,
    color: colors.lightText,
  },
  movementNotes: {
    ...typography.caption,
    color: colors.lightText,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
    fontStyle: 'italic',
  },
  snackbar: {
    marginBottom: spacing.lg,
  },
});

export default StockMovementScreen;
