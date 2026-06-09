import { Type } from '@angular/core';
import { Route, Routes } from '@angular/router';
import { ForgotPassword } from '../../forgot-password/forgot-password';
import { PortalHub } from './portal-hub';
import { PortalLogin } from './portal-login';
import { PortalSignup } from './portal-signup';

const portalIds = ['banking', 'hospital', 'education', 'attendance', 'ai'] as const;

function portalRoutes(
  mode: 'login' | 'signup' | 'forgot-password',
  component: Type<unknown>,
  titlePrefix: string
): Route[] {
  return portalIds.map((portalId) => ({
    path: `${portalId}/${mode}`,
    component,
    title: `${titlePrefix} - ${portalId.charAt(0).toUpperCase()}${portalId.slice(1)}`,
    data: { portalId },
  }));
}

export const authPortalRoutes: Routes = [
  { path: '', component: PortalHub, title: 'Choose Portal' },
  ...portalRoutes('login', PortalLogin, 'Sign In'),
  ...portalRoutes('signup', PortalSignup, 'Sign Up'),
  ...portalRoutes('forgot-password', ForgotPassword, 'Forgot Password'),
];
