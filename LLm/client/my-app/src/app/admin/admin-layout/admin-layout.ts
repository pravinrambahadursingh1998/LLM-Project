import { Component, HostListener } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

export interface AdminMenuItem {
  label: string;
  route: string;
  icon: string;
}

export interface AdminMenuSection {
  label: string;
  items: AdminMenuItem[];
}

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './admin-layout.html',
  styleUrls: ['./admin-layout.css', '../admin-theme.css'],
})
export class AdminLayout {
  readonly moduleBadge = 'LLM & Voice AI Platform';
  readonly moduleName = 'AI Admin Console';

  sidebarCollapsed = false;
  mobileSidebarOpen = false;

  menuSections: AdminMenuSection[] = [
    {
      label: 'AI Core',
      items: [
        { label: 'Dashboard', route: '/admin/dashboard', icon: 'dashboard' },
        { label: 'AI Models', route: '/admin/models', icon: 'models' },
        { label: 'Conversations', route: '/admin/conversations', icon: 'conversations' },
        { label: 'Prompt Library', route: '/admin/prompts', icon: 'prompts' },
        { label: 'Analytics', route: '/admin/analytics', icon: 'analytics' },
      ],
    },
    {
      label: 'Voice & PBX',
      items: [
        { label: 'Voice Agents', route: '/admin/voice-agents', icon: 'voice' },
        { label: 'Call Flows', route: '/admin/call-flows', icon: 'callflow' },
        { label: 'SIP Trunks', route: '/admin/sip-trunks', icon: 'sip' },
        { label: 'Call Analytics', route: '/admin/call-analytics', icon: 'phone-analytics' },
      ],
    },
    {
      label: 'Platform',
      items: [
        { label: 'Users', route: '/admin/users', icon: 'users' },
        { label: 'Employees', route: '/admin/employees', icon: 'employees' },
        { label: 'Settings', route: '/admin/settings', icon: 'settings' },
      ],
    },
  ];

  @HostListener('window:resize')
  onResize(): void {
    if (window.innerWidth > 992) {
      this.mobileSidebarOpen = false;
    }
  }

  toggleSidebar(): void {
    if (window.innerWidth <= 992) {
      this.mobileSidebarOpen = !this.mobileSidebarOpen;
      return;
    }
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }

  closeMobileSidebar(): void {
    this.mobileSidebarOpen = false;
  }
}
