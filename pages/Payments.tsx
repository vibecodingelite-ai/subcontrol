import React, { useEffect, useState } from 'react';
import { getPayments, getSubscriptions, getCustomers, getPlans } from '../services/supabaseService';
import { Payment, Subscription, Customer, Plan } from '../types';

export default function Payments() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [subs, setSubs] = useState<Subscription[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const [pRes, sRes, cRes, plRes] = await Promise.all([
        getPayments(),
        getSubscriptions(),
        getCustomers(),
        getPlans()
      ]);
      // Sort payments new to old
      setPayments(pRes.sort((a, b) => new Date(b.paid_at).getTime() - new Date(a.paid_at).getTime()));
      setSubs(sRes);
      setCustomers(cRes);
      setPlans(plRes);
      setLoading(false);
    };
    fetchData();
  }, []);

  const getDetails = (subId: string) => {
    const sub = subs.find(s => s.id === subId);
    if (!sub) return { customer: 'Unknown', plan: 'Unknown' };
    const customer = customers.find(c => c.id === sub.customer_id)?.name || 'Unknown';
    const plan = plans.find(p => p.id === sub.plan_id)?.name || 'Unknown';
    return { customer, plan };
  };

  return (
    <div>
      <h2 className="text-3xl font-bold text-white mb-6">Histórico de Pagamentos</h2>

      <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-400">Carregando pagamentos...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-900 text-slate-400 uppercase font-medium">
                <tr>
                  <th className="px-6 py-4">Data</th>
                  <th className="px-6 py-4">Cliente</th>
                  <th className="px-6 py-4">Plano</th>
                  <th className="px-6 py-4 text-right">Valor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {payments.map(item => {
                  const details = getDetails(item.subscription_id);
                  return (
                    <tr key={item.id} className="hover:bg-slate-700/30 transition-colors">
                      <td className="px-6 py-4 text-slate-300">
                        {new Date(item.paid_at).toLocaleDateString()} <span className="text-slate-500 text-xs">{new Date(item.paid_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </td>
                      <td className="px-6 py-4 font-medium text-white">{details.customer}</td>
                      <td className="px-6 py-4 text-slate-300">{details.plan}</td>
                      <td className="px-6 py-4 text-right font-mono text-emerald-400">
                        R$ {item.amount.toFixed(2)}
                      </td>
                    </tr>
                  );
                })}
                {payments.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-slate-500">Nenhum pagamento registrado.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
