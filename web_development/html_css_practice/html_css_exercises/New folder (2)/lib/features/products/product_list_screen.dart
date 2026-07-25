import 'package:flutter/material.dart';
import '../../core/models/product_model.dart';

class ProductListScreen extends StatelessWidget {
  const ProductListScreen({super.key});

  // Temporary dummy data (Firebase baad me)
  List<ProductModel> get products => [
        ProductModel(
          id: '1',
          name: 'Laptop',
          sku: 'SKU001',
          category: 'Electronics',
          supplier: 'Dell',
          purchasePrice: 40000,
          sellingPrice: 50000,
          quantity: 5,
        ),
        ProductModel(
          id: '2',
          name: 'Mouse',
          sku: 'SKU002',
          category: 'Accessories',
          supplier: 'Logitech',
          purchasePrice: 500,
          sellingPrice: 800,
          quantity: 30,
        ),
      ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Products'),
        actions: [
          IconButton(
            icon: const Icon(Icons.add),
            onPressed: () {
              // Add Product Screen (next step)
            },
          ),
        ],
      ),
      body: Column(
        children: [
          // Search bar
          Padding(
            padding: const EdgeInsets.all(16),
            child: TextField(
              decoration: InputDecoration(
                hintText: 'Search by name or SKU',
                prefixIcon: const Icon(Icons.search),
                filled: true,
              ),
            ),
          ),

          // Product list
          Expanded(
            child: ListView.builder(
              itemCount: products.length,
              itemBuilder: (context, index) {
                final product = products[index];
                final isLowStock = product.quantity < 10;

                return Card(
                  margin:
                      const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: ListTile(
                    leading: Icon(
                      Icons.inventory_2,
                      color: isLowStock ? Colors.red : Colors.blue,
                    ),
                    title: Text(product.name),
                    subtitle: Text(
                      'SKU: ${product.sku} | Qty: ${product.quantity}',
                    ),
                    trailing: isLowStock
                        ? const Chip(
                            label: Text(
                              'LOW',
                              style: TextStyle(color: Colors.white),
                            ),
                            backgroundColor: Colors.red,
                          )
                        : null,
                    onTap: () {
                      // Product detail / edit
                    },
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}
