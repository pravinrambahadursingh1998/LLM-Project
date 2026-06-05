import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Helper } from '../../../helper';

export interface FacultyRecord {
  id: string;
  employeeId: string;
  fullName: string;
  email: string;
  contactNumber: string;
  gender: string;
  department: string;
  designation: string;
  qualification: string;
  joinDate: string;
  status: string;
}

const STORAGE_KEY = 'erp_education_faculty';

@Component({
  selector: 'app-faculty-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './faculty-form.html',
  styleUrls: ['../../shared/module-form.css'],
})
export class FacultyForm implements OnInit {
  facultyForm: FormGroup;
  facultyList: FacultyRecord[] = [];
  showForm = false;
  isSubmitting = false;

  readonly designations = [
    'Professor',
    'Associate Professor',
    'Assistant Professor',
    'Lecturer',
    'Lab Instructor',
  ];

  readonly departments = [
    'Computer Science',
    'Mathematics',
    'Physics',
    'Chemistry',
    'English',
    'Commerce',
    'Management',
  ];

  constructor(
    private fb: FormBuilder,
    private helper: Helper
  ) {
    this.facultyForm = this.fb.group({
      employeeId: ['', [Validators.required, Validators.pattern(/^[A-Za-z0-9-]+$/)]],
      fullName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      contactNumber: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
      gender: ['', Validators.required],
      department: ['', Validators.required],
      designation: ['', Validators.required],
      qualification: ['', Validators.required],
      joinDate: ['', Validators.required],
      status: ['Active', Validators.required],
    });
  }

  ngOnInit(): void {
    this.loadFaculty();
  }

  toggleForm(): void {
    this.showForm = !this.showForm;
    if (!this.showForm) {
      this.facultyForm.reset({ status: 'Active' });
    }
  }

  isInvalid(field: string): boolean {
    const control = this.facultyForm.get(field);
    return !!(control && control.invalid && control.touched);
  }

  getError(field: string): string {
    const control = this.facultyForm.get(field);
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
    if (control.hasError('pattern')) {
      if (field === 'contactNumber') {
        return 'Enter a valid 10-digit contact number.';
      }
      return 'Enter a valid employee ID (letters, numbers, hyphen).';
    }
    return 'Invalid value.';
  }

  onSubmit(): void {
    if (this.facultyForm.invalid) {
      this.facultyForm.markAllAsTouched();
      this.helper.showError('Please fix the errors in the form.');
      return;
    }

    this.isSubmitting = true;
    const value = this.facultyForm.value;

    const record: FacultyRecord = {
      id: crypto.randomUUID(),
      employeeId: value.employeeId.trim(),
      fullName: value.fullName.trim(),
      email: value.email.trim(),
      contactNumber: value.contactNumber,
      gender: value.gender,
      department: value.department,
      designation: value.designation,
      qualification: value.qualification.trim(),
      joinDate: value.joinDate,
      status: value.status,
    };

    this.facultyList = [record, ...this.facultyList];
    this.saveFaculty();
    this.facultyForm.reset({ status: 'Active' });
    this.showForm = false;
    this.isSubmitting = false;
    this.helper.showSuccess('Faculty member added successfully.');
  }

  private loadFaculty(): void {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      this.facultyList = stored ? JSON.parse(stored) : [];
    } catch {
      this.facultyList = [];
    }
  }

  private saveFaculty(): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.facultyList));
  }
}
