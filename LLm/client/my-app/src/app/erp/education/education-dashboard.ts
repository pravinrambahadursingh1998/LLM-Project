import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-education-dashboard',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './education-dashboard.html',
  styleUrls: ['../shared/module-dashboard.css'],
})
export class EducationDashboard {
  stats = [
    { label: 'Total Students', value: '4,280', color: '#2e74b8' },
    { label: 'Faculty Members', value: '186', color: '#1a4f8f' },
    { label: 'Active Classes', value: '92', color: '#4a90d9' },
    { label: 'Fee Collected', value: '₹1.2Cr', color: '#63b4f0' },
  ];

  activities = [
    { title: 'Class 10-A Attendance', detail: '94% present today', type: 'Attendance' },
    { title: 'Mid-Term Exams', detail: 'Starts 15 Jun 2026', type: 'Exam' },
    { title: 'New Admissions', detail: '48 applications pending', type: 'Admission' },
  ];

  quickActions = [
    { label: 'Add Student', link: '/erp/education/students' },
    { label: 'Add Faculty', link: '/erp/education/faculty' },
    { label: 'Fee Collection', link: '/erp/education/fees' },
    { label: 'Exam Schedule', link: '/erp/education/examinations' },
  ];
}
