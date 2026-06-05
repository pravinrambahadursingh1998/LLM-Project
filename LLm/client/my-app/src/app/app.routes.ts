import { Routes } from '@angular/router';

import { AdminDashboard } from './admin/admin-dashboard/admin-dashboard';

import { AdminLayout } from './admin/admin-layout/admin-layout';

import { AdminPlaceholder } from './admin/admin-placeholder/admin-placeholder';

import { EmployeeListing } from './employee-listing/employee-listing';

import { erpRoutes } from './erp/erp.routes';

import { ForgotPassword } from './forgot-password/forgot-password';

import { Login } from './login/login';

import { ResetPassword } from './reset-password/reset-password';

import { Signup } from './signup/signup';

import { UserDashboard } from './user/user-dashboard/user-dashboard';

import { UserLayout } from './user/user-layout/user-layout';

import { VerifyOtp } from './verify-otp/verify-otp';



export const routes: Routes = [

    { path: 'login', component: Login, title: 'Login' },

    { path: 'signup', component: Signup, title: 'Sign Up' },

    { path: 'forgot-password', component: ForgotPassword, title: 'Forgot Password' },

    { path: 'verify-otp', component: VerifyOtp, title: 'Verify OTP' },

    { path: 'reset-password', component: ResetPassword, title: 'Reset Password' },

    {

        path: 'erp',

        children: [

            { path: '', redirectTo: 'hub', pathMatch: 'full' },

            ...erpRoutes,

        ],

    },

    {

        path: 'admin',

        component: AdminLayout,

        children: [

            { path: '', redirectTo: 'dashboard', pathMatch: 'full' },

            { path: 'dashboard', component: AdminDashboard, title: 'AI Admin Dashboard' },

            { path: 'employees', component: EmployeeListing, title: 'Employees' },

            { path: 'models', component: AdminPlaceholder, title: 'AI Models', data: { title: 'AI Models', subtitle: 'Configure and manage LLM providers, API keys, and model settings.' } },

            { path: 'conversations', component: AdminPlaceholder, title: 'Conversations', data: { title: 'Conversations', subtitle: 'Monitor and review all user AI conversations across the platform.' } },

            { path: 'prompts', component: AdminPlaceholder, title: 'Prompt Library', data: { title: 'Prompt Library', subtitle: 'Manage system prompts and templates for your AI assistant.' } },

            { path: 'users', component: AdminPlaceholder, title: 'Users', data: { title: 'Users', subtitle: 'Manage user accounts, roles, and AI access permissions.' } },

            { path: 'analytics', component: AdminPlaceholder, title: 'Analytics', data: { title: 'AI Analytics', subtitle: 'View token usage, request volume, and performance metrics.' } },

            { path: 'voice-agents', component: AdminPlaceholder, title: 'Voice Agents', data: { title: 'Voice Agents', subtitle: 'Configure AI voice agents for inbound and outbound PBX calls.' } },

            { path: 'call-flows', component: AdminPlaceholder, title: 'Call Flows', data: { title: 'Call Flows', subtitle: 'Design IVR menus, routing rules, and AI handoff flows for your PBX.' } },

            { path: 'sip-trunks', component: AdminPlaceholder, title: 'SIP Trunks', data: { title: 'SIP Trunks', subtitle: 'Manage SIP providers, DIDs, and trunk credentials for telephony.' } },

            { path: 'call-analytics', component: AdminPlaceholder, title: 'Call Analytics', data: { title: 'Call Analytics', subtitle: 'Track call volume, duration, AI resolution rate, and agent performance.' } },

            { path: 'settings', component: AdminPlaceholder, title: 'Settings', data: { title: 'Settings', subtitle: 'Configure AI platform settings, rate limits, and integrations.' } },

        ],

    },

    {

        path: 'user',

        component: UserLayout,

        children: [

            { path: '', redirectTo: 'dashboard', pathMatch: 'full' },

            { path: 'dashboard', component: UserDashboard, title: 'My AI Workspace' },

            { path: 'chat', component: AdminPlaceholder, title: 'New Chat', data: { title: 'New Chat', subtitle: 'Start a fresh AI conversation. Connect your LLM API here.' } },

            { path: 'conversations', component: AdminPlaceholder, title: 'Conversations', data: { title: 'My Conversations', subtitle: 'Browse and continue your past AI chats.' } },

            { path: 'prompts', component: AdminPlaceholder, title: 'Saved Prompts', data: { title: 'Saved Prompts', subtitle: 'Access your saved prompt templates for quick reuse.' } },

            { path: 'documents', component: AdminPlaceholder, title: 'Documents', data: { title: 'Documents', subtitle: 'Upload and manage documents for AI context and RAG.' } },

            { path: 'settings', component: AdminPlaceholder, title: 'Settings', data: { title: 'Settings', subtitle: 'Manage your profile, model preferences, and API settings.' } },

        ],

    },

    { path: 'employees', redirectTo: 'admin/employees', pathMatch: 'full' },

    { path: '', redirectTo: 'login', pathMatch: 'full' },

];


