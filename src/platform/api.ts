import { saasClient } from './client';
import { APP_ID } from './config';
import type { AppAccess, TenantLicense } from './types';

interface Session { access_token?: string; token?: string }
interface RegistrationPolicy {
  allow_public_signup: boolean;
  bootstrap_mode: boolean;
  deployment_mode: TenantLicense['deployment_mode'];
}

export const signIn = (email: string, password: string) =>
  saasClient.post<Session>('/api/v1/auth/login', { email, password, app_id: APP_ID });

export const register = (payload: { email: string; password: string; organization_name?: string; invite_token?: string }) =>
  saasClient.post<Session>('/api/v1/auth/register', { ...payload, app_id: APP_ID });

export const getRegistrationPolicy = () => saasClient.get<RegistrationPolicy>('/api/v1/auth/registration-policy');
export const getSsoConfig = () => saasClient.get<{ sso_enabled: boolean; provider_name?: string }>('/api/v1/auth/sso/config');
export const getLicense = (id: string) => saasClient.get<TenantLicense>(`/api/v1/licenses/status/${encodeURIComponent(id)}`);
export const requestDemo = () => saasClient.post<Session>('/api/v1/auth/demo', { app_id: APP_ID });
export const getAccess = (token: string) => saasClient.get<AppAccess>('/api/v1/access/me', {
  headers: { Authorization: `Bearer ${token}` },
});
export const uploadLicense = (id: string, form: FormData) =>
  saasClient.post<{ message?: string; max_seats: number }>(`/api/v1/licenses/upload/${encodeURIComponent(id)}`, form);
export const syncLicense = (id: string) =>
  saasClient.post<{ message?: string; max_seats: number }>(`/api/v1/licenses/sync-now/${encodeURIComponent(id)}`);
export const getUsers = () => saasClient.get('/api/v1/users');
export const createUser = (payload: { email: string; password?: string; full_name?: string; role: string }) =>
  saasClient.post('/api/v1/users', payload);
export const setUserStatus = (id: string, is_active: boolean) =>
  saasClient.patch(`/api/v1/users/${encodeURIComponent(id)}/status`, { is_active });

export const deleteUser = (id: string) => saasClient.delete(`/api/v1/users/${encodeURIComponent(id)}`);

export interface BillingPlan {
  id: string;
  name: string;
  price: number;
  currency: string;
}

export const getPlans = () => saasClient.get<BillingPlan[]>('/api/v1/billing/plans');

export const createCheckout = (plan: BillingPlan) =>
  saasClient.post<{ order_id: string; key_id: string; amount: number; currency: string }>(
    '/api/v1/billing/checkout/order', { app_id: APP_ID, plan_id: plan.id },
  );

export interface PaymentResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}
export const verifyPayment = (payment: PaymentResponse) =>
  saasClient.post<Session & { status: 'success' | 'pending' }>('/api/v1/billing/checkout/verify', { ...payment, app_id: APP_ID });

export function requireToken(session: Session): string {
  const token = session.access_token || session.token;
  if (!token) throw new Error('The server did not return a session token.');
  return token;
}
