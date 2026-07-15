import 'package:flutter/material.dart';
import '../utils/theme_constants.dart';
import '../services/api_service.dart';
import 'login_screen.dart';

class ForgotPasswordScreen extends StatefulWidget {
  const ForgotPasswordScreen({super.key});

  @override
  State<ForgotPasswordScreen> createState() => _ForgotPasswordScreenState();
}

class _ForgotPasswordScreenState extends State<ForgotPasswordScreen>
    with TickerProviderStateMixin {
  // ─── Step tracking ───────────────────────────────────────────────────────
  // 0 = enter email, 1 = enter OTP, 2 = set new password
  int _currentStep = 0;

  // ─── Controllers ─────────────────────────────────────────────────────────
  final _emailController = TextEditingController();
  final _otpController = TextEditingController();
  final _newPasswordController = TextEditingController();
  final _confirmPasswordController = TextEditingController();

  // ─── State ────────────────────────────────────────────────────────────────
  bool _isLoading = false;
  bool _isNewPasswordVisible = false;
  bool _isConfirmPasswordVisible = false;
  String _email = '';

  final ApiService _apiService = ApiService();

  late AnimationController _fadeController;
  late Animation<double> _fadeAnimation;

  @override
  void initState() {
    super.initState();
    _fadeController = AnimationController(
      duration: const Duration(milliseconds: 350),
      vsync: this,
    );
    _fadeAnimation = CurvedAnimation(
      parent: _fadeController,
      curve: Curves.easeInOut,
    );
    _fadeController.forward();
  }

  @override
  void dispose() {
    _emailController.dispose();
    _otpController.dispose();
    _newPasswordController.dispose();
    _confirmPasswordController.dispose();
    _fadeController.dispose();
    super.dispose();
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Step transitions
  // ──────────────────────────────────────────────────────────────────────────
  void _goToStep(int step) {
    _fadeController.reverse().then((_) {
      setState(() => _currentStep = step);
      _fadeController.forward();
    });
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Step 1 – Request OTP
  // ──────────────────────────────────────────────────────────────────────────
  Future<void> _handleRequestOtp() async {
    final email = _emailController.text.trim();
    if (email.isEmpty) {
      _showError('Please enter your email address.');
      return;
    }
    final emailRegex = RegExp(r'^[\w\-\.]+@([\w\-]+\.)+[\w\-]{2,4}$');
    if (!emailRegex.hasMatch(email)) {
      _showError('Please enter a valid email address.');
      return;
    }

    setState(() => _isLoading = true);
    final response = await _apiService.forgotPassword(email: email);
    setState(() => _isLoading = false);

    if (!mounted) return;

    // Always advance — we show a generic message to prevent email enumeration
    _email = email;
    _showSnack(
      response['body']['message'] ??
          'If this email exists, an OTP has been sent.',
      isError: false,
    );
    _goToStep(1);
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Step 2 – Verify OTP (client-side gating only; server validates on reset)
  // ──────────────────────────────────────────────────────────────────────────
  void _handleVerifyOtp() {
    final otp = _otpController.text.trim();
    if (otp.length != 6 || int.tryParse(otp) == null) {
      _showError('Please enter the 6-digit code sent to your email.');
      return;
    }
    _goToStep(2);
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Step 3 – Reset password
  // ──────────────────────────────────────────────────────────────────────────
  Future<void> _handleResetPassword() async {
    final newPassword = _newPasswordController.text;
    final confirmPassword = _confirmPasswordController.text;

    if (newPassword.isEmpty) {
      _showError('Please enter a new password.');
      return;
    }
    final passwordRegex =
        RegExp(r'^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$');
    if (!passwordRegex.hasMatch(newPassword)) {
      _showError(
          'Password must be at least 8 characters with a letter, number, and special character.');
      return;
    }
    if (newPassword != confirmPassword) {
      _showError('Passwords do not match.');
      return;
    }

    setState(() => _isLoading = true);
    final response = await _apiService.resetPassword(
      email: _email,
      otp: _otpController.text.trim(),
      newPassword: newPassword,
    );
    setState(() => _isLoading = false);

    if (!mounted) return;

    if (response['statusCode'] == 200) {
      _showSuccessDialog();
    } else {
      final msg = response['body']['message'] ?? 'Reset failed. Please try again.';
      _showError(msg);
      // If OTP expired, go back to step 0
      if (msg.toLowerCase().contains('expired')) {
        Future.delayed(const Duration(seconds: 2), () {
          if (mounted) _goToStep(0);
        });
      }
    }
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Helpers
  // ──────────────────────────────────────────────────────────────────────────
  void _showError(String message) {
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(
      content: Text(message),
      backgroundColor: AppTheme.accentRose,
      behavior: SnackBarBehavior.floating,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
    ));
  }

  void _showSnack(String message, {required bool isError}) {
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(
      content: Text(message),
      backgroundColor: isError ? AppTheme.accentRose : AppTheme.primaryColor,
      behavior: SnackBarBehavior.floating,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
    ));
  }

  void _showSuccessDialog() {
    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (ctx) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        contentPadding: const EdgeInsets.all(32),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              width: 72,
              height: 72,
              decoration: BoxDecoration(
                color: AppTheme.accentEmerald.withOpacity(0.12),
                shape: BoxShape.circle,
              ),
              child: const Icon(Icons.check_circle_rounded,
                  color: AppTheme.accentEmerald, size: 40),
            ),
            const SizedBox(height: 20),
            const Text(
              'Password Reset!',
              style: AppTheme.heading2,
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 10),
            Text(
              'Your password has been updated successfully. Please log in with your new password.',
              style: AppTheme.bodyMedium
                  .copyWith(fontSize: 14, height: 1.5),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 28),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: () {
                  Navigator.of(ctx).pop();
                  Navigator.pushAndRemoveUntil(
                    context,
                    MaterialPageRoute(
                        builder: (_) => const LoginScreen()),
                    (route) => false,
                  );
                },
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppTheme.primaryColor,
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.symmetric(vertical: 14),
                  shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(12)),
                  elevation: 0,
                ),
                child: const Text('Back to Login',
                    style: TextStyle(
                        fontSize: 15, fontWeight: FontWeight.bold)),
              ),
            ),
          ],
        ),
      ),
    );
  }

  // ──────────────────────────────────────────────────────────────────────────
  // UI helpers
  // ──────────────────────────────────────────────────────────────────────────
  InputDecoration _inputDecoration(String label, IconData icon) {
    return InputDecoration(
      labelText: label,
      prefixIcon: Icon(icon),
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide:
            BorderSide(color: AppTheme.textSecondary.withOpacity(0.2)),
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide:
            BorderSide(color: AppTheme.textSecondary.withOpacity(0.2)),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide:
            const BorderSide(color: AppTheme.primaryColor, width: 2),
      ),
    );
  }

  Widget _primaryButton(String label, VoidCallback onPressed) {
    return SizedBox(
      width: double.infinity,
      height: 56,
      child: ElevatedButton(
        onPressed: _isLoading ? null : onPressed,
        style: ElevatedButton.styleFrom(
          backgroundColor: AppTheme.primaryColor,
          foregroundColor: Colors.white,
          shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(12)),
          elevation: 0,
        ),
        child: _isLoading
            ? const SizedBox(
                width: 22,
                height: 22,
                child: CircularProgressIndicator(
                    color: Colors.white, strokeWidth: 2.5))
            : Text(label,
                style: const TextStyle(
                    fontSize: 16, fontWeight: FontWeight.bold)),
      ),
    );
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Step widgets
  // ──────────────────────────────────────────────────────────────────────────

  Widget _buildStep1() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        // Icon
        Center(
          child: Container(
            width: 80,
            height: 80,
            decoration: BoxDecoration(
              color: AppTheme.primaryColor.withOpacity(0.1),
              shape: BoxShape.circle,
            ),
            child: const Icon(Icons.lock_reset_rounded,
                size: 40, color: AppTheme.primaryColor),
          ),
        ),
        const SizedBox(height: 28),
        const Text('Forgot Password?',
            style: AppTheme.heading1, textAlign: TextAlign.center),
        const SizedBox(height: 10),
        Text(
          "Enter your registered email and we'll send you a verification code.",
          style: AppTheme.bodyMedium.copyWith(height: 1.5),
          textAlign: TextAlign.center,
        ),
        const SizedBox(height: 40),
        TextField(
          controller: _emailController,
          keyboardType: TextInputType.emailAddress,
          decoration: _inputDecoration('Email Address', Icons.email_outlined),
        ),
        const SizedBox(height: 24),
        _primaryButton('Send Reset Code', _handleRequestOtp),
      ],
    );
  }

  Widget _buildStep2() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        // Icon
        Center(
          child: Container(
            width: 80,
            height: 80,
            decoration: BoxDecoration(
              color: AppTheme.secondaryColor.withOpacity(0.1),
              shape: BoxShape.circle,
            ),
            child: const Icon(Icons.mark_email_read_rounded,
                size: 40, color: AppTheme.secondaryColor),
          ),
        ),
        const SizedBox(height: 28),
        const Text('Check Your Email',
            style: AppTheme.heading1, textAlign: TextAlign.center),
        const SizedBox(height: 10),
        RichText(
          textAlign: TextAlign.center,
          text: TextSpan(
            style: AppTheme.bodyMedium.copyWith(height: 1.5),
            children: [
              const TextSpan(text: "We sent a 6-digit code to "),
              TextSpan(
                text: _email,
                style: const TextStyle(
                    color: AppTheme.primaryColor,
                    fontWeight: FontWeight.bold),
              ),
            ],
          ),
        ),
        const SizedBox(height: 40),
        TextField(
          controller: _otpController,
          keyboardType: TextInputType.number,
          maxLength: 6,
          textAlign: TextAlign.center,
          style: const TextStyle(
              fontSize: 28,
              fontWeight: FontWeight.bold,
              letterSpacing: 10,
              color: AppTheme.textPrimary),
          decoration: InputDecoration(
            hintText: '------',
            hintStyle: TextStyle(
              fontSize: 28,
              fontWeight: FontWeight.bold,
              letterSpacing: 10,
              color: AppTheme.textSecondary.withOpacity(0.4),
            ),
            counterText: '',
            border: OutlineInputBorder(
              borderRadius: BorderRadius.circular(12),
              borderSide:
                  BorderSide(color: AppTheme.textSecondary.withOpacity(0.2)),
            ),
            enabledBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(12),
              borderSide:
                  BorderSide(color: AppTheme.textSecondary.withOpacity(0.2)),
            ),
            focusedBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(12),
              borderSide:
                  const BorderSide(color: AppTheme.primaryColor, width: 2),
            ),
          ),
        ),
        const SizedBox(height: 24),
        _primaryButton('Verify Code', _handleVerifyOtp),
        const SizedBox(height: 16),
        // Resend link
        Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Text("Didn't receive the code? ",
                style: AppTheme.bodyMedium.copyWith(fontSize: 14)),
            TextButton(
              onPressed: _isLoading
                  ? null
                  : () {
                      _otpController.clear();
                      _goToStep(0);
                    },
              child: const Text('Resend',
                  style: TextStyle(
                      color: AppTheme.primaryColor,
                      fontWeight: FontWeight.bold,
                      fontSize: 14)),
            ),
          ],
        ),
      ],
    );
  }

  Widget _buildStep3() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        // Icon
        Center(
          child: Container(
            width: 80,
            height: 80,
            decoration: BoxDecoration(
              color: AppTheme.accentEmerald.withOpacity(0.1),
              shape: BoxShape.circle,
            ),
            child: const Icon(Icons.lock_open_rounded,
                size: 40, color: AppTheme.accentEmerald),
          ),
        ),
        const SizedBox(height: 28),
        const Text('Set New Password',
            style: AppTheme.heading1, textAlign: TextAlign.center),
        const SizedBox(height: 10),
        Text(
          'Create a strong password with at least 8 characters, a number, and a special symbol.',
          style: AppTheme.bodyMedium.copyWith(height: 1.5),
          textAlign: TextAlign.center,
        ),
        const SizedBox(height: 40),
        // New password
        TextField(
          controller: _newPasswordController,
          obscureText: !_isNewPasswordVisible,
          decoration: _inputDecoration(
                  'New Password', Icons.lock_outline)
              .copyWith(
            suffixIcon: IconButton(
              icon: Icon(_isNewPasswordVisible
                  ? Icons.visibility_off
                  : Icons.visibility),
              onPressed: () => setState(
                  () => _isNewPasswordVisible = !_isNewPasswordVisible),
            ),
          ),
        ),
        const SizedBox(height: 20),
        // Confirm password
        TextField(
          controller: _confirmPasswordController,
          obscureText: !_isConfirmPasswordVisible,
          decoration: _inputDecoration(
                  'Confirm Password', Icons.lock_outline)
              .copyWith(
            suffixIcon: IconButton(
              icon: Icon(_isConfirmPasswordVisible
                  ? Icons.visibility_off
                  : Icons.visibility),
              onPressed: () => setState(() =>
                  _isConfirmPasswordVisible = !_isConfirmPasswordVisible),
            ),
          ),
        ),
        const SizedBox(height: 24),
        _primaryButton('Reset Password', _handleResetPassword),
      ],
    );
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Build
  // ──────────────────────────────────────────────────────────────────────────
  @override
  Widget build(BuildContext context) {
    // Progress indicator config
    final steps = ['Email', 'Verify', 'Reset'];

    return Scaffold(
      appBar: AppBar(
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios_new_rounded),
          onPressed: () {
            if (_currentStep > 0) {
              _goToStep(_currentStep - 1);
            } else {
              Navigator.pop(context);
            }
          },
        ),
        backgroundColor: Colors.transparent,
        elevation: 0,
      ),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.symmetric(horizontal: 24.0, vertical: 8),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              // ── Step progress indicator ──────────────────────────────
              Row(
                children: List.generate(steps.length * 2 - 1, (i) {
                  if (i.isOdd) {
                    // Connector line
                    final stepIndex = i ~/ 2;
                    return Expanded(
                      child: Container(
                        height: 2,
                        color: _currentStep > stepIndex
                            ? AppTheme.primaryColor
                            : AppTheme.textSecondary.withOpacity(0.15),
                      ),
                    );
                  }
                  final stepIndex = i ~/ 2;
                  final isActive = _currentStep == stepIndex;
                  final isDone = _currentStep > stepIndex;
                  return Column(
                    children: [
                      AnimatedContainer(
                        duration: const Duration(milliseconds: 300),
                        width: 32,
                        height: 32,
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          color: isDone
                              ? AppTheme.primaryColor
                              : isActive
                                  ? AppTheme.primaryColor
                                  : AppTheme.textSecondary.withOpacity(0.12),
                        ),
                        child: Center(
                          child: isDone
                              ? const Icon(Icons.check_rounded,
                                  color: Colors.white, size: 16)
                              : Text(
                                  '${stepIndex + 1}',
                                  style: TextStyle(
                                    color: isActive
                                        ? Colors.white
                                        : AppTheme.textSecondary,
                                    fontWeight: FontWeight.bold,
                                    fontSize: 13,
                                  ),
                                ),
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        steps[stepIndex],
                        style: TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.w600,
                          color: isActive || isDone
                              ? AppTheme.primaryColor
                              : AppTheme.textSecondary.withOpacity(0.5),
                        ),
                      ),
                    ],
                  );
                }),
              ),
              const SizedBox(height: 40),

              // ── Animated step content ────────────────────────────────
              FadeTransition(
                opacity: _fadeAnimation,
                child: _currentStep == 0
                    ? _buildStep1()
                    : _currentStep == 1
                        ? _buildStep2()
                        : _buildStep3(),
              ),
              const SizedBox(height: 32),
            ],
          ),
        ),
      ),
    );
  }
}
