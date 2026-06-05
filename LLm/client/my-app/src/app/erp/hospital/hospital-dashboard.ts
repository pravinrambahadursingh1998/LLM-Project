import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-hospital-dashboard',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './hospital-dashboard.html',
  styleUrls: ['../shared/module-dashboard.css'],
})
export class HospitalDashboard {
  stats = [
    { label: 'Total Patients', value: '8,420', color: '#1a6b5c' },
    { label: 'Today Appointments', value: '186', color: '#2d8f7a' },
    { label: 'Occupied Beds', value: '142/180', color: '#3aa88f' },
    { label: 'Revenue Today', value: '₹4.8L', color: '#4ec4a8' },
  ];

  appointments = [
    { patient: 'Anita Desai', doctor: 'Dr. Mehta', time: '10:30 AM', dept: 'Cardiology' },
    { patient: 'Vikram Singh', doctor: 'Dr. Rao', time: '11:00 AM', dept: 'Orthopedics' },
    { patient: 'Sneha Reddy', doctor: 'Dr. Khan', time: '11:45 AM', dept: 'Pediatrics' },
  ];

  quickActions = [
    { label: 'Add Patient', link: '/erp/hospital/patients' },
    { label: 'Add Doctor', link: '/erp/hospital/doctors' },
    { label: 'Book Appointment', link: '/erp/hospital/appointments' },
    { label: 'Generate Bill', link: '/erp/hospital/billing' },
  ];
}
