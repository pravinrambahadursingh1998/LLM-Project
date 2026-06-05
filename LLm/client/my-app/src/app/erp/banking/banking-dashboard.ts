import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-banking-dashboard',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './banking-dashboard.html',
  styleUrls: ['../shared/module-dashboard.css'],
})
export class BankingDashboard {
  stats = [
    { label: 'Total Accounts', value: '12,480', color: '#0b2d5b' },
    { label: 'Today Transactions', value: '3,842', color: '#2e74b8' },
    { label: 'Active Loans', value: '1,205', color: '#4a90d9' },
    { label: 'Total Deposits', value: '₹48.2Cr', color: '#63b4f0' },
  ];

  recentTx = [
    { id: 'TXN-8841', customer: 'Rahul Sharma', type: 'Transfer', amount: '₹25,000', status: 'Completed' },
    { id: 'TXN-8840', customer: 'Priya Patel', type: 'Deposit', amount: '₹1,20,000', status: 'Completed' },
    { id: 'TXN-8839', customer: 'Amit Kumar', type: 'Withdrawal', amount: '₹8,500', status: 'Pending' },
  ];

  quickActions = ['Open Account', 'New Transaction', 'Loan Application', 'Customer KYC'];
}
