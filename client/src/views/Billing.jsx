import { useState } from 'react';
import { CreditCard, CheckCircle, Crown, Zap } from 'lucide-react';
import { api } from '../services/api';

const plans = [
  {
    id: 'basic',
    name: 'Basic',
    price: '₹0',
    period: 'forever',
    features: ['Access to free courses', 'Community support', 'Basic profile'],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '₹999',
    period: 'per month',
    features: ['All premium courses', 'AI Assistant', 'Resume Builder', 'Priority support'],
    popular: true,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: '₹2,999',
    period: 'per month',
    features: ['Everything in Pro', 'Admin analytics', 'Team management', 'Dedicated support'],
  },
];

export default function Billing() {
  const [selectedPlan, setSelectedPlan] = useState('pro');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const choosePlan = async (planId) => {
    setSelectedPlan(planId);
    setLoading(true);
    setMessage('');
    try {
      await api.post('/payments/subscriptions', { plan: planId });
      setMessage(`${planId} plan activated successfully.`);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Unable to update subscription.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">/ Account</p>
        <h1 className="mt-1 text-3xl font-black text-white">Billing & Subscription</h1>
        <p className="mt-1 text-sm text-slate-400">Manage your subscription and payment details.</p>
      </div>

      {/* Status message */}
      {message && (
        <div className={`rounded-xl px-4 py-3 text-sm ${
          message.includes('successfully')
            ? 'border border-emerald-500/20 bg-emerald-500/10 text-emerald-300'
            : 'border border-red-500/20 bg-red-500/10 text-red-300'
        }`}>
          {message}
        </div>
      )}

      {/* Current plan */}
      <div className="rounded-xl border border-violet-500/30 bg-violet-500/8 p-6">
        <div className="flex items-center gap-2 mb-4">
          <Crown size={18} className="text-amber-400" />
          <h2 className="font-bold text-white">Current Plan</h2>
        </div>
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-lg font-bold text-white">Pro Plan</h3>
            <p className="text-sm text-slate-400">Renews on July 15, 2026</p>
          </div>
          <span className="inline-flex items-center rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-400">
            ● Active
          </span>
        </div>
      </div>

      {/* Plans */}
      <div>
        <h2 className="mb-5 text-xl font-bold text-white">Available Plans</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`relative cursor-pointer rounded-xl border p-6 transition-all ${
                selectedPlan === plan.id
                  ? 'border-violet-500/60 bg-violet-500/8 ring-1 ring-violet-500/30'
                  : 'border-white/8 bg-[#18181b] hover:border-white/15'
              }`}
              onClick={() => setSelectedPlan(plan.id)}
            >
              {plan.popular && (
                <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-full bg-violet-600 px-3 py-0.5 text-xs font-semibold text-white">
                  Most popular
                </span>
              )}
              <div className="flex items-center gap-2 mb-3">
                <Zap size={16} className="text-violet-400" />
                <h3 className="font-bold text-white">{plan.name}</h3>
              </div>
              <p className="text-3xl font-black text-white">{plan.price}</p>
              <p className="text-xs text-slate-500 mb-5">{plan.period}</p>
              <ul className="space-y-2 mb-6">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-slate-300">
                    <CheckCircle size={14} className="text-emerald-400 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <button
                onClick={(e) => { e.stopPropagation(); choosePlan(plan.id); }}
                disabled={loading}
                className={`w-full rounded-lg py-2.5 text-sm font-semibold transition disabled:opacity-50 ${
                  selectedPlan === plan.id
                    ? 'bg-violet-600 text-white hover:bg-violet-500'
                    : 'border border-white/10 text-slate-300 hover:bg-white/6'
                }`}
              >
                {loading && selectedPlan === plan.id ? 'Updating...' : 'Choose Plan'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Payment method */}
      <div className="rounded-xl border border-white/8 bg-[#18181b] p-6">
        <div className="flex items-center gap-2 mb-5">
          <CreditCard size={18} className="text-slate-400" />
          <h2 className="font-bold text-white">Payment Method</h2>
        </div>
        <div className="flex flex-col gap-4 rounded-lg border border-white/8 bg-white/3 p-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-semibold text-white">Visa ending in 4242</p>
            <p className="text-sm text-slate-500">Expires 12/28</p>
          </div>
          <button className="rounded-lg bg-violet-600 px-5 py-2 text-sm font-semibold text-white hover:bg-violet-500 transition">
            Update
          </button>
        </div>
      </div>
    </div>
  );
}