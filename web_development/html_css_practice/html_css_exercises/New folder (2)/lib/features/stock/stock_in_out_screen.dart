import 'package:flutter/material.dart';

class StockInOutScreen extends StatefulWidget {
  const StockInOutScreen({super.key});

  @override
  State<StockInOutScreen> createState() => _StockInOutScreenState();
}

class _StockInOutScreenState extends State<StockInOutScreen> {
  final TextEditingController qtyController = TextEditingController();

  void stockIn() {
    if (qtyController.text.isEmpty) {
      _showError();
      return;
    }

    // 🔥 Firebase logic baad me add hoga
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Stock IN successful')),
    );
    qtyController.clear();
  }

  void stockOut() {
    if (qtyController.text.isEmpty) {
      _showError();
      return;
    }

    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Stock OUT successful')),
    );
    qtyController.clear();
  }

  void _showError() {
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Please enter quantity')),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Stock In / Out'),
      ),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          children: [
            const Text(
              'Update Stock Quantity',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),

            const SizedBox(height: 20),

            TextField(
              controller: qtyController,
              keyboardType: TextInputType.number,
              decoration: const InputDecoration(
                labelText: 'Quantity',
                prefixIcon: Icon(Icons.confirmation_number),
              ),
            ),

            const SizedBox(height: 30),

            Row(
              children: [
                Expanded(
                  child: ElevatedButton.icon(
                    style: ElevatedButton.styleFrom(
                      backgroundColor: Colors.green,
                    ),
                    icon: const Icon(Icons.add),
                    label: const Text('Stock IN'),
                    onPressed: stockIn,
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: ElevatedButton.icon(
                    style: ElevatedButton.styleFrom(
                      backgroundColor: Colors.red,
                    ),
                    icon: const Icon(Icons.remove),
                    label: const Text('Stock OUT'),
                    onPressed: stockOut,
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
