import 'package:flutter/material.dart';
import '../../core/models/stock_history_model.dart';

class StockHistoryScreen extends StatelessWidget {
  const StockHistoryScreen({super.key});

  // Dummy data (Firebase baad me)
  List<StockHistoryModel> get history => [
        StockHistoryModel(
          id: '1',
          productName: 'Laptop',
          user: 'Admin',
          type: 'IN',
          quantity: 5,
          dateTime: DateTime.now(),
        ),
        StockHistoryModel(
          id: '2',
          productName: 'Mouse',
          user: 'Staff',
          type: 'OUT',
          quantity: 3,
          dateTime: DateTime.now(),
        ),
      ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Stock History'),
      ),
      body: ListView.builder(
        padding: const EdgeInsets.all(16),
        itemCount: history.length,
        itemBuilder: (context, index) {
          final item = history[index];
          final isIn = item.type == 'IN';

          return Card(
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(12),
            ),
            child: ListTile(
              leading: Icon(
                isIn ? Icons.arrow_downward : Icons.arrow_upward,
                color: isIn ? Colors.green : Colors.red,
              ),
              title: Text(item.productName),
              subtitle: Text(
                '${item.user} • ${item.dateTime}',
                style: const TextStyle(fontSize: 12),
              ),
              trailing: Text(
                '${isIn ? '+' : '-'}${item.quantity}',
                style: TextStyle(
                  fontWeight: FontWeight.bold,
                  color: isIn ? Colors.green : Colors.red,
                ),
              ),
            ),
          );
        },
      ),
    );
  }
}
