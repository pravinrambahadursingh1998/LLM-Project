import { Component, HostListener, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ErpModuleConfig, getErpModule } from '../erp-module.config';

@Component({
  selector: 'app-erp-module-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './erp-module-layout.html',
  styleUrls: ['./erp-module-layout.css'],
})
export class ErpModuleLayout implements OnInit {
  private route = inject(ActivatedRoute);

  module!: ErpModuleConfig;
  sidebarCollapsed = false;
  mobileSidebarOpen = false;

  ngOnInit(): void {
    this.loadModule(this.route);

    this.route.data.subscribe(() => {
      this.loadModule(this.route);
    });
  }

  private loadModule(route: ActivatedRoute): void {
    const moduleId = this.resolveModuleId(route);
    const config = moduleId ? getErpModule(moduleId) : undefined;

    if (config) {
      this.module = config;
    }
  }

  private resolveModuleId(route: ActivatedRoute): string | undefined {
    let current: ActivatedRoute | null = route;

    while (current) {
      const fromData = current.snapshot.data['moduleId'] as string | undefined;
      if (fromData) {
        return fromData;
      }

      const path = current.snapshot.routeConfig?.path;
      if (path && getErpModule(path)) {
        return path;
      }

      current = current.parent;
    }

    return undefined;
  }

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
