export type PortalId = 'banking' | 'hospital' | 'education' | 'attendance' | 'ai';

export type PortalFieldType = 'text' | 'email' | 'tel' | 'select' | 'password';

export interface PortalFieldOption {
  label: string;
  value: string;
}

export interface PortalField {
  key: string;
  label: string;
  placeholder: string;
  type: PortalFieldType;
  required?: boolean;
  pattern?: RegExp;
  patternMessage?: string;
  options?: PortalFieldOption[];
  loginOnly?: boolean;
  signupOnly?: boolean;
  halfWidth?: boolean;
}

export interface AuthPortalConfig {
  id: PortalId;
  name: string;
  tagline: string;
  description: string;
  tenantSlug: string;
  accent: string;
  accentDark: string;
  visualGradient: string;
  loginRoute: string;
  signupRoute: string;
  forgotPasswordRoute: string;
  successRedirect: string;
  loginTitle: string;
  loginSubtitle: string;
  signupTitle: string;
  signupSubtitle: string;
  submitButtonLabel: string;
  submitButtonLoadingLabel: string;
  loginFields: PortalField[];
  signupFields: PortalField[];
}

const loginEmailField: PortalField = {
  key: 'email',
  label: 'Registered Email',
  placeholder: 'e.g. user@company.com',
  type: 'email',
  required: true,
};

const loginPasswordField: PortalField = {
  key: 'password',
  label: 'Password',
  placeholder: 'Enter your password',
  type: 'password',
  required: true,
};

const baseSignupFields: PortalField[] = [
  {
    key: 'fullName',
    label: 'Full Name',
    placeholder: 'e.g. Rahul Sharma',
    type: 'text',
    required: true,
    signupOnly: true,
  },
  {
    key: 'email',
    label: 'Email Address',
    placeholder: 'e.g. rahul.sharma@email.com',
    type: 'email',
    required: true,
    halfWidth: true,
  },
  {
    key: 'mobile',
    label: 'Mobile Number',
    placeholder: 'e.g. 9876543210',
    type: 'tel',
    required: true,
    pattern: /^[0-9]{10}$/,
    patternMessage: 'Enter a valid 10-digit mobile number.',
    signupOnly: true,
    halfWidth: true,
  },
  {
    key: 'password',
    label: 'Password',
    placeholder: 'Create password (min. 6 characters)',
    type: 'password',
    required: true,
  },
];

