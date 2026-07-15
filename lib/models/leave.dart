class Leave {
  final String id;
  final String staffId;
  final DateTime startDate;
  final DateTime endDate;
  final String reason;
  final String status;
  final String? adminNote;

  Leave({
    required this.id,
    required this.staffId,
    required this.startDate,
    required this.endDate,
    required this.reason,
    required this.status,
    this.adminNote,
  });

  factory Leave.fromJson(Map<String, dynamic> json) {
    return Leave(
      id: json['_id'],
      staffId: json['staffId'],
      startDate: DateTime.parse(json['startDate']),
      endDate: DateTime.parse(json['endDate']),
      reason: json['reason'],
      status: json['status'],
      adminNote: json['adminNote'],
    );
  }
}
