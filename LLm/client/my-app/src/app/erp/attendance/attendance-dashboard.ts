import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-attendance-dashboard',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './attendance-dashboard.html',
  styleUrls: ['../shared/module-dashboard.css'],
})
export class AttendanceDashboard {
  stats = [
    { label: 'Present Today', value: '1,842', color: '#6b4fa0' },
    { label: 'Absent Today', value: '128', color: '#8b6bb8' },
    { label: 'On Leave', value: '64', color: '#a88fd0' },
    { label: 'Attendance Rate', value: '93.5%', color: '#5b3d8f' },
  ];

  departments = [
    { name: 'Engineering', present: 420, total: 450, rate: '93%' },
    { name: 'Administration', present: 85, total: 90, rate: '94%' },
    { name: 'Class 12 Science', present: 38, total: 42, rate: '90%' },
  ];

  quickActions = ['Mark Attendance', 'Apply Leave', 'View Report', 'Sync Devices'];
}