export const AUTH_PORTALS: AuthPortalConfig[] = [
  {
    id: 'banking',
    name: 'Banking System',
    tagline: 'Core Banking Portal',
    description: 'Secure access for branch staff, relationship managers, and banking customers.',
    tenantSlug: 'banking',
    accent: '#0b2d5b',
    accentDark: '#071f3f',
    visualGradient: 'linear-gradient(165deg, #3d6ea8 0%, #2a5080 40%, #0b2d5b 100%)',
    loginRoute: '/auth/banking/login',
    signupRoute: '/auth/banking/signup',
    forgotPasswordRoute: '/auth/banking/forgot-password',
    successRedirect: '/erp/banking/dashboard',
    loginTitle: 'Bank Sign In',
    loginSubtitle: 'Access accounts, transactions, loans, and branch operations.',
    signupTitle: 'Open Banking Account',
    signupSubtitle: 'Register as a customer or request staff access for your branch.',
    submitButtonLabel: 'Open Banking Account',
    submitButtonLoadingLabel: 'Opening account...',
    loginFields: [
      {
        key: 'customerId',
        label: 'Customer / Employee ID',
        placeholder: 'e.g. CIF10234 or EMP0045',
        type: 'text',
        required: true,
        loginOnly: true,
      },
      {
        key: 'branchCode',
        label: 'Branch Code',
        placeholder: 'e.g. BR-MUM-001',
        type: 'text',
        required: true,
        loginOnly: true,
        halfWidth: true,
      },
      { ...loginEmailField, placeholder: 'e.g. customer@bank.com' },
      loginPasswordField,
    ],
    signupFields: [
      ...baseSignupFields,
      {
        key: 'accountType',
        label: 'Account Type',
        placeholder: '-- Select account type --',
        type: 'select',
        required: true,
        signupOnly: true,
        halfWidth: true,
        options: [
          { label: 'Savings Account', value: 'savings' },
          { label: 'Current Account', value: 'current' },
          { label: 'Staff / Employee', value: 'staff' },
        ],
      },
      {
        key: 'branchCode',
        label: 'Preferred Branch',
        placeholder: 'e.g. BR-DEL-002',
        type: 'text',
        required: true,
        signupOnly: true,
        halfWidth: true,
      },
      {
        key: 'customerId',
        label: 'CIF / Customer Reference',
        placeholder: 'e.g. CIF10234 (optional)',
        type: 'text',
        signupOnly: true,
        halfWidth: true,
      },
      {
        key: 'panLast4',
        label: 'PAN Last 4 Digits',
        placeholder: 'e.g. 1234',
        type: 'text',
        required: true,
        pattern: /^[0-9]{4}$/,
        patternMessage: 'Enter exactly 4 digits.',
        signupOnly: true,
        halfWidth: true,
      },
    ],
  },
  {
    id: 'hospital',
    name: 'Hospital System',
    tagline: 'Healthcare ERP Portal',
    description: 'Login for doctors, nurses, reception, pharmacy, and hospital administration.',
    tenantSlug: 'hospital',
    accent: '#1a6b5c',
    accentDark: '#0f4a40',
    visualGradient: 'linear-gradient(165deg, #3d9e8a 0%, #2a7d6c 40%, #1a6b5c 100%)',
    loginRoute: '/auth/hospital/login',
    signupRoute: '/auth/hospital/signup',
    forgotPasswordRoute: '/auth/hospital/forgot-password',
    successRedirect: '/erp/hospital/dashboard',
    loginTitle: 'Hospital Sign In',
    loginSubtitle: 'Access patients, appointments, wards, pharmacy, and billing.',
    signupTitle: 'Hospital Registration',
    signupSubtitle: 'Request access for clinical, nursing, or admin staff.',
    submitButtonLabel: 'Register for Hospital',
    submitButtonLoadingLabel: 'Registering...',
    loginFields: [
      {
        key: 'employeeId',
        label: 'Employee ID',
        placeholder: 'e.g. HOS-EMP-1024',
        type: 'text',
        required: true,
        loginOnly: true,
      },
      {
        key: 'department',
        label: 'Department',
        placeholder: 'e.g. Cardiology',
        type: 'text',
        required: true,
        loginOnly: true,
        halfWidth: true,
      },
      { ...loginEmailField, placeholder: 'e.g. doctor@hospital.com' },
      loginPasswordField,
    ],
    signupFields: [
      ...baseSignupFields,
      {
        key: 'employeeId',
        label: 'Employee ID',
        placeholder: 'e.g. HOS-EMP-1024 (if assigned)',
        type: 'text',
        signupOnly: true,
        halfWidth: true,
      },
      {
        key: 'designation',
        label: 'Designation',
        placeholder: '-- Select designation --',
        type: 'select',
        required: true,
        signupOnly: true,
        halfWidth: true,
        options: [
          { label: 'Doctor', value: 'doctor' },
          { label: 'Nurse', value: 'nurse' },
          { label: 'Reception', value: 'reception' },
          { label: 'Pharmacy', value: 'pharmacy' },
          { label: 'Admin', value: 'admin' },
        ],
      },
      {
        key: 'department',
        label: 'Department',
        placeholder: 'e.g. Emergency / OPD',
        type: 'text',
        required: true,
        signupOnly: true,
        halfWidth: true,
      },
      {
        key: 'licenseNo',
        label: 'Medical License No.',
        placeholder: 'e.g. MCI-12345 (doctors/nurses)',
        type: 'text',
        signupOnly: true,
        halfWidth: true,
      },
    ],
  },
  {
    id: 'education',
    name: 'School / College / University',
    tagline: 'Education ERP Portal',
    description: 'Portal for students, faculty, parents, and institution administrators.',
    tenantSlug: 'education',
    accent: '#2e5a8f',
    accentDark: '#1a3d66',
    visualGradient: 'linear-gradient(165deg, #5a8fc8 0%, #3d6ea8 40%, #2e5a8f 100%)',
    loginRoute: '/auth/education/login',
    signupRoute: '/auth/education/signup',
    forgotPasswordRoute: '/auth/education/forgot-password',
    successRedirect: '/erp/education/dashboard',
    loginTitle: 'Institution Sign In',
    loginSubtitle: 'Access classes, courses, fees, examinations, and academic records.',
    signupTitle: 'Institution Registration',
    signupSubtitle: 'Register as a student, faculty member, or parent.',
    submitButtonLabel: 'Register for Institution',
    submitButtonLoadingLabel: 'Registering...',
    loginFields: [
      {
        key: 'institutionCode',
        label: 'Institution Code',
        placeholder: 'e.g. SCH-DPS-2024',
        type: 'text',
        required: true,
        loginOnly: true,
        halfWidth: true,
      },
      {
        key: 'rollNo',
        label: 'Roll / Employee No.',
        placeholder: 'e.g. ROLL-2024-0156',
        type: 'text',
        required: true,
        loginOnly: true,
        halfWidth: true,
      },
      { ...loginEmailField, placeholder: 'e.g. student@school.edu' },
      loginPasswordField,
    ],
    signupFields: [
      ...baseSignupFields,
      {
        key: 'userRole',
        label: 'Role',
        placeholder: '-- Select your role --',
        type: 'select',
        required: true,
        signupOnly: true,
        halfWidth: true,
        options: [
          { label: 'Student', value: 'student' },
          { label: 'Faculty', value: 'faculty' },
          { label: 'Parent', value: 'parent' },
          { label: 'Admin Staff', value: 'admin' },
        ],
      },
      {
        key: 'institutionName',
        label: 'Institution Name',
        placeholder: 'e.g. Delhi Public School',
        type: 'text',
        required: true,
        signupOnly: true,
        halfWidth: true,
      },
      {
        key: 'rollNo',
        label: 'Roll / Employee No.',
        placeholder: 'e.g. ROLL-2024-0156',
        type: 'text',
        required: true,
        signupOnly: true,
        halfWidth: true,
      },
      {
        key: 'classOrDept',
        label: 'Class / Department',
        placeholder: 'e.g. Class 10-A / Physics',
        type: 'text',
        required: true,
        signupOnly: true,
        halfWidth: true,
      },
    ],
  },
  {
    id: 'attendance',
    name: 'Attendance System',
    tagline: 'Workforce Attendance Portal',
    description: 'Mark attendance, manage shifts, leave, and biometric devices.',
    tenantSlug: 'attendance',
    accent: '#5b3d8f',
    accentDark: '#3d2866',
    visualGradient: 'linear-gradient(165deg, #8a6bb8 0%, #6b4fa0 40%, #5b3d8f 100%)',
    loginRoute: '/auth/attendance/login',
    signupRoute: '/auth/attendance/signup',
    forgotPasswordRoute: '/auth/attendance/forgot-password',
    successRedirect: '/erp/attendance/dashboard',
    loginTitle: 'Attendance Sign In',
    loginSubtitle: 'Access shift schedules, attendance logs, and leave management.',
    signupTitle: 'Attendance Registration',
    signupSubtitle: 'Register employees or students for attendance tracking.',
    submitButtonLabel: 'Register for Attendance',
    submitButtonLoadingLabel: 'Registering...',
    loginFields: [
      {
        key: 'employeeId',
        label: 'Employee / Student ID',
        placeholder: 'e.g. ATT-EMP-0892',
        type: 'text',
        required: true,
        loginOnly: true,
      },
      {
        key: 'organizationCode',
        label: 'Organization Code',
        placeholder: 'e.g. ORG-HQ-01',
        type: 'text',
        required: true,
        loginOnly: true,
        halfWidth: true,
      },
      { ...loginEmailField, placeholder: 'e.g. employee@company.com' },
      loginPasswordField,
    ],
    signupFields: [
      ...baseSignupFields,
      {
        key: 'employeeId',
        label: 'Employee / Student ID',
        placeholder: 'e.g. ATT-EMP-0892',
        type: 'text',
        required: true,
        signupOnly: true,
        halfWidth: true,
      },
      {
        key: 'organizationCode',
        label: 'Organization Code',
        placeholder: 'e.g. ORG-HQ-01',
        type: 'text',
        required: true,
        signupOnly: true,
        halfWidth: true,
      },
      {
        key: 'shift',
        label: 'Shift',
        placeholder: '-- Select shift --',
        type: 'select',
        required: true,
        signupOnly: true,
        halfWidth: true,
        options: [
          { label: 'Morning', value: 'morning' },
          { label: 'Afternoon', value: 'afternoon' },
          { label: 'Night', value: 'night' },
          { label: 'Flexible', value: 'flexible' },
        ],
      },
      {
        key: 'department',
        label: 'Department',
        placeholder: 'e.g. Human Resources',
        type: 'text',
        signupOnly: true,
        halfWidth: true,
      },
    ],
  },
  {
    id: 'ai',
    name: 'LLM & Voice AI',
    tagline: 'AI Workspace Portal',
    description: 'Access AI chat, voice agents, documents, and prompt library.',
    tenantSlug: 'ai',
    accent: '#1e3a5f',
    accentDark: '#0f1f33',
    visualGradient: 'linear-gradient(165deg, #4a7ab0 0%, #2e5a8f 40%, #1e3a5f 100%)',
    loginRoute: '/auth/ai/login',
    signupRoute: '/auth/ai/signup',
    forgotPasswordRoute: '/auth/ai/forgot-password',
    successRedirect: '/user/dashboard',
    loginTitle: 'AI Workspace Sign In',
    loginSubtitle: 'Start conversations, manage documents, and use voice AI tools.',
    signupTitle: 'AI Workspace Registration',
    signupSubtitle: 'Request access to the LLM and voice AI platform.',
    submitButtonLabel: 'Create AI Workspace',
    submitButtonLoadingLabel: 'Creating workspace...',
    loginFields: [
      { ...loginEmailField, placeholder: 'e.g. user@company.com' },
      loginPasswordField,
    ],
    signupFields: [
      ...baseSignupFields,
      {
        key: 'organization',
        label: 'Organization',
        placeholder: 'e.g. Acme Technologies Pvt. Ltd.',
        type: 'text',
        required: true,
        signupOnly: true,
      },
      {
        key: 'useCase',
        label: 'Primary Use Case',
        placeholder: '-- Select primary use case --',
        type: 'select',
        required: true,
        signupOnly: true,
        halfWidth: true,
        options: [
          { label: 'Chat Assistant', value: 'chat' },
          { label: 'Document RAG', value: 'rag' },
          { label: 'Voice / PBX Agent', value: 'voice' },
          { label: 'Internal Automation', value: 'automation' },
        ],
      },
      {
        key: 'jobTitle',
        label: 'Job Title',
        placeholder: 'e.g. Product Manager',
        type: 'text',
        signupOnly: true,
        halfWidth: true,
      },
    ],
  },
];

