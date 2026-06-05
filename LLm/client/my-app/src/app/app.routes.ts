import { Routes } from '@angular/router';
import { EmployeeListing } from './employee-listing/employee-listing';
import { Login } from './login/login';
import { Signup } from './signup/signup';

export const routes: Routes = [
    { path: 'login', component: Login, title: 'Login' },
    { path: 'signup', component: Signup, title: 'Sign Up' },
    { path: 'employees', component: EmployeeListing, title: 'Employees' },
    { path: '', redirectTo: 'login', pathMatch: 'full' }
];
