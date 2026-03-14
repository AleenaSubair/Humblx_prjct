import 'package:flutter/material.dart';
import 'screens/dashboard_screen.dart';
import 'utils/theme_constants.dart';

void main() {
  runApp(const StaffApp());
}

class StaffApp extends StatelessWidget {
  const StaffApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      title: 'Staff App',
      theme: AppTheme.lightTheme,
      home: const DashboardScreen(),
    );
  }
}

