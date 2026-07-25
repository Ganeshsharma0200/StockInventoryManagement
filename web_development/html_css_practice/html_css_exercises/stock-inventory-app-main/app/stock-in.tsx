import { View, Text, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Alert } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";
import { useRouter } from "expo-router";
import { useState, useMemo } from "react";
import { useColors } from "@/hooks/use-colors";
import { IconSymbol } from "@/components/ui/icon-symbol";
import * as Haptics from "expo-haptics";

export default function StockInScreen() {
  const router = useRouter();
  const colors = useColors();
  const { user, isAuthenticated } = useAuth();
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);
  const [quantity, setQuantity] = useState("");
  const [supplierName, setSupplierName] = useState("");
  const [notes, setNotes] = useState("");
  const [showProductPicker, setShowProductPicker] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch products
  const { data: products = [], isLoading: productsLoading } = trpc.products.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  // Stock IN mutation
  const stockInMutation = trpc.stockMovements.stockIn.useMutation({
    onSuccess: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert("Success", "Stock IN recorded successfully");
      // Reset form
      setSelectedProductId(null);
      setQuantity("");
      setSupplierName("");
      setNotes("");
    },
    onError: (error) => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Error", error.message || "Failed to record stock IN");
    },
  });

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === selectedProductId),
    [selectedProductId, products]
  );

  const handleSubmit = async () => {
    if (!selectedProductId || !quantity) {
      Alert.alert("Error", "Please select a product and enter quantity");
      return;
    }

    const qty = parseInt(quantity, 10);
    if (isNaN(qty) || qty <= 0) {
      Alert.alert("Error", "Please enter a valid quantity");
      return;
    }

    setIsSubmitting(true);
    try {
      await stockInMutation.mutateAsync({
        productId: selectedProductId,
        quantity: qty,
        supplierName: supplierName || undefined,
        notes: notes || undefined,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <ScreenContainer className="items-center justify-center">
        <Text className="text-foreground">Please sign in to record stock IN</Text>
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
          <Text className="text-2xl font-bold text-foreground">Stock IN</Text>
        </View>

        {/* Product Selection */}
        <View className="mb-6">
          <Text className="text-sm font-semibold text-foreground mb-2">Select Product *</Text>
          <TouchableOpacity
            className="bg-surface border border-border rounded-lg p-4"
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setShowProductPicker(!showProductPicker);
            }}
          >
            {selectedProduct ? (
              <View>
                <Text className="font-semibold text-foreground">{selectedProduct.name}</Text>
                <Text className="text-sm text-muted mt-1">SKU: {selectedProduct.sku}</Text>
              </View>
            ) : (
              <Text className="text-muted">Tap to select a product</Text>
            )}
          </TouchableOpacity>

          {/* Product Picker */}
          {showProductPicker && (
            <View className="mt-2 bg-surface border border-border rounded-lg p-2 max-h-64">
              {productsLoading ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : products.length === 0 ? (
                <Text className="text-muted p-2">No products available</Text>
              ) : (
                products.map((product) => (
                  <TouchableOpacity
                    key={product.id}
                    className="p-3 border-b border-border"
                    onPress={() => {
                      setSelectedProductId(product.id);
                      setShowProductPicker(false);
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }}
                  >
                    <Text className="font-semibold text-foreground">{product.name}</Text>
                    <Text className="text-sm text-muted">SKU: {product.sku} • {product.quantityAvailable} in stock</Text>
                  </TouchableOpacity>
                ))
              )}
            </View>
          )}
        </View>

        {/* Quantity Input */}
        <View className="mb-6">
          <Text className="text-sm font-semibold text-foreground mb-2">Quantity *</Text>
          <TextInput
            className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
            placeholder="Enter quantity"
            placeholderTextColor={colors.muted}
            keyboardType="number-pad"
            value={quantity}
            onChangeText={setQuantity}
          />
        </View>

        {/* Supplier Name Input */}
        <View className="mb-6">
          <Text className="text-sm font-semibold text-foreground mb-2">Supplier Name (Optional)</Text>
          <TextInput
            className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
            placeholder="Enter supplier name"
            placeholderTextColor={colors.muted}
            value={supplierName}
            onChangeText={setSupplierName}
          />
        </View>

        {/* Notes Input */}
        <View className="mb-6">
          <Text className="text-sm font-semibold text-foreground mb-2">Notes (Optional)</Text>
          <TextInput
            className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
            placeholder="Add any notes"
            placeholderTextColor={colors.muted}
            multiline
            numberOfLines={3}
            value={notes}
            onChangeText={setNotes}
          />
        </View>

        {/* Summary */}
        {selectedProduct && quantity && (
          <View className="bg-primary/10 border border-primary rounded-lg p-4 mb-6">
            <Text className="text-sm text-muted mb-2">Summary</Text>
            <View className="flex-row justify-between mb-2">
              <Text className="text-foreground">Product:</Text>
              <Text className="font-semibold text-foreground">{selectedProduct.name}</Text>
            </View>
            <View className="flex-row justify-between mb-2">
              <Text className="text-foreground">Current Stock:</Text>
              <Text className="font-semibold text-foreground">{selectedProduct.quantityAvailable}</Text>
            </View>
            <View className="flex-row justify-between mb-2">
              <Text className="text-foreground">Adding:</Text>
              <Text className="font-semibold text-foreground">{quantity}</Text>
            </View>
            <View className="border-t border-primary/20 pt-2 mt-2 flex-row justify-between">
              <Text className="text-foreground font-semibold">New Total:</Text>
              <Text className="text-lg font-bold text-primary">
                {selectedProduct.quantityAvailable + parseInt(quantity, 10)}
              </Text>
            </View>
          </View>
        )}

        {/* Submit Button */}
        <TouchableOpacity
          className={`${isSubmitting ? "opacity-50" : ""} bg-success rounded-lg p-4 items-center mt-auto`}
          onPress={handleSubmit}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <>
              <IconSymbol name="checkmark.circle" size={24} color="#FFFFFF" />
              <Text className="text-white font-semibold mt-2">Record Stock IN</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </ScreenContainer>
  );
}
