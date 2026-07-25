class ProductModel {
  final String id;
  final String name;
  final String sku;
  final String category;
  final String supplier;
  final double purchasePrice;
  final double sellingPrice;
  final int quantity;

  ProductModel({
    required this.id,
    required this.name,
    required this.sku,
    required this.category,
    required this.supplier,
    required this.purchasePrice,
    required this.sellingPrice,
    required this.quantity,
  });
}
