import 'package:flutter/material.dart';
import 'ticket_list_screen.dart';
import 'checklist_screen.dart';
import 'leave_screen.dart';
import 'service_request_screen.dart';
import 'login_screen.dart';
import '../utils/theme_constants.dart';
import '../services/api_service.dart';
import 'package:shared_preferences/shared_preferences.dart';

class DashboardScreen extends StatefulWidget {
  final String username;
  final String userEmail;

  const DashboardScreen({super.key, this.username = 'Staff Member', this.userEmail = ''});

  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  final ApiService _apiService = ApiService();
  int _activeTicketCount = 0;
  Map<String, dynamic>? _todayShift;
  bool _isLoadingShift = true;

  @override
  void initState() {
    super.initState();
    _fetchDashboardData();
  }

  Future<void> _fetchDashboardData() async {
    setState(() => _isLoadingShift = true);
    await Future.wait([
      _fetchTicketCount(),
      _fetchTodayShift(),
    ]);
    if (mounted) setState(() => _isLoadingShift = false);
  }

  Future<void> _fetchTodayShift() async {
    final shift = await _apiService.getTodayShift(widget.userEmail);
    if (mounted) {
      setState(() {
        _todayShift = shift;
      });
    }
  }

  Future<void> _fetchTicketCount() async {
    try {
      final tickets = await _apiService.getTickets(workerName: widget.username);
      setState(() {
        _activeTicketCount = tickets.where((t) => t.status.toLowerCase() != 'completed').length;
      });
    } catch (e) {
      debugPrint('Error fetching ticket count: $e');
    }
  }

