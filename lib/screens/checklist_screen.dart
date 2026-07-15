import 'package:flutter/material.dart';
import '../models/checklist_item.dart';
import '../services/api_service.dart';
import '../utils/theme_constants.dart';
import 'package:intl/intl.dart';

class ChecklistScreen extends StatefulWidget {
  final String userEmail;
  const ChecklistScreen({super.key, required this.userEmail});

  @override
  State<ChecklistScreen> createState() => _ChecklistScreenState();
}

class _ChecklistScreenState extends State<ChecklistScreen> {
  final ApiService _apiService = ApiService();
  late Future<List<ChecklistItem>> _checklistFuture;

  @override
  void initState() {
    super.initState();
    _loadChecklist();
  }

  void _loadChecklist() {
    setState(() {
      _checklistFuture = _apiService.getDailyChecklist(widget.userEmail);
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Daily Checklist'),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: _loadChecklist,
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: () async {
          _loadChecklist();
          await _checklistFuture;
        },
        child: FutureBuilder<List<ChecklistItem>>(
          future: _checklistFuture,
          builder: (context, snapshot) {
            if (snapshot.connectionState == ConnectionState.waiting) {
              return const Center(child: CircularProgressIndicator());
            } else if (snapshot.hasError) {
              return LayoutBuilder(
                builder: (context, constraints) => SingleChildScrollView(
                  physics: const AlwaysScrollableScrollPhysics(),
                  child: ConstrainedBox(
                    constraints: BoxConstraints(minHeight: constraints.maxHeight),
                    child: Center(
                      child: Padding(
                        padding: const EdgeInsets.all(24.0),
                        child: Column(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            const Icon(Icons.error_outline, size: 48, color: Colors.red),
                            const SizedBox(height: 16),
                            Text('Error: ${snapshot.error}', style: AppTheme.bodyMedium, textAlign: TextAlign.center),
                          ],
                        ),
                      ),
                    ),
                  ),
                ),
              );
            } else if (!snapshot.hasData || snapshot.data!.isEmpty) {
              return LayoutBuilder(
                builder: (context, constraints) => SingleChildScrollView(
                  physics: const AlwaysScrollableScrollPhysics(),
                  child: ConstrainedBox(
                    constraints: BoxConstraints(minHeight: constraints.maxHeight),
                    child: Column(
                      children: [
                        Padding(
                          padding: const EdgeInsets.all(8.0),
                          child: Text('Viewing for: ${widget.userEmail}', style: TextStyle(fontSize: 10, color: Colors.grey)),
                        ),
                        Expanded(child: _buildEmptyState()),
                      ],
                    ),
                  ),
                ),
              );
            }

            final items = snapshot.data!;
            return ListView.separated(
              physics: const AlwaysScrollableScrollPhysics(),
              padding: const EdgeInsets.symmetric(horizontal: 24.0, vertical: 20.0),
              itemCount: items.length,
              separatorBuilder: (context, index) => const SizedBox(height: 12),
              itemBuilder: (context, index) {
                return _buildChecklistItem(items[index]);
              },
            );
          },
        ),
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
              _loadChecklist();
            },
          ),
        ),
      ),
    );
  }
}
