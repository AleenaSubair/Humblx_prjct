import 'package:flutter/material.dart';
import 'screens/login_screen.dart';
import 'utils/theme_constants.dart';
import 'services/api_service.dart';

import 'package:shared_preferences/shared_preferences.dart';
import 'screens/dashboard_screen.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final prefs = await SharedPreferences.getInstance();
  final isLoggedIn = prefs.getBool('is_logged_in') ?? false;
  final userName = prefs.getString('user_name') ?? '';
  final userEmail = prefs.getString('user_email') ?? '';

  runApp(StaffApp(
    initialScreen: isLoggedIn 
      ? DashboardScreen(username: userName, userEmail: userEmail)
      : const LoginScreen(),
  ));
}

class StaffApp extends StatelessWidget {
  final Widget initialScreen;
  const StaffApp({super.key, required this.initialScreen});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      title: 'Staff App',
      theme: AppTheme.lightTheme,
      home: initialScreen,
    );
  }
}

