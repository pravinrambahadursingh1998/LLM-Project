export interface ErpMenuItem {
  label: string;
  path: string;
  icon: string;
}

export interface ErpModuleConfig {
  id: string;
  name: string;
  tagline: string;
  description: string;
  icon: string;
  accent: string;
  accentDark: string;
  sidebarFrom: string;
  sidebarTo: string;
  baseRoute: string;
  menuItems: ErpMenuItem[];
}

export const ERP_MODULES: ErpModuleConfig[] = [
  {
    id: 'banking',
    name: 'Banking System',
    tagline: 'Core Banking Module',
    description: 'Accounts, transactions, loans, branches, and customer management.',
    icon: 'banking',
    accent: '#0b2d5b',
    accentDark: '#071f3f',
    sidebarFrom: '#0b2d5b',
    sidebarTo: '#153050',
    baseRoute: '/erp/banking',
    menuItems: [
      { label: 'Dashboard', path: 'dashboard', icon: 'dashboard' },
      { label: 'Accounts', path: 'accounts', icon: 'accounts' },
      { label: 'Transactions', path: 'transactions', icon: 'transactions' },
      { label: 'Loans', path: 'loans', icon: 'loans' },
      { label: 'Customers', path: 'customers', icon: 'customers' },
      { label: 'Branches', path: 'branches', icon: 'branches' },
      { label: 'Reports', path: 'reports', icon: 'reports' },
      { label: 'Settings', path: 'settings', icon: 'settings' },
    ],
  },
  {
    id: 'hospital',
    name: 'Hospital System',
    tagline: 'Healthcare ERP Module',
    description: 'Patients, doctors, appointments, wards, pharmacy, and billing.',
    icon: 'hospital',
    accent: '#1a6b5c',
    accentDark: '#0f4a40',
    sidebarFrom: '#1a6b5c',
    sidebarTo: '#0f3d35',
    baseRoute: '/erp/hospital',
    menuItems: [
      { label: 'Dashboard', path: 'dashboard', icon: 'dashboard' },
      { label: 'Patients', path: 'patients', icon: 'patients' },
      { label: 'Doctors', path: 'doctors', icon: 'doctors' },
      { label: 'Appointments', path: 'appointments', icon: 'appointments' },
      { label: 'Wards & Beds', path: 'wards', icon: 'wards' },
      { label: 'Pharmacy', path: 'pharmacy', icon: 'pharmacy' },
      { label: 'Billing', path: 'billing', icon: 'billing' },
      { label: 'Reports', path: 'reports', icon: 'reports' },
      { label: 'Settings', path: 'settings', icon: 'settings' },
    ],
  },
  {
    id: 'education',
    name: 'School / College / University',
    tagline: 'Education ERP Module',
    description: 'Students, faculty, classes, courses, fees, and examinations.',
    icon: 'education',
    accent: '#2e5a8f',
    accentDark: '#1a3d66',
    sidebarFrom: '#2e74b8',
    sidebarTo: '#1a4f8f',
    baseRoute: '/erp/education',
    menuItems: [
      { label: 'Dashboard', path: 'dashboard', icon: 'dashboard' },
      { label: 'Students', path: 'students', icon: 'students' },
      { label: 'Faculty', path: 'faculty', icon: 'faculty' },
      { label: 'Classes & Sections', path: 'classes', icon: 'classes' },
      { label: 'Courses', path: 'courses', icon: 'courses' },
      { label: 'Fees', path: 'fees', icon: 'fees' },
      { label: 'Examinations', path: 'examinations', icon: 'examinations' },
      { label: 'Reports', path: 'reports', icon: 'reports' },
      { label: 'Settings', path: 'settings', icon: 'settings' },
    ],
  },
  {
    id: 'attendance',
    name: 'Attendance System',
    tagline: 'Attendance & Workforce Module',
    description: 'Mark attendance, leave management, shifts, and biometric integration.',
    icon: 'attendance',
    accent: '#5b3d8f',
    accentDark: '#3d2866',
    sidebarFrom: '#6b4fa0',
    sidebarTo: '#3d2866',
    baseRoute: '/erp/attendance',
    menuItems: [
      { label: 'Dashboard', path: 'dashboard', icon: 'dashboard' },
      { label: 'Mark Attendance', path: 'mark', icon: 'mark' },
      { label: 'Attendance Report', path: 'reports', icon: 'reports' },
      { label: 'Leave Management', path: 'leave', icon: 'leave' },
      { label: 'Shifts & Timetable', path: 'shifts', icon: 'shifts' },
      { label: 'Biometric Devices', path: 'devices', icon: 'devices' },
      { label: 'Employees / Students', path: 'members', icon: 'members' },
      { label: 'Settings', path: 'settings', icon: 'settings' },
    ],
  },
];

export function getErpModule(id: string): ErpModuleConfig | undefined {
  return ERP_MODULES.find((m) => m.id === id);
}
