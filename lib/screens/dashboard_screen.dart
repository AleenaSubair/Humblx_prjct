import 'package:flutter/material.dart';
import 'ticket_list_screen.dart';
import 'checklist_screen.dart';
import 'leave_screen.dart';
import 'service_request_screen.dart';
import '../utils/theme_constants.dart';

class DashboardScreen extends StatelessWidget {
  final String username;

  const DashboardScreen({super.key, this.username = 'Staff Member'});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Staff Portal'),
        actions: [
          IconButton(
            icon: const Icon(Icons.notifications_none_rounded),
            onPressed: () {},
          ),
          Padding(
            padding: const EdgeInsets.only(right: 16.0, left: 8.0),
            child: CircleAvatar(
              radius: 16,
              backgroundColor: AppTheme.primaryColor.withOpacity(0.1),
              child: const Icon(Icons.person_outline_rounded, size: 20, color: AppTheme.primaryColor),
            ),
          ),
        ],
      ),
      body: SafeArea(
        child: SingleChildScrollView(
          child: Padding(
            padding: const EdgeInsets.fromLTRB(24.0, 16.0, 24.0, 32.0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                _buildHeader(),
                const SizedBox(height: 40),
                _buildSectionHeader('Operations'),
                const SizedBox(height: 20),
                _buildMenuGrid(context),
                const SizedBox(height: 40),
                _buildStatusCard(),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildHeader() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'Hello $username,',
          style: AppTheme.heading1.copyWith(fontSize: 32),
        ),
        const SizedBox(height: 12),
        Container(
          width: 40,
          height: 4,
          decoration: BoxDecoration(
            color: AppTheme.primaryColor,
            borderRadius: BorderRadius.circular(2),
          ),
        ),
      ],
    );
  }

  Widget _buildSectionHeader(String title) {
    return Text(title, style: AppTheme.heading2);
  }

  Widget _buildMenuGrid(BuildContext context) {
    return GridView.count(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      crossAxisCount: 2,
      crossAxisSpacing: 20,
      mainAxisSpacing: 20,
      childAspectRatio: 0.9,
      children: [
        _buildMenuCard(
          context,
          'My Tasks',
          'Assigned tickets',
          Icons.assignment_rounded,
          AppTheme.accentIndigo,
          () => Navigator.push(context, MaterialPageRoute(builder: (context) => const TicketListScreen())),
        ),
        _buildMenuCard(
          context,
          'Checklist',
          'Daily routines',
          Icons.fact_check_rounded,
          AppTheme.accentEmerald,
          () => Navigator.push(context, MaterialPageRoute(builder: (context) => const ChecklistScreen())),
        ),
        _buildMenuCard(
          context,
          'Leave',
          'Submit request',
          Icons.calendar_month_rounded,
          AppTheme.accentAmber,
          () => Navigator.push(context, MaterialPageRoute(builder: (context) => const LeaveScreen())),
        ),
        _buildMenuCard(
          context,
          'Services',
          'Request help',
          Icons.support_agent_rounded,
          AppTheme.accentRose,
          () => Navigator.push(context, MaterialPageRoute(builder: (context) => const ServiceRequestScreen())),
        ),
      ],
    );
  }

  Widget _buildMenuCard(BuildContext context, String title, String subtitle, IconData icon, Color color, VoidCallback onTap) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.all(20),
        decoration: AppTheme.cardDecoration,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: color.withOpacity(0.1),
                borderRadius: BorderRadius.circular(16),
              ),
              child: Icon(icon, size: 28, color: color),
            ),
            const Spacer(),
            Text(title, style: AppTheme.heading2.copyWith(fontSize: 18)),
            const SizedBox(height: 4),
            Text(subtitle, style: AppTheme.labelSmall),
          ],
        ),
      ),
    );
  }

  Widget _buildStatusCard() {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        gradient: AppTheme.primaryGradient,
        borderRadius: BorderRadius.circular(24),
        boxShadow: [
          BoxShadow(
            color: AppTheme.primaryColor.withOpacity(0.3),
            blurRadius: 20,
            offset: const Offset(0, 10),
          ),
        ],
      ),
      child: Row(
        children: [
          const Icon(Icons.info_outline_rounded, color: Colors.white, size: 32),
          const SizedBox(width: 20),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'Quick Report',
                  style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold),
                ),
                Text(
                  'No urgent issues detected today.',
                  style: TextStyle(color: Colors.white.withOpacity(0.8), fontSize: 14),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
