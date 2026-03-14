class ServiceRequest {
  final String id;
  final String staffId;
  final String type;
  final String details;
  final String status;

  ServiceRequest({
    required this.id,
    required this.staffId,
    required this.type,
    required this.details,
    required this.status,
  });

  factory ServiceRequest.fromJson(Map<String, dynamic> json) {
    return ServiceRequest(
      id: json['_id'],
      staffId: json['staffId'] is Map ? json['staffId']['_id'] : json['staffId'],
      type: json['type'],
      details: json['details'] ?? '',
      status: json['status'],
    );
  }
}
