import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { createCheckout, getPlans, getRegistrationPolicy, requireToken, verifyPayment } from '../platform/api';
import type { BillingPlan, PaymentResponse } from '../platform/api';
import { APP_NAME, AUTH_LOGO_URL } from '../platform/config';

interface RazorpayCheckout {
  open(): void;
  on(event: 'payment.failed', handler: () => void): void;
}

type Razorpay = new (options: {
  key: string;
  order_id: string;
  amount: number;
  currency: string;
  name: string;
  prefill: { email?: string; name?: string };
  handler: (payment: PaymentResponse) => Promise<void>;
  modal: { ondismiss: () => void };
}) => RazorpayCheckout;

let checkoutScript: Promise<Razorpay> | undefined;
function loadRazorpay() {
  if (!checkoutScript) {
    checkoutScript = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => {
        const checkout = (window as Window & { Razorpay?: Razorpay }).Razorpay;
        if (checkout) resolve(checkout);
        else reject(new Error('Checkout could not be initialized.'));
      };
      script.onerror = () => reject(new Error('Checkout could not be loaded.'));
      document.head.append(script);
    }).catch((error) => {
      checkoutScript = undefined;
      throw error;
    }) as Promise<Razorpay>;
  }
  return checkoutScript;
}

export default function Onboarding() {
  const { user, isDemo, isAdmin, isTrial, licenseStatus, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<string>();
  const [plans, setPlans] = useState<BillingPlan[]>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [paymentPending, setPaymentPending] = useState(false);
  const deployment = licenseStatus?.deployment_mode || mode;
  const visiblePlans = plans?.filter((plan) => plan.price > 0 || isTrial);

  useEffect(() => {
    if (!licenseStatus) void getRegistrationPolicy().then((policy) => setMode(policy.deployment_mode)).catch(() => setError('Unable to check deployment mode.'));
  }, [licenseStatus]);
  useEffect(() => {
    if (deployment !== 'saas' || isDemo || !isAdmin) return;
    void getPlans().then(setPlans).catch(() => setError('Unable to load subscription plans.'));
  }, [deployment, isDemo, isAdmin]);

  if (isDemo) return <Navigate to="/" replace />;
  if (deployment && deployment !== 'saas') return <Navigate to={isAdmin ? '/admin' : '/'} replace />;

  if (!isAdmin) return <p role="alert">Ask your organization administrator to manage billing.</p>;

  async function pay(plan: BillingPlan) {
    if (plan.price === 0) {
      navigate('/');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const Checkout = await loadRazorpay();
      const order = await createCheckout(plan);
      const checkout = new Checkout({
        ...order,
        key: order.key_id,
        name: APP_NAME,
        prefill: { email: user?.email, name: user?.name },
        handler: async (payment) => {
          try {
            for (let attempt = 0; attempt < 4; attempt += 1) {
              const result = await verifyPayment(payment);
              if (result.status === 'success') {
                await refreshProfile(requireToken(result));
                navigate('/', { replace: true });
                return;
              }
              if (attempt < 3) await new Promise((resolve) => window.setTimeout(resolve, 2000));
            }
            setPaymentPending(true);
          } catch {
            setError('Payment verification failed. Contact support with your payment ID.');
          } finally {
            setBusy(false);
          }
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      checkout.on('payment.failed', () => setError('Payment failed. Check your payment details or close checkout to try again.'));
      checkout.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start checkout.');
      setBusy(false);
    }
  }

  return (
    <section className="plans-page">
      <div className="plans-content">
        <header className="plans-heading">
          <Link to="/" onClick={() => { if (paymentPending) void refreshProfile(); }}>Back to workspace</Link>
          <img src={AUTH_LOGO_URL} width="48" height="48" alt="" />
          <p>{APP_NAME}</p>
          <h1>Choose a plan</h1>
        </header>
        {error && <p className="plans-error" role="alert">{error}</p>}
        {paymentPending && <p role="status">Razorpay is still confirming the payment. Return to the workspace to check your updated access before paying again.</p>}
        {busy && !error && <p role="status">Opening secure checkout…</p>}
        {!error && !plans && <p role="status">Loading plans…</p>}
        {visiblePlans?.length === 0 && <p>No plans are available for this workspace.</p>}
        <div className="plans-grid">
          {visiblePlans?.map((plan) => (
            <article className={`plan-option ${plan.price > 0 ? 'plan-option--paid' : ''}`} key={plan.id}>
              <div className="plan-option-art" aria-hidden="true">
                <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  {plan.price === 0
                    ? <path d="M24 7v34M7 24h34M12 12l24 24m0-24L12 36" />
                    : <path d="M7 38h34M10 31l9-10 7 6L39 12m-9 0h9v9" />}
                </svg>
              </div>
              <div className="plan-option-body">
                <h2>{plan.name}</h2>
                <p className="plan-option-price">{plan.price === 0 ? 'Free' : new Intl.NumberFormat('en-IN', {
                  style: 'currency',
                  currency: plan.currency || 'INR',
                  maximumFractionDigits: 2,
                }).format(plan.price)}</p>
                <button type="button" disabled={busy || paymentPending} onClick={() => void pay(plan)}>
                  {plan.price === 0 ? 'Continue with trial' : 'Continue to payment'}
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