export function getAuthPortal(id: string): AuthPortalConfig | undefined {
  return AUTH_PORTALS.find((portal) => portal.id === id);
}

export interface BankingSignupStep {
  id: number;
  key: BankingOnboardingStep;
  label: string;
  shortLabel: string;
}

export type BankingOnboardingStep =
  | 'REGISTERED'
  | 'EMAIL_VERIFIED'
  | 'MOBILE_VERIFIED'
  | 'KYC_UPLOADED'
  | 'BRANCH_APPROVAL'
  | 'ACCOUNT_GENERATED'
  | 'INTERNET_BANKING_ACTIVE';

export const BANKING_SIGNUP_STEPS: BankingSignupStep[] = [
  { id: 1, key: 'REGISTERED', label: 'Register', shortLabel: 'Register' },
  { id: 2, key: 'EMAIL_VERIFIED', label: 'Verify Email', shortLabel: 'Email' },
  { id: 3, key: 'MOBILE_VERIFIED', label: 'Verify Mobile OTP', shortLabel: 'Mobile' },
  { id: 4, key: 'KYC_UPLOADED', label: 'Upload KYC Documents', shortLabel: 'KYC' },
  { id: 5, key: 'BRANCH_APPROVAL', label: 'Branch Approval', shortLabel: 'Branch' },
  { id: 6, key: 'ACCOUNT_GENERATED', label: 'Account Number Generated', shortLabel: 'Account' },
  { id: 7, key: 'INTERNET_BANKING_ACTIVE', label: 'Internet Banking Activated', shortLabel: 'IB Active' },
];

export function getBankingStepNumber(step: BankingOnboardingStep | null | undefined): number {
  const match = BANKING_SIGNUP_STEPS.find((item) => item.key === step);
  return match?.id ?? 1;
}

/** Set to false once banking onboarding APIs are wired up. */
export const BANKING_UI_ONLY = true;
