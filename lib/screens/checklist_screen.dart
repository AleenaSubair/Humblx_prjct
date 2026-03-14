import 'package:flutter/material.dart';
import '../models/checklist_item.dart';
import '../services/api_service.dart';
import '../utils/theme_constants.dart';
import 'package:intl/intl.dart';

class ChecklistScreen extends StatefulWidget {
  const ChecklistScreen({super.key});

  @override
  State<ChecklistScreen> createState() => _ChecklistScreenState();
}

class _ChecklistScreenState extends State<ChecklistScreen> {
  final ApiService _apiService = ApiService();
  final String _currentDate = DateFormat('yyyy-MM-dd').format(DateTime.now());

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Daily Checklist'),
      ),
      body: FutureBuilder<List<ChecklistItem>>(
        future: _apiService.getDailyChecklist('staff123', _currentDate),
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const Center(child: CircularProgressIndicator());
          } else if (snapshot.hasError) {
            return Center(child: Text('Error: ${snapshot.error}', style: AppTheme.bodyMedium));
          } else if (!snapshot.hasData || snapshot.data!.isEmpty) {
            return _buildEmptyState();
          }

          final items = snapshot.data!;
          return ListView.separated(
            padding: const EdgeInsets.symmetric(horizontal: 24.0, vertical: 20.0),
            itemCount: items.length,
            separatorBuilder: (context, index) => const SizedBox(height: 12),
            itemBuilder: (context, index) {
              return _buildChecklistItem(items[index]);
            },
          );
        },
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: _showAddItemDialog,
        backgroundColor: AppTheme.primaryColor,
        child: const Icon(Icons.add, color: Colors.white),
      ),
    );
  }

  Widget _buildEmptyState() {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(Icons.checklist_rtl_rounded, size: 80, color: AppTheme.textSecondary.withOpacity(0.2)),
          const SizedBox(height: 20),
          Text('Your checklist is empty', style: AppTheme.heading2.copyWith(color: AppTheme.textSecondary)),
        ],
      ),
    );
  }

  Widget _buildChecklistItem(ChecklistItem item) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      decoration: AppTheme.cardDecoration,
      child: ListTile(
        contentPadding: EdgeInsets.zero,
        title: Text(
          item.item,
          style: AppTheme.heading2.copyWith(
            fontSize: 16,
            decoration: item.isCompleted ? TextDecoration.lineThrough : null,
            color: item.isCompleted ? AppTheme.textSecondary : AppTheme.textPrimary,
          ),
        ),
        trailing: Transform.scale(
          scale: 1.2,
          child: Checkbox(
            value: item.isCompleted,
            activeColor: AppTheme.primaryColor,
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(6)),
            onChanged: (bool? value) async {
              await _apiService.updateChecklistItem(item.id, value!);
              setState(() {});
            },
          ),
        ),
      ),
    );
  }

  void _showAddItemDialog() {
    final TextEditingController controller = TextEditingController();
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Add Task'),
        content: TextField(
          controller: controller,
          decoration: const InputDecoration(hintText: 'Task description'),
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(context), child: const Text('Cancel')),
          TextButton(
            onPressed: () async {
              if (controller.text.isNotEmpty) {
                await _apiService.addChecklistItem({
                  'staffId': 'staff123',
                  'item': controller.text,
                  'isCompleted': false,
                  'date': _currentDate,
                });
                if (mounted) Navigator.pop(context);
                setState(() {});
              }
            },
            child: const Text('Add'),
          ),
        ],
      ),
    );
  }
}
