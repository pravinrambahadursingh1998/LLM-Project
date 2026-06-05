import { Routes } from '@angular/router';
import { AdminPlaceholder } from '../admin/admin-placeholder/admin-placeholder';
import { AttendanceDashboard } from './attendance/attendance-dashboard';
import { BankingDashboard } from './banking/banking-dashboard';
import { EducationDashboard } from './education/education-dashboard';
import { ErpHub } from './erp-hub/erp-hub';
import { ErpModuleLayout } from './erp-module-layout/erp-module-layout';
import { ERP_MODULES, ErpModuleConfig } from './erp-module.config';
import { HospitalDashboard } from './hospital/hospital-dashboard';

const DASHBOARD_MAP: Record<string, unknown> = {
  banking: BankingDashboard,
  hospital: HospitalDashboard,
  education: EducationDashboard,
  attendance: AttendanceDashboard,
};

function buildModuleRoutes(config: ErpModuleConfig): Routes {
  const dashboard = DASHBOARD_MAP[config.id];

  const children: Routes = [
    { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    { path: 'dashboard', component: dashboard as never, title: `${config.name} Dashboard` },
  ];

  config.menuItems
    .filter((item) => item.path !== 'dashboard')
    .forEach((item) => {
      children.push({
        path: item.path,
        component: AdminPlaceholder,
        title: `${config.name} - ${item.label}`,
        data: {
          title: item.label,
          subtitle: `${item.label} section for ${config.name}. Connect your backend logic here.`,
        },
      });
    });

  return children;
}

export const erpRoutes: Routes = [
  { path: 'hub', component: ErpHub, title: 'ERP Module Hub' },
  ...ERP_MODULES.map((mod) => ({
    path: mod.id,
    component: ErpModuleLayout,
    data: { moduleId: mod.id },
    children: buildModuleRoutes(mod),
  })),
];
