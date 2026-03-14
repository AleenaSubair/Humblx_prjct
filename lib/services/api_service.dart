import 'dart:convert';
import 'package:http/http.dart' as http;
import '../models/ticket.dart';
import '../models/leave.dart';
import '../models/service_request.dart';
import '../models/checklist_item.dart';

class ApiService {
  static const String baseUrl = 'http://10.0.2.2:5000/api'; // Use 10.0.2.2 for Android Emulator

  // Tickets
  Future<List<Ticket>> getTickets() async {
    final response = await http.get(Uri.parse('$baseUrl/tickets'));
    if (response.statusCode == 200) {
      List jsonResponse = json.decode(response.body);
      return jsonResponse.map((data) => Ticket.fromJson(data)).toList();
    } else {
      throw Exception('Failed to load tickets');
    }
  }

  Future<void> updateTicketStatus(String id, String status) async {
    await http.patch(
      Uri.parse('$baseUrl/tickets/$id/status'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({'status': status}),
    );
  }

  // Leaves
  Future<void> applyLeave(Map<String, dynamic> leaveData) async {
    await http.post(
      Uri.parse('$baseUrl/leaves'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode(leaveData),
    );
  }

  Future<List<Leave>> getLeaves(String staffId) async {
    final response = await http.get(Uri.parse('$baseUrl/leaves/$staffId'));
    if (response.statusCode == 200) {
      List jsonResponse = json.decode(response.body);
      return jsonResponse.map((data) => Leave.fromJson(data)).toList();
    } else {
      throw Exception('Failed to load leaves');
    }
  }

  // Service Requests
  Future<void> createServiceRequest(Map<String, dynamic> requestData) async {
    await http.post(
      Uri.parse('$baseUrl/service-requests'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode(requestData),
    );
  }

  Future<List<ServiceRequest>> getServiceRequests() async {
    final response = await http.get(Uri.parse('$baseUrl/service-requests'));
    if (response.statusCode == 200) {
      List jsonResponse = json.decode(response.body);
      return jsonResponse.map((data) => ServiceRequest.fromJson(data)).toList();
    } else {
      throw Exception('Failed to load service requests');
    }
  }

  // Checklists
  Future<List<ChecklistItem>> getDailyChecklist(String staffId, String date) async {
    final response = await http.get(Uri.parse('$baseUrl/checklists?staffId=$staffId&date=$date'));
    if (response.statusCode == 200) {
      List jsonResponse = json.decode(response.body);
      return jsonResponse.map((data) => ChecklistItem.fromJson(data)).toList();
    } else {
      throw Exception('Failed to load checklist');
    }
  }

  Future<void> updateChecklistItem(String id, bool isCompleted) async {
    await http.patch(
      Uri.parse('$baseUrl/checklists/$id'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({'isCompleted': isCompleted}),
    );
  }

  Future<void> addChecklistItem(Map<String, dynamic> itemData) async {
    await http.post(
      Uri.parse('$baseUrl/checklists'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode(itemData),
    );
  }

  // Authentication
  Future<Map<String, dynamic>> registerUser({
    required String fullName,
    required String email,
    required String password,
    required String department,
  }) async {
    try {
      final response = await http.post(
        Uri.parse('$baseUrl/auth/register'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          'fullName': fullName,
          'email': email,
          'password': password,
          'department': department,
        }),
      );

      return {
        'statusCode': response.statusCode,
        'body': jsonDecode(response.body),
      };
    } catch (e) {
      return {
        'statusCode': 500,
        'body': {'message': 'Network error: $e'},
      };
    }
  }

  Future<Map<String, dynamic>> verifyOTP({
    required String email,
    required String otp,
  }) async {
    try {
      final response = await http.post(
        Uri.parse('$baseUrl/auth/verify-otp'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          'email': email,
          'otp': otp,
        }),
      );

      return {
        'statusCode': response.statusCode,
        'body': jsonDecode(response.body),
      };
    } catch (e) {
      return {
        'statusCode': 500,
        'body': {'message': 'Network error: $e'},
      };
    }
  }

  Future<Map<String, dynamic>> loginUser({
    required String email,
    required String password,
  }) async {
    try {
      final response = await http.post(
        Uri.parse('$baseUrl/auth/login'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          'email': email,
          'password': password,
        }),
      );

      return {
        'statusCode': response.statusCode,
        'body': jsonDecode(response.body),
      };
    } catch (e) {
      return {
        'statusCode': 500,
        'body': {'message': 'Network error: $e'},
      };
    }
  }
}
