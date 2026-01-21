import React, { useEffect, useState } from 'react';
import { getSubscriptions, createSubscription, updateSubscription, deleteSubscription, getCustomers, getPlans, createPayment } from '../services/supabaseService';
import { Subscription, Customer, Plan } from '../types';
import { Button, Input, Modal, Badge } from '../components/UI';
import { Edit2, Trash2, Plus, DollarSign, AlertCircle } from 'lucide-react';

export default function Subscriptions() {
  const [subs, setSubs] = useState<Subscription[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);

  // CRUD Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Subscription | null>(null);
  const [formData, setFormData] = useState<Partial<Subscription>>({});
  const [submitLoading, setSubmitLoading] = useState(false);

  // Payment Modal
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [paySub, setPaySub] = useState<Subscription | null>(null);
  const [payAmount, setPayAmount] = useState(0);

  const fetchAll = async () => {
    setLoading(true);
    const [s, c, p] = await Promise.all([getSubscriptions(), getCustomers(), getPlans()]);
    setSubs(s);
    setCustomers(c);
    setPlans(p);
    setLoading(false);
  };

  useEffect(() => { fetchAll(); }, []);

  // --- Helpers to resolve names ---
  const getCustomerName = (id: string) => customers.find(c => c.id === id)?.name || 'Unknown';
  const getPlanName = (id: string) => plans.find(p => p.id === id)?.name || 'Unknown';
  const getPlanPrice = (id: string) => plans.find(p => p.id === id)?.price || 0;

  // --- Actions ---
  const handleEdit = (item: Subscription) => {
    setEditingItem(item);
    setFormData(item);
    setIsModalOpen(true);
  };

  const handleCreate = () => {
    setEditingItem(null);
    setFormData({
      status: 'active',
      start_date: new Date().toISOString().split('T')[0],
      next_renewal: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Tem certeza? Isso excluirá o histórico de pagamentos também.')) return;
    await deleteSubscription(id);
    fetchAll();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitLoading(true);
    try {
      if (editingItem) {
        await updateSubscription(editingItem.id, formData);
      } else {
        await createSubscription(formData as Subscription);
      }
      setIsModalOpen(false);
      fetchAll();
    } catch (err) {
      alert('Erro ao salvar');
    }
    setSubmitLoading(false);
  };

  // --- Payment Logic ---
  const openPayment = (sub: Subscription) => {
    setPaySub(sub);
    const price = getPlanPrice(sub.plan_id);
    setPayAmount(price);
    setIsPayModalOpen(true);
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paySub) return;
    setSubmitLoading(true);
    try {
      await createPayment({
        subscription_id: paySub.id,
        amount: payAmount,
        paid_at: new Date().toISOString()
      });
      setIsPayModalOpen(false);
      fetchAll(); // Refresh to show new dates
    } catch (error) {
      alert('Erro ao processar pagamento');
    }
    setSubmitLoading(false);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-white">Assinaturas</h2>
        <Button onClick={handleCreate}><Plus size={18} /> Nova Assinatura</Button>
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-400">Carregando...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-900 text-slate-400 uppercase font-medium">
                <tr>
                  <th className="px-6 py-4">Cliente</th>
                  <th className="px-6 py-4">Plano</th>
                  <th className="px-6 py-4">Próx. Renovação</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {subs.map(item => {
                  const isLate = item.status === 'expired';
                  return (
                    <tr key={item.id} className="hover:bg-slate-700/30 transition-colors">
                      <td className="px-6 py-4 font-medium text-white">{getCustomerName(item.customer_id)}</td>
                      <td className="px-6 py-4 text-slate-300">{getPlanName(item.plan_id)}</td>
                      <td className="px-6 py-4 text-slate-300">
                        <div className="flex items-center gap-2">
                          {new Date(item.next_renewal).toLocaleDateString()}
                          {isLate && <AlertCircle size={14} className="text-red-500" />}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <Badge color={
                          item.status === 'active' ? 'green' :
                            item.status === 'expired' ? 'red' :
                              'gray'
                        }>
                          {item.status.toUpperCase()}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-right flex justify-end gap-2">
                        <button
                          onClick={() => openPayment(item)}
                          className="p-2 text-slate-400 hover:text-emerald-400 hover:bg-emerald-400/10 rounded-lg transition-colors"
                          title="Registrar Pagamento"
                        >
                          <DollarSign size={16} />
                        </button>
                        <button onClick={() => handleEdit(item)} className="p-2 text-slate-400 hover:text-indigo-400 hover:bg-indigo-400/10 rounded-lg transition-colors">
                          <Edit2 size={16} />
                        </button>
                        <button onClick={() => handleDelete(item.id)} className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors">
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE/EDIT MODAL */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? "Editar Assinatura" : "Nova Assinatura"}
      >
        <form onSubmit={handleSubmit}>
          <Input
            label="Cliente"
            as="select"
            required
            value={formData.customer_id || ''}
            onChange={e => setFormData({ ...formData, customer_id: e.target.value })}
          >
            <option value="">Selecione...</option>
            {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Input>

          <Input
            label="Plano"
            as="select"
            required
            value={formData.plan_id || ''}
            onChange={e => setFormData({ ...formData, plan_id: e.target.value })}
          >
            <option value="">Selecione...</option>
            {plans.map(p => <option key={p.id} value={p.id}>{p.name} - R$ {p.price}</option>)}
          </Input>

          <Input
            label="Data de Início"
            type="date"
            required
            value={formData.start_date || ''}
            onChange={e => setFormData({ ...formData, start_date: e.target.value })}
          />

          <Input
            label="Próxima Renovação"
            type="date" // Using date input assumes T00:00:00 which is fine for this demo
            required
            value={formData.next_renewal ? new Date(formData.next_renewal).toISOString().split('T')[0] : ''}
            onChange={e => setFormData({ ...formData, next_renewal: new Date(e.target.value).toISOString() })}
          />

          <Input
            label="Status"
            as="select"
            value={formData.status || 'active'}
            onChange={e => setFormData({ ...formData, status: e.target.value as any })}
          >
            <option value="active">Ativa</option>
            <option value="canceled">Cancelada</option>
            <option value="expired">Vencida</option>
          </Input>

          <div className="flex justify-end gap-2 mt-6">
            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Cancelar</Button>
            <Button type="submit" isLoading={submitLoading}>Salvar</Button>
          </div>
        </form>
      </Modal>

      {/* PAYMENT MODAL */}
      <Modal
        isOpen={isPayModalOpen}
        onClose={() => setIsPayModalOpen(false)}
        title="Registrar Pagamento Manual"
      >
        <form onSubmit={handlePayment}>
          <p className="text-slate-300 text-sm mb-4">
            Isso irá registrar um pagamento e estender a assinatura <strong>{paySub && getPlanName(paySub.plan_id)}</strong> de <strong>{paySub && getCustomerName(paySub.customer_id)}</strong> por 30 dias.
          </p>
          <Input
            label="Valor Pago (R$)"
            type="number"
            step="0.01"
            value={payAmount}
            onChange={e => setPayAmount(parseFloat(e.target.value))}
          />
          <div className="flex justify-end gap-2 mt-6">
            <Button type="button" variant="secondary" onClick={() => setIsPayModalOpen(false)}>Cancelar</Button>
            <Button type="submit" variant="primary" isLoading={submitLoading}>Confirmar Pagamento</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
