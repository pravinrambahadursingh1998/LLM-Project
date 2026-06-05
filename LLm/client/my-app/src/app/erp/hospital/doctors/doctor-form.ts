import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Helper } from '../../../helper';

export interface DoctorRecord {
  id: string;
  employeeId: string;
  fullName: string;
  email: string;
  contactNumber: string;
  gender: string;
  department: string;
  qualification: string;
  registrationNo: string;
  experienceYears: number;
  consultationFee: number;
  joinDate: string;
  status: string;
}

const STORAGE_KEY = 'erp_hospital_doctors';

@Component({
  selector: 'app-doctor-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './doctor-form.html',
  styleUrls: ['../../shared/module-form.css'],
})
export class DoctorForm implements OnInit {
  doctorForm: FormGroup;
  doctorList: DoctorRecord[] = [];
  showForm = false;
  isSubmitting = false;

  readonly departments = [
    'Cardiology',
    'Orthopedics',
    'Pediatrics',
    'Neurology',
    'General Medicine',
    'Gynecology',
    'Dermatology',
    'Emergency',
  ];

  readonly qualifications = [
    'MBBS',
    'MBBS, MD',
    'MBBS, MS',
    'MBBS, DM',
    'BDS, MDS',
    'BAMS',
    'BHMS',
  ];

  constructor(
    private fb: FormBuilder,
    private helper: Helper
  ) {
    this.doctorForm = this.fb.group({
      employeeId: ['', [Validators.required, Validators.pattern(/^[A-Za-z0-9-]+$/)]],
      fullName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      contactNumber: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
      gender: ['', Validators.required],
      department: ['', Validators.required],
      qualification: ['', Validators.required],
      registrationNo: ['', [Validators.required, Validators.minLength(4)]],
      experienceYears: ['', [Validators.required, Validators.min(0), Validators.max(60)]],
      consultationFee: ['', [Validators.required, Validators.min(0)]],
      joinDate: ['', Validators.required],
      status: ['Active', Validators.required],
    });
  }

  ngOnInit(): void {
    this.loadDoctors();
  }

  toggleForm(): void {
    this.showForm = !this.showForm;
    if (!this.showForm) {
      this.doctorForm.reset({ status: 'Active' });
    }
  }

  isInvalid(field: string): boolean {
    const control = this.doctorForm.get(field);
    return !!(control && control.invalid && control.touched);
  }

  getError(field: string): string {
    const control = this.doctorForm.get(field);
    if (!control || !control.touched || control.valid) {
      return '';
    }
    if (control.hasError('required')) {
      return 'This field is required.';
    }
    if (control.hasError('email')) {
      return 'Enter a valid email address.';
    }
    if (control.hasError('minlength')) {
      return `Must be at least ${control.getError('minlength').requiredLength} characters.`;
    }
    if (control.hasError('min')) {
      return 'Value cannot be negative.';
    }
    if (control.hasError('max')) {
      return 'Experience cannot exceed 60 years.';
    }
    if (control.hasError('pattern')) {
      if (field === 'contactNumber') {
        return 'Enter a valid 10-digit contact number.';
      }
      return 'Enter a valid employee ID (letters, numbers, hyphen).';
    }
    return 'Invalid value.';
  }

  onSubmit(): void {
    if (this.doctorForm.invalid) {
      this.doctorForm.markAllAsTouched();
      this.helper.showError('Please fix the errors in the form.');
      return;
    }

    this.isSubmitting = true;
    const value = this.doctorForm.value;

    const record: DoctorRecord = {
      id: crypto.randomUUID(),
      employeeId: value.employeeId.trim(),
      fullName: value.fullName.trim(),
      email: value.email.trim(),
      contactNumber: value.contactNumber,
      gender: value.gender,
      department: value.department,
      qualification: value.qualification,
      registrationNo: value.registrationNo.trim(),
      experienceYears: Number(value.experienceYears),
      consultationFee: Number(value.consultationFee),
      joinDate: value.joinDate,
      status: value.status,
    };

    this.doctorList = [record, ...this.doctorList];
    this.saveDoctors();
    this.doctorForm.reset({ status: 'Active' });
    this.showForm = false;
    this.isSubmitting = false;
    this.helper.showSuccess('Doctor added successfully.');
  }

  private loadDoctors(): void {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      this.doctorList = stored ? JSON.parse(stored) : [];
    } catch {
      this.doctorList = [];
    }
  }

  private saveDoctors(): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.doctorList));
  }
}