  Future<void> _confirmLogout() async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        contentPadding: const EdgeInsets.fromLTRB(28, 28, 28, 20),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              width: 64,
              height: 64,
              decoration: BoxDecoration(
                color: AppTheme.accentRose.withOpacity(0.1),
                shape: BoxShape.circle,
              ),
              child: const Icon(Icons.logout_rounded,
                  color: AppTheme.accentRose, size: 34),
            ),
            const SizedBox(height: 18),
            const Text('Log Out?', style: AppTheme.heading2),
            const SizedBox(height: 10),
            Text(
              'You will be signed out of your staff account.',
              style: AppTheme.bodyMedium.copyWith(fontSize: 14, height: 1.5),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 24),
            Row(
              children: [
                Expanded(
                  child: OutlinedButton(
                    onPressed: () => Navigator.of(ctx).pop(false),
                    style: OutlinedButton.styleFrom(
                      padding: const EdgeInsets.symmetric(vertical: 14),
                      shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(12)),
                      side: BorderSide(
                          color: AppTheme.textSecondary.withOpacity(0.3)),
                    ),
                    child: const Text('Cancel',
                        style: TextStyle(
                            color: AppTheme.textSecondary,
                            fontWeight: FontWeight.w600)),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: ElevatedButton(
                    onPressed: () => Navigator.of(ctx).pop(true),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppTheme.accentRose,
                      foregroundColor: Colors.white,
                      padding: const EdgeInsets.symmetric(vertical: 14),
                      shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(12)),
                      elevation: 0,
                    ),
                    child: const Text('Log Out',
                        style: TextStyle(fontWeight: FontWeight.bold)),
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );

    if (confirmed == true && mounted) {
      // Clear session
      final prefs = await SharedPreferences.getInstance();
      await prefs.clear();

      Navigator.pushAndRemoveUntil(
        context,
        MaterialPageRoute(builder: (_) => const LoginScreen()),
        (route) => false,
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Staff Portal'),
        actions: [
          IconButton(
            icon: Stack(
              children: [
                const Icon(Icons.notifications_none_rounded),
                if (_activeTicketCount > 0)
                  Positioned(
                    right: 0,
                    top: 0,
                    child: Container(
                      padding: const EdgeInsets.all(2),
                      decoration: BoxDecoration(
                        color: AppTheme.accentRose,
                        borderRadius: BorderRadius.circular(6),
                      ),
                      constraints: const BoxConstraints(minWidth: 12, minHeight: 12),
                      child: Text(
                        '$_activeTicketCount',
                        style: const TextStyle(color: Colors.white, fontSize: 8, fontWeight: FontWeight.bold),
                        textAlign: TextAlign.center,
                      ),
                    ),
                  ),
              ],
            ),
            onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (context) => TicketListScreen(workerName: widget.username))),
          ),
          Padding(
            padding: const EdgeInsets.only(right: 12.0, left: 4.0),
            child: PopupMenuButton<String>(
              offset: const Offset(0, 48),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(16),
              ),
              elevation: 8,
              color: AppTheme.surfaceColor,
              onSelected: (value) {
                if (value == 'logout') _confirmLogout();
              },
              itemBuilder: (context) => [
                PopupMenuItem<String>(
                  enabled: false,
                  padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        widget.username,
                        style: const TextStyle(
                          color: AppTheme.textPrimary,
                          fontWeight: FontWeight.bold,
                          fontSize: 15,
                        ),
                      ),
                      if (widget.userEmail.isNotEmpty) ...[
                        const SizedBox(height: 2),
                        Text(
                          widget.userEmail,
                          style: const TextStyle(
                            color: AppTheme.textSecondary,
                            fontSize: 12,
                          ),
                        ),
                      ],
                      const SizedBox(height: 8),
                      Divider(
                        color: AppTheme.textSecondary.withOpacity(0.15),
                        height: 1,
                      ),
                    ],
                  ),
                ),
                const PopupMenuItem<String>(
                  value: 'logout',
                  padding: EdgeInsets.symmetric(horizontal: 16, vertical: 4),
                  child: Row(
                    children: [
                      Icon(Icons.logout_rounded,
                          color: AppTheme.accentRose, size: 20),
                      SizedBox(width: 12),
                      Text(
                        'Log Out',
                        style: TextStyle(
                          color: AppTheme.accentRose,
                          fontWeight: FontWeight.w600,
                          fontSize: 14,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
              child: CircleAvatar(
                radius: 17,
                backgroundColor: AppTheme.primaryColor.withOpacity(0.1),
                child: const Icon(Icons.person_outline_rounded,
                    size: 20, color: AppTheme.primaryColor),
              ),
            ),
          ),
        ],
      ),
      body: SafeArea(
        child: RefreshIndicator(
          onRefresh: _fetchDashboardData,
          child: SingleChildScrollView(
            physics: const AlwaysScrollableScrollPhysics(),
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
                  _buildShiftCard(),
                ],
              ),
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
          'Hello ${widget.username},',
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
          '${_activeTicketCount > 0 ? _activeTicketCount : "No"} active tickets',
          Icons.assignment_rounded,
          AppTheme.accentIndigo,
          () => Navigator.push(context, MaterialPageRoute(builder: (context) => TicketListScreen(workerName: widget.username))),
        ),
        _buildMenuCard(
          context,
          'Checklist',
          'Daily routines',
          Icons.fact_check_rounded,
          AppTheme.accentEmerald,
          () => Navigator.push(context, MaterialPageRoute(builder: (context) => ChecklistScreen(userEmail: widget.userEmail))),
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

  Widget _buildShiftCard() {
    if (_isLoadingShift) {
      return Container(
        height: 120,
        width: double.infinity,
        decoration: AppTheme.cardDecoration,
        child: const Center(child: CircularProgressIndicator()),
      );
    }

    final hasShift = _todayShift != null;
    
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        gradient: hasShift ? AppTheme.primaryGradient : AppTheme.accentRoseGradient,
        borderRadius: BorderRadius.circular(24),
        boxShadow: [
          BoxShadow(
            color: (hasShift ? AppTheme.primaryColor : AppTheme.accentRose).withOpacity(0.3),
            blurRadius: 20,
            offset: const Offset(0, 10),
          ),
        ],
      ),
      child: Row(
        children: [
          Icon(hasShift ? Icons.access_time_filled_rounded : Icons.info_outline_rounded, color: Colors.white, size: 40),
          const SizedBox(width: 20),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  hasShift ? "Today's Shift" : 'No Shift Today',
                  style: const TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold),
                ),
                const SizedBox(height: 4),
                if (hasShift) ...[
                  Text(
                    _todayShift!['time'] ?? 'N/A',
                    style: const TextStyle(color: Colors.white, fontSize: 24, fontWeight: FontWeight.w900),
                  ),
                  const SizedBox(height: 4),
                  Row(
                    children: [
                      const Icon(Icons.location_on_rounded, color: Colors.white70, size: 14),
                      const SizedBox(width: 4),
                      Text(
                        _todayShift!['zone'] ?? 'Unknown Location',
                        style: const TextStyle(color: Colors.white70, fontSize: 14, fontWeight: FontWeight.w600),
                      ),
                    ],
                  ),
                ] else
                   Text(
                    'No shift has been assigned to you for today.',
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
