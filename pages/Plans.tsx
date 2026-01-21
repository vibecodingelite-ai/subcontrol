import React, { useEffect, useState } from 'react';
import { getPlans, createPlan, updatePlan, deletePlan } from '../services/supabaseService';
import { Plan } from '../types';
import { Button, Input, Modal, Badge } from '../components/UI';
import { Edit2, Trash2, Plus } from 'lucide-react';

export default function Plans() {
  const [data, setData] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Plan | null>(null);
  const [formData, setFormData] = useState<Partial<Plan>>({});
  const [submitLoading, setSubmitLoading] = useState(false);

  const fetchAll = async () => {
    setLoading(true);
    const res = await getPlans();
    setData(res);
    setLoading(false);
  };

  useEffect(() => { fetchAll(); }, []);

  const handleEdit = (item: Plan) => {
    setEditingItem(item);
    setFormData(item);
    setIsModalOpen(true);
  };

  const handleCreate = () => {
    setEditingItem(null);
    setFormData({ active: true, price: 0 });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Tem certeza?')) return;
    await deletePlan(id);
    fetchAll();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitLoading(true);
    try {
      const payload = {
        ...formData,
        price: Number(formData.price)
      } as Plan;

      if (editingItem) {
        await updatePlan(editingItem.id, payload);
      } else {
        await createPlan(payload);
      }
      setIsModalOpen(false);
      fetchAll();
    } catch (err) {
      alert('Erro ao salvar');
    }
    setSubmitLoading(false);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-white">Planos</h2>
        <Button onClick={handleCreate}><Plus size={18} /> Novo Plano</Button>
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-400">Carregando...</div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-900 text-slate-400 uppercase font-medium">
              <tr>
                <th className="px-6 py-4">Nome</th>
                <th className="px-6 py-4">Preço (Mensal)</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {data.map(item => (
                <tr key={item.id} className="hover:bg-slate-700/30 transition-colors">
                  <td className="px-6 py-4 font-medium text-white">{item.name}</td>
                  <td className="px-6 py-4 text-slate-300">R$ {item.price.toFixed(2)}</td>
                  <td className="px-6 py-4">
                    <Badge color={item.active ? 'green' : 'gray'}>
                      {item.active ? 'Ativo' : 'Arquivado'}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-right flex justify-end gap-2">
                    <button onClick={() => handleEdit(item)} className="p-2 text-slate-400 hover:text-indigo-400 hover:bg-indigo-400/10 rounded-lg transition-colors">
                      <Edit2 size={16} />
                    </button>
                    <button onClick={() => handleDelete(item.id)} className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors">
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? "Editar Plano" : "Novo Plano"}
      >
        <form onSubmit={handleSubmit}>
          <Input
            label="Nome do Plano"
            required
            value={formData.name || ''}
            onChange={e => setFormData({ ...formData, name: e.target.value })}
          />
          <Input
            label="Preço Mensal (R$)"
            type="number"
            step="0.01"
            required
            value={formData.price || ''}
            onChange={e => setFormData({ ...formData, price: parseFloat(e.target.value) })}
          />
          <div className="flex items-center gap-2 mb-4">
            <input
              type="checkbox"
              id="active"
              className="w-4 h-4 rounded border-slate-700 bg-slate-800 text-indigo-600 focus:ring-indigo-500"
              checked={formData.active}
              onChange={e => setFormData({ ...formData, active: e.target.checked })}
            />
            <label htmlFor="active" className="text-sm text-slate-300">Plano ativo para novas vendas</label>
          </div>
          <div className="flex justify-end gap-2 mt-6">
            <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Cancelar</Button>
            <Button type="submit" isLoading={submitLoading}>Salvar</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
