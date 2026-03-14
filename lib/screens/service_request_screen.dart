import 'package:flutter/material.dart';
import '../services/api_service.dart';
import '../utils/theme_constants.dart';

class ServiceRequestScreen extends StatefulWidget {
  const ServiceRequestScreen({super.key});

  @override
  State<ServiceRequestScreen> createState() => _ServiceRequestScreenState();
}

class _ServiceRequestScreenState extends State<ServiceRequestScreen> {
  final ApiService _apiService = ApiService();
  final _formKey = GlobalKey<FormState>();
  
  String _selectedType = 'OT Cleaning';
  String _details = '';
  final String _staffId = 'staff123';

  final List<String> _requestTypes = [
    'OT Cleaning',
    'Ward Cleaning',
    'Unexpected Ward Cleaning',
    'Equipment Repair',
    'Catering Support',
    'Security Assistance',
  ];

  void _submitRequest() async {
    if (_formKey.currentState!.validate()) {
      _formKey.currentState!.save();
      try {
        await _apiService.createServiceRequest({
          'staffId': _staffId,
          'type': _selectedType,
          'details': _details,
        });
        if (mounted) {
          _showSuccessSnackBar();
          Navigator.pop(context);
        }
      } catch (e) {
        if (mounted) _showErrorSnackBar(e.toString());
      }
    }
  }

  void _showSuccessSnackBar() {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: const Text('Service request submitted!'),
        backgroundColor: AppTheme.accentEmerald,
        behavior: SnackBarBehavior.floating,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
      ),
    );
  }

  void _showErrorSnackBar(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text('Error: $message'),
        backgroundColor: AppTheme.accentRose,
        behavior: SnackBarBehavior.floating,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Request Services')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.symmetric(horizontal: 24.0, vertical: 32.0),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('New Service Request', style: AppTheme.heading2),
              const SizedBox(height: 8),
              Text('Please select the type of service you need.', style: AppTheme.bodyMedium),
              const SizedBox(height: 32),
              _buildDropdownField(),
              const SizedBox(height: 24),
              _buildDetailsField(),
              const SizedBox(height: 48),
              _buildSubmitButton(),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildDropdownField() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text('Service categories', style: AppTheme.labelSmall),
        const SizedBox(height: 8),
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 20),
          decoration: AppTheme.cardDecoration,
          child: DropdownButtonHideUnderline(
            child: DropdownButtonFormField<String>(
              value: _selectedType,
              style: AppTheme.heading2.copyWith(fontSize: 16),
              decoration: const InputDecoration(border: InputBorder.none),
              items: _requestTypes.map((type) {
                return DropdownMenuItem(value: type, child: Text(type));
              }).toList(),
              onChanged: (value) => setState(() => _selectedType = value!),
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildDetailsField() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text('Additional details', style: AppTheme.labelSmall),
        const SizedBox(height: 8),
        TextFormField(
          maxLines: 4,
          style: AppTheme.heading2.copyWith(fontSize: 16, fontWeight: FontWeight.normal),
          decoration: InputDecoration(
            hintText: 'Describe the issue or request...',
            hintStyle: AppTheme.bodyMedium.copyWith(color: AppTheme.textSecondary.withOpacity(0.5)),
            filled: true,
            fillColor: AppTheme.surfaceColor,
            border: OutlineInputBorder(
              borderRadius: BorderRadius.circular(20),
              borderSide: BorderSide.none,
            ),
            enabledBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(20),
              borderSide: BorderSide.none,
            ),
            focusedBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(20),
              borderSide: const BorderSide(color: AppTheme.primaryColor, width: 2),
            ),
            contentPadding: const EdgeInsets.all(24),
          ),
          onSaved: (value) => _details = value ?? '',
        ),
      ],
    );
  }

  Widget _buildSubmitButton() {
    return SizedBox(
      width: double.infinity,
      child: ElevatedButton(
        onPressed: _submitRequest,
        style: ElevatedButton.styleFrom(
          backgroundColor: AppTheme.accentRose,
          foregroundColor: Colors.white,
          elevation: 0,
          padding: const EdgeInsets.symmetric(vertical: 20),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        ),
        child: const Text('Submit Request', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
      ),
    );
  }
}
