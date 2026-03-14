class ChecklistItem {
  final String id;
  final String staffId;
  final String item;
  final bool isCompleted;
  final DateTime date;

  ChecklistItem({
    required this.id,
    required this.staffId,
    required this.item,
    required this.isCompleted,
    required this.date,
  });

  factory ChecklistItem.fromJson(Map<String, dynamic> json) {
    return ChecklistItem(
      id: json['_id'],
      staffId: json['staffId'],
      item: json['item'],
      isCompleted: json['isCompleted'],
      date: DateTime.parse(json['date']),
    );
  }
}
