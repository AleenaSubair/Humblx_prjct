import 'package:flutter/material.dart';
import '../services/api_service.dart';
import '../models/leave.dart';
import '../utils/theme_constants.dart';
import 'package:intl/intl.dart';

class LeaveHistoryScreen extends StatefulWidget {
  final String staffId;

  const LeaveHistoryScreen({super.key, required this.staffId});

  @override
  State<LeaveHistoryScreen> createState() => _LeaveHistoryScreenState();
}

class _LeaveHistoryScreenState extends State<LeaveHistoryScreen> {
  final ApiService _apiService = ApiService();
  late Future<List<Leave>> _leavesFuture;

  @override
  void initState() {
    super.initState();
    _leavesFuture = _apiService.getLeaves(widget.staffId);
  }

  Color _getStatusColor(String status) {
    switch (status.toLowerCase()) {
      case 'approved':
        return AppTheme.accentEmerald;
      case 'rejected':
        return AppTheme.accentRose;
      case 'pending':
        return AppTheme.secondaryColor;
      default:
        return AppTheme.textSecondary;
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Leave History'),
      ),
      body: FutureBuilder<List<Leave>>(
        future: _leavesFuture,
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const Center(child: CircularProgressIndicator());
          } else if (snapshot.hasError) {
            return Center(child: Text('Error: ${snapshot.error}'));
          } else if (!snapshot.hasData || snapshot.data!.isEmpty) {
            return const Center(child: Text('No leave applications found.'));
          }

          final leaves = snapshot.data!;
          return ListView.builder(
            padding: const EdgeInsets.all(16),
            itemCount: leaves.length,
            itemBuilder: (context, index) {
              final leave = leaves[index];
              return Card(
                margin: const EdgeInsets.only(bottom: 16),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(15)),
                elevation: 0,
                color: AppTheme.surfaceColor,
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                            decoration: BoxDecoration(
                              color: _getStatusColor(leave.status).withOpacity(0.1),
                              borderRadius: BorderRadius.circular(20),
                            ),
                            child: Text(
                              leave.status.toUpperCase(),
                              style: TextStyle(
                                color: _getStatusColor(leave.status),
                                fontWeight: FontWeight.bold,
                                fontSize: 12,
                              ),
                            ),
                          ),
                          Text(
                            DateFormat('MMM dd, yyyy').format(leave.startDate),
                            style: AppTheme.labelSmall,
                          ),
                        ],
                      ),
                      const SizedBox(height: 12),
                      Text(
                        '${DateFormat('MMM dd').format(leave.startDate)} - ${DateFormat('MMM dd, yyyy').format(leave.endDate)}',
                        style: AppTheme.heading2.copyWith(fontSize: 16),
                      ),
                      const SizedBox(height: 8),
                      Text(
                        leave.reason,
                        style: AppTheme.bodyMedium,
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                      ),
                      if (leave.adminNote != null && leave.adminNote!.isNotEmpty) ...[
                        const Divider(height: 24),
                        Text(
                          'Admin Note:',
                          style: AppTheme.labelSmall.copyWith(fontWeight: FontWeight.bold),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          leave.adminNote!,
                          style: AppTheme.bodyMedium.copyWith(fontStyle: FontStyle.italic),
                        ),
                      ],
                    ],
                  ),
                ),
              );
            },
          );
        },
      ),
    );
  }
}
