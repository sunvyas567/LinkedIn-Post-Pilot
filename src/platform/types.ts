export type PlatformAccount = {
  user: {
    id: number;
    legacy_user_id: number;
    email: string;
    display_name?: string | null;
    auth_provider: string;
    is_active: boolean;
  };
  organization: {
    id: number;
    name: string;
    is_active: boolean;
    platform_role: string;
  } | null;
  legacy: {
    tenant_id: number;
    application_role: string;
    role_id?: number | null;
  };
};

export type ApplicationAccess = {
  application_code: string;
  application_name: string;
  slug: string;
  subscribed: boolean;
};

export type Plan = {
  id: number;
  code: string;
  name: string;
  billing_period: string;
  price: number;
  currency: string;
  max_seats?: number | null;
};

export type PlatformSubscription = {
  id: number;
  application: string;
  plan_id: number;
  plan_code: string;
  plan_name: string;
  status: string;
  amount: number;
  currency: string;
  billing_period: string;
  start_date?: string | null;
  end_date?: string | null;
};

export type Subscription = PlatformSubscription;

export type CheckoutResponse = {
  application: string;
  subscription_id: number;
  payment_id: number;
  plan_id: number;
  plan_code: string;
  amount: number;
  currency: string;
  billing_period: string;
  provider: string;
  order_id: string;
  public_key: string;
};


export type SaaSAccess = {
  authenticated: boolean;
  application: { code: string; name: string; slug: string };
  user: PlatformAccount['user'];
  organization: PlatformAccount['organization'];
  legacy?: PlatformAccount['legacy'];
  subscription: {
    id: number;
    plan_id: number;
    status: string;
    amount: number;
    currency: string;
    start_date?: string | null;
    end_date?: string | null;
  } | null;
  has_active_subscription: boolean;
  entitlements: Record<string, string | number | boolean>;
};

export type Access = { authenticated:boolean; application:{code:string;name?:string;slug?:string}; user?:{id:number;email:string;display_name?:string}; organization?:{id:number;name:string;platform_role:string}; subscription:Subscription|null; has_active_subscription:boolean; entitlements:Record<string, string|number|boolean>
account_type?: 'REAL' | 'DEMO';
is_demo?: boolean;
read_only?: boolean; };
export type Checkout = { application:string; subscription_id:number; payment_id:number; plan_id:number; plan_code:string; amount:number; currency:string; billing_period:string; provider:string; order_id:string; public_key:string };

export interface UserPlan {
  planId: string;
  planName: string;
  status: string;
  entitlements: string[];
  isDemo: boolean;
}

export interface UserProfile {
  id: string;
  account_id: string;
  organization_name: string;
  email: string;
  name: string;
  role: string;
  plan: UserPlan;
}

export interface TenantLicense {
  status: string;
  deployment_mode: 'saas' | 'vpc' | 'airgapped';
  plan_code: string;
  allowed_apps: string[];
  max_seats: number;
  active_seats: number;
  expires_at: string | null;
}


export interface AppAccess {
  user_id: string;
  account_id: string;
  email: string;
  full_name: string;
  organization_name: string;
  role: string;
  app_id: string;
  is_demo: boolean;
  has_access: boolean;
  tier: 'demo' | 'trial' | 'paid' | 'none';
  reason: string;
  subscription_plan: string;
  subscription_status: string;
  entitlements: Record<string, unknown>;
}
