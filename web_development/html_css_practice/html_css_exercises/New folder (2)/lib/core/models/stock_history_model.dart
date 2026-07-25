class StockHistoryModel {
  final String id;
  final String productName;
  final String user;
  final String type; // IN or OUT
  final int quantity;
  final DateTime dateTime;

  StockHistoryModel({
    required this.id,
    required this.productName,
    required this.user,
    required this.type,
    required this.quantity,
    required this.dateTime,
  });
}
