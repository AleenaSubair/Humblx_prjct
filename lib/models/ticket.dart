class Ticket {
  final String id;
  final String department;
  final String status;
  final String assignedTo;
  final String priority;
  final String description;
  final DateTime createdAt;

  Ticket({
    required this.id,
    required this.department,
    required this.status,
    required this.assignedTo,
    required this.priority,
    required this.description,
    required this.createdAt,
  });

  factory Ticket.fromJson(Map<String, dynamic> json) {
    return Ticket(
      id: json['_id'],
      department: json['department'],
      status: json['status'],
      assignedTo: json['assignedTo'],
      priority: json['priority'],
      description: json['description'],
      createdAt: DateTime.parse(json['createdAt']),
    );
  }
}
