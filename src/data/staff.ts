import { Department } from '../store/ticketStore.tsx';

export type StaffSubRole =
  | 'General Cleaner'
  | 'Ward Cleaner'
  | 'ICU Cleaner'
  | 'OT Cleaner'
  | 'Washroom Attendant'
  | 'Waste Handler'
  | 'Linen Attendant';

export const STAFF_SUB_ROLES: StaffSubRole[] = [
  'General Cleaner',
  'Ward Cleaner',
  'ICU Cleaner',
  'OT Cleaner',
  'Washroom Attendant',
  'Waste Handler',
  'Linen Attendant',
];

export interface StaffMember {
  id: string;
  name: string;
  role: Department;
  subRole: StaffSubRole;
  location: string;
  task: string;
  completion: number;
  status: 'active' | 'break' | 'emergency' | 'busy' | 'offline';
  email: string;
  phone: string;
}

export type LocationCategory = 'Ward' | 'Critical Care' | 'Public' | 'Support' | 'Clinical';

export interface HospitalZone {
  id: string;
  name: string;
  category: LocationCategory;
}

export const ZONES: HospitalZone[] = [
  { id: 'Z-001', name: 'Ward A', category: 'Ward' },
  { id: 'Z-002', name: 'Ward B', category: 'Ward' },
  { id: 'Z-003', name: 'ICU', category: 'Critical Care' },
  { id: 'Z-004', name: 'OT', category: 'Clinical' },
  { id: 'Z-005', name: 'Lobby', category: 'Public' },
  { id: 'Z-008', name: 'Nursing Room', category: 'Clinical' },
  { id: 'Z-009', name: 'OPD', category: 'Public' },
  { id: 'Z-010', name: 'Pharmacy', category: 'Support' },
  { id: 'Z-011', name: 'Labor Room', category: 'Clinical' },
  { id: 'Z-012', name: 'Floor 1', category: 'Support' },
  { id: 'Z-013', name: 'Floor 2', category: 'Support' },
  { id: 'Z-007', name: 'Corridor', category: 'Support' },
];

export type Zone = HospitalZone['name'];

export const HOUSEKEEPING_ADMIN = {
  name: 'Priya Sharma',
  department: 'Housekeeping' as Department,
};

export const STAFF_LIST: StaffMember[] = [
  {
    id: '1',
    name: 'Saranya',
    role: 'Housekeeping',
    subRole: 'Ward Cleaner',
    location: 'Ward A - Room 102',
    task: 'Sterilization',
    completion: 85,
    status: 'active',
    email: 'saranya@humblx.com',
    phone: '+1 234 567 8001'
  },
  {
    id: '2',
    name: 'Divya',
    role: 'Housekeeping',
    subRole: 'Linen Attendant',
    location: 'Ward B - Room 204',
    task: 'Bed Making',
    completion: 45,
    status: 'active',
    email: 'divya@humblx.com',
    phone: '+1 234 567 8002'
  },
  {
    id: '3',
    name: 'Sarah',
    role: 'Housekeeping',
    subRole: 'Washroom Attendant',
    location: 'Main Lobby',
    task: 'Detailed Cleaning',
    completion: 100,
    status: 'active',
    email: 'sarah@humblx.com',
    phone: '+1 234 567 8003'
  },
  {
    id: '4',
    name: 'Haider',
    role: 'Housekeeping',
    subRole: 'OT Cleaner',
    location: 'OT Room 2',
    task: 'Post-Op Cleaning',
    completion: 10,
    status: 'busy',
    email: 'haider@humblx.com',
    phone: '+1 234 567 8004'
  },
  {
    id: '5',
    name: 'Rahul',
    role: 'Housekeeping',
    subRole: 'ICU Cleaner',
    location: 'ICU Unit 1',
    task: 'Deep Cleaning',
    completion: 20,
    status: 'active',
    email: 'rahul@humblx.com',
    phone: '+1 234 567 8005'
  },
  {
    id: '6',
    name: 'Amit',
    role: 'Housekeeping',
    subRole: 'Waste Handler',
    location: 'Bio-waste Zone',
    task: 'Waste Collection',
    completion: 60,
    status: 'active',
    email: 'amit@humblx.com',
    phone: '+1 234 567 8006'
  }
];

