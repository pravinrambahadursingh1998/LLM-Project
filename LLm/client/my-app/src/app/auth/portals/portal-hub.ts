import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AUTH_PORTALS } from './auth-portal.config';

@Component({
  selector: 'app-portal-hub',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './portal-hub.html',
  styleUrls: ['./portal-hub.css'],
})
export class PortalHub {
  readonly portals = AUTH_PORTALS;
}
