import 'package:flutter/material.dart';

class ProductFormScreen extends StatefulWidget {
  const ProductFormScreen({super.key});

  @override
  State<ProductFormScreen> createState() => _ProductFormScreenState();
}

class _ProductFormScreenState extends State<ProductFormScreen> {
  final _formKey = GlobalKey<FormState>();

  final nameController = TextEditingController();
  final skuController = TextEditingController();
  final categoryController = TextEditingController();
  final supplierController = TextEditingController();
  final purchasePriceController = TextEditingController();
  final sellingPriceController = TextEditingController();
  final quantityController = TextEditingController();

  void saveProduct() {
    if (!_formKey.currentState!.validate()) return;

    // 🔥 Firebase add/update yahan connect hoga
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Product saved successfully')),
    );

    Navigator.pop(context);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Add Product'),
      ),
      body: Form(
        key: _formKey,
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            _buildField(
              controller: nameController,
              label: 'Product Name',
              icon: Icons.inventory,
            ),
            _buildField(
              controller: skuController,
              label: 'Barcode / SKU',
              icon: Icons.qr_code,
            ),
            _buildField(
              controller: categoryController,
              label: 'Category',
              icon: Icons.category,
            ),
            _buildField(
              controller: supplierController,
              label: 'Supplier Name',
              icon: Icons.local_shipping,
            ),
            _buildField(
              controller: purchasePriceController,
              label: 'Purchase Price',
              icon: Icons.money,
              keyboardType: TextInputType.number,
            ),
            _buildField(
              controller: sellingPriceController,
              label: 'Selling Price',
              icon: Icons.attach_money,
              keyboardType: TextInputType.number,
            ),
            _buildField(
              controller: quantityController,
              label: 'Quantity Available',
              icon: Icons.confirmation_number,
              keyboardType: TextInputType.number,
            ),
            const SizedBox(height: 24),

            SizedBox(
              height: 50,
              child: ElevatedButton.icon(
                icon: const Icon(Icons.save),
                label: const Text('Save Product'),
                onPressed: saveProduct,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildField({
    required TextEditingController controller,
    required String label,
    required IconData icon,
    TextInputType keyboardType = TextInputType.text,
  }) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 16),
      child: TextFormField(
        controller: controller,
        keyboardType: keyboardType,
        validator: (value) =>
            value == null || value.isEmpty ? 'Required' : null,
        decoration: InputDecoration(
          labelText: label,
          prefixIcon: Icon(icon),
        ),
      ),
    );
  }
}
