import { Component, HostListener } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

export interface UserMenuItem {
  label: string;
  route: string;
  icon: string;
}

export interface UserSwitchLink {
  label: string;
  route: string;
  icon: string;
}

@Component({
  selector: 'app-user-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './user-layout.html',
  styleUrls: ['./user-layout.css', '../../admin/admin-theme.css'],
})
export class UserLayout {
  readonly moduleBadge = 'LLM & Voice AI Platform';
  readonly moduleName = 'AI User Workspace';

  sidebarCollapsed = false;
  mobileSidebarOpen = false;

  menuItems: UserMenuItem[] = [
    { label: 'Dashboard', route: '/user/dashboard', icon: 'dashboard' },
    { label: 'New Chat', route: '/user/chat', icon: 'chat' },
    { label: 'Conversations', route: '/user/conversations', icon: 'conversations' },
    { label: 'Saved Prompts', route: '/user/prompts', icon: 'prompts' },
    { label: 'Documents', route: '/user/documents', icon: 'documents' },
    { label: 'Settings', route: '/user/settings', icon: 'settings' },
  ];

  switchLinks: UserSwitchLink[] = [
    { label: 'ERP Hub', route: '/erp/hub', icon: 'hub' },
    { label: 'Admin Console', route: '/admin/dashboard', icon: 'admin' },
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
