import 'package:flutter/material.dart';

class ReportsScreen extends StatelessWidget {
  const ReportsScreen({super.key});

  void exportPdf(BuildContext context) {
    // 🔥 PDF export logic Firebase data ke sath baad me
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('PDF exported successfully')),
    );
  }

  void exportExcel(BuildContext context) {
    // 🔥 Excel export logic Firebase data ke sath baad me
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Excel exported successfully')),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Reports'),
      ),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Stock Reports',
              style: TextStyle(
                fontSize: 20,
                fontWeight: FontWeight.bold,
              ),
            ),

            const SizedBox(height: 16),

            // Report type cards
            ReportCard(
              title: 'Daily Report',
              icon: Icons.today,
              onTap: () {},
            ),
            ReportCard(
              title: 'Weekly Report',
              icon: Icons.date_range,
              onTap: () {},
            ),
            ReportCard(
              title: 'Monthly Report',
              icon: Icons.calendar_month,
              onTap: () {},
            ),

            const Spacer(),

            // Export buttons
            Row(
              children: [
                Expanded(
                  child: ElevatedButton.icon(
                    icon: const Icon(Icons.picture_as_pdf),
                    label: const Text('Export PDF'),
                    onPressed: () => exportPdf(context),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: ElevatedButton.icon(
                    icon: const Icon(Icons.table_chart),
                    label: const Text('Export Excel'),
                    onPressed: () => exportExcel(context),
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

/* ================= REPORT CARD ================= */

class ReportCard extends StatelessWidget {
  final String title;
  final IconData icon;
  final VoidCallback onTap;

  const ReportCard({
    super.key,
    required this.title,
    required this.icon,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(14),
      ),
      child: ListTile(
        leading: Icon(
          icon,
          color: Theme.of(context).colorScheme.primary,
        ),
        title: Text(title),
        trailing: const Icon(Icons.arrow_forward_ios, size: 16),
        onTap: onTap,
      ),
    );
  }
}
