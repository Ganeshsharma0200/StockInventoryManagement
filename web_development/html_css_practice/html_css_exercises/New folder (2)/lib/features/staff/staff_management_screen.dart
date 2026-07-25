import 'package:flutter/material.dart';

class StaffManagementScreen extends StatelessWidget {
  const StaffManagementScreen({super.key});

  // Dummy staff data (Firebase baad me)
  final List<Map<String, String>> staffList = const [
    {
      'name': 'Rahul',
      'email': 'rahul@shop.com',
      'role': 'Staff',
    },
    {
      'name': 'Amit',
      'email': 'amit@shop.com',
      'role': 'Staff',
    },
  ];

  void addStaff(BuildContext context) {
    // 🔥 Firebase staff add logic baad me
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Add Staff clicked')),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Staff Management'),
        actions: [
          IconButton(
            icon: const Icon(Icons.person_add),
            onPressed: () => addStaff(context),
          ),
        ],
      ),
      body: ListView.builder(
        padding: const EdgeInsets.all(16),
        itemCount: staffList.length,
        itemBuilder: (context, index) {
          final staff = staffList[index];

          return Card(
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(12),
            ),
            child: ListTile(
              leading: const CircleAvatar(
                child: Icon(Icons.person),
              ),
              title: Text(staff['name']!),
              subtitle: Text(staff['email']!),
              trailing: Chip(
                label: Text(staff['role']!),
                backgroundColor: Colors.blue.shade50,
              ),
              onTap: () {
                // Edit / Remove staff
              },
            ),
          );
        },
      ),
    );
  }
}
