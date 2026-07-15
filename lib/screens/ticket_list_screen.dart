import 'package:flutter/material.dart';
import '../models/ticket.dart';
import '../services/api_service.dart';
import '../utils/theme_constants.dart';
import 'package:intl/intl.dart';

class TicketListScreen extends StatefulWidget {
  final String? workerName;
  const TicketListScreen({super.key, this.workerName});

  @override
  State<TicketListScreen> createState() => _TicketListScreenState();
}

class _TicketListScreenState extends State<TicketListScreen> {
  final ApiService _apiService = ApiService();

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('My Assignments'),
      ),
      body: FutureBuilder<List<Ticket>>(
        future: _apiService.getTickets(workerName: widget.workerName),
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const Center(child: CircularProgressIndicator());
          } else if (snapshot.hasError) {
            return Center(child: Text('Error: ${snapshot.error}', style: AppTheme.bodyMedium));
          } else if (!snapshot.hasData || snapshot.data!.isEmpty) {
            return _buildEmptyState();
          }

          final tickets = snapshot.data!;
          return ListView.separated(
            padding: const EdgeInsets.symmetric(horizontal: 24.0, vertical: 20.0),
            itemCount: tickets.length,
            separatorBuilder: (context, index) => const SizedBox(height: 16),
            itemBuilder: (context, index) {
              return _buildTicketCard(tickets[index]);
            },
          );
        },
      ),
    );
  }

  Widget _buildEmptyState() {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(Icons.assignment_turned_in_rounded, size: 80, color: AppTheme.textSecondary.withOpacity(0.2)),
          const SizedBox(height: 20),
          Text('No assignments found', style: AppTheme.heading2.copyWith(color: AppTheme.textSecondary)),
        ],
      ),
    );
  }

  Widget _buildTicketCard(Ticket ticket) {
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: AppTheme.cardDecoration,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              _buildBadge(ticket.status.toUpperCase(), _getStatusColor(ticket.status)),
              _buildPriorityIndicator(ticket.priority),
            ],
          ),
          const SizedBox(height: 16),
          Text(ticket.description, style: AppTheme.heading2.copyWith(fontSize: 18)),
          const SizedBox(height: 8),
          Row(
            children: [
              Icon(Icons.business_rounded, size: 16, color: AppTheme.textSecondary),
              const SizedBox(width: 4),
              Text(ticket.department, style: AppTheme.bodyMedium.copyWith(fontSize: 14)),
              const Spacer(),
              Text(
                DateFormat('MMM dd, hh:mm a').format(ticket.createdAt),
                style: AppTheme.labelSmall,
              ),
            ],
          ),
          const SizedBox(height: 20),
          _buildActionButtons(ticket),
        ],
      ),
    );
  }

  Widget _buildBadge(String label, Color color) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
      decoration: BoxDecoration(
        color: color.withOpacity(0.1),
        borderRadius: BorderRadius.circular(30),
      ),
      child: Text(
        label,
        style: TextStyle(color: color, fontSize: 11, fontWeight: FontWeight.w800, letterSpacing: 0.5),
      ),
    );
  }

  Widget _buildPriorityIndicator(String priority) {
    Color color;
    switch (priority.toLowerCase()) {
      case 'high':
        color = AppTheme.accentRose;
        break;
      case 'medium':
        color = AppTheme.accentAmber;
        break;
      default:
        color = AppTheme.accentEmerald;
    }
    return Row(
      children: [
        Container(
          width: 8,
          height: 8,
          decoration: BoxDecoration(color: color, shape: BoxShape.circle),
        ),
        const SizedBox(width: 6),
        Text(priority.toUpperCase(), style: AppTheme.labelSmall.copyWith(color: AppTheme.textPrimary)),
      ],
    );
  }

  Widget _buildActionButtons(Ticket ticket) {
    if (ticket.status.toLowerCase() == 'completed') {
      return Row(
        children: [
          Icon(Icons.check_circle_outline_rounded, color: AppTheme.accentEmerald, size: 20),
          const SizedBox(width: 8),
          Text('Task Completed', style: TextStyle(color: AppTheme.accentEmerald, fontWeight: FontWeight.bold)),
        ],
      );
    }

    if (ticket.status.toLowerCase() == 'in-progress') {
      return Row(
        children: [
          Expanded(
            child: _buildButton(
              'Mark Completed',
              AppTheme.primaryColor,
              () async {
                await _apiService.updateTicketStatus(ticket.id, 'completed');
                setState(() {});
              },
            ),
          ),
        ],
      );
    }

    // Default: 'pending' or other
    return Row(
      children: [
        Expanded(
          child: _buildButton(
            'Start Task',
            AppTheme.accentIndigo,
            () async {
              await _apiService.updateTicketStatus(ticket.id, 'in-progress');
              setState(() {});
            },
          ),
        ),
      ],
    );
  }

  Widget _buildButton(String label, Color color, VoidCallback onTap) {
    return ElevatedButton(
      onPressed: onTap,
      style: ElevatedButton.styleFrom(
        backgroundColor: color,
        foregroundColor: Colors.white,
        elevation: 0,
        padding: const EdgeInsets.symmetric(vertical: 16),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      ),
      child: Text(label, style: const TextStyle(fontWeight: FontWeight.bold)),
    );
  }

  Color _getStatusColor(String status) {
    switch (status.toLowerCase()) {
      case 'completed':
        return AppTheme.accentEmerald;
      case 'in-progress':
        return AppTheme.accentIndigo;
      case 'pending':
        return AppTheme.accentAmber;
      default:
        return AppTheme.textSecondary;
    }
  }
} 