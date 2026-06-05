import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ERP_MODULES } from '../erp-module.config';

@Component({
  selector: 'app-erp-hub',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './erp-hub.html',
  styleUrls: ['./erp-hub.css'],
})
export class ErpHub {
  modules = ERP_MODULES;

  platformLinks = [
    {
      label: 'AI Admin Console',
      route: '/admin/dashboard',
      desc: 'LLM models, voice agents, PBX trunks & analytics',
      icon: 'admin',
      accent: '#0b2d5b',
    },
    {
      label: 'AI User Workspace',
      route: '/user/dashboard',
      desc: 'Chat, voice assistant & AI tools for end users',
      icon: 'user',
      accent: '#2e74b8',
    },
  ];
}
