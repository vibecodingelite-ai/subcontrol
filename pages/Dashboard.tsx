import React, { useEffect, useState } from 'react';
import { getCustomers, getPlans, getSubscriptions } from '../services/supabaseService';
import { Customer, Plan, Subscription } from '../types';
import { Card, Badge } from '../components/UI';
import { Users, CreditCard, AlertCircle, DollarSign } from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalCustomers: 0,
    activeSubs: 0,
    expiredSubs: 0,
    mrr: 0,
  });
  const [expiring, setExpiring] = useState<(Subscription & { customerName: string; planName: string })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const [customers, plans, subs] = await Promise.all([
        getCustomers(),
        getPlans(),
        getSubscriptions(),
      ]);

      // Calculate Stats
      const activeSubsList = subs.filter(s => s.status === 'active');
      const expiredSubsList = subs.filter(s => s.status === 'expired');

      // Calculate MRR
      let mrr = 0;
      activeSubsList.forEach(sub => {
        const plan = plans.find(p => p.id === sub.plan_id);
        if (plan) mrr += plan.price;
      });

      setStats({
        totalCustomers: customers.length,
        activeSubs: activeSubsList.length,
        expiredSubs: expiredSubsList.length,
        mrr,
      });

      // Filter Expiring Soon (or already expired) for the list
      // "Vencendo hoje" or Vencidas
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const urgent = subs.filter(sub => {
        const renewal = new Date(sub.next_renewal);
        // Is expired OR expires in next 3 days
        const diffTime = renewal.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return sub.status !== 'canceled' && diffDays <= 3;
      }).map(sub => ({
        ...sub,
        customerName: customers.find(c => c.id === sub.customer_id)?.name || 'Unknown',
        planName: plans.find(p => p.id === sub.plan_id)?.name || 'Unknown'
      }));

      setExpiring(urgent);
      setLoading(false);
    };

    fetchData();
  }, []);

  if (loading) return <div className="p-10 text-center text-slate-500">Carregando dashboard...</div>;

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-white">Dashboard</h2>

      {/* KPI GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard icon={Users} label="Clientes Totais" value={stats.totalCustomers} color="blue" />
        <KpiCard icon={CreditCard} label="Assinaturas Ativas" value={stats.activeSubs} color="emerald" />
        <KpiCard icon={AlertCircle} label="Vencidas" value={stats.expiredSubs} color="red" />
        <KpiCard
          icon={DollarSign}
          label="MRR Estimado"
          value={`R$ ${stats.mrr.toFixed(2)}`}
          color="indigo"
        />
      </div>

      {/* LIST */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Atenção Necessária (Vencendo ou Vencidas)" className="h-full">
          {expiring.length === 0 ? (
            <div className="text-slate-500 italic">Nenhuma assinatura crítica no momento.</div>
          ) : (
            <div className="space-y-3">
              {expiring.map(sub => (
                <div key={sub.id} className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg border border-slate-700/50">
                  <div>
                    <div className="font-medium text-white">{sub.customerName}</div>
                    <div className="text-xs text-slate-400">{sub.planName} • {new Date(sub.next_renewal).toLocaleDateString()}</div>
                  </div>
                  <Badge color={sub.status === 'expired' ? 'red' : 'yellow'}>
                    {sub.status === 'expired' ? 'Vencida' : 'Vence logo'}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

const KpiCard = ({ icon: Icon, label, value, color }: any) => {
  const colors: any = {
    blue: "bg-blue-500/10 text-blue-400",
    emerald: "bg-emerald-500/10 text-emerald-400",
    red: "bg-red-500/10 text-red-400",
    indigo: "bg-indigo-500/10 text-indigo-400",
  };
  return (
    <div className="bg-slate-800 border border-slate-700 p-6 rounded-xl flex items-center gap-4">
      <div className={`p-3 rounded-lg ${colors[color]}`}>
        <Icon size={24} />
      </div>
      <div>
        <p className="text-slate-400 text-sm font-medium">{label}</p>
        <p className="text-2xl font-bold text-white">{value}</p>
      </div>
    </div>
  );
};
