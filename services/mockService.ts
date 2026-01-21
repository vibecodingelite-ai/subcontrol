import { Customer, Plan, Subscription, Payment } from '../types';

const DELAY = 400; // Simulated network delay in ms

// Helper to simulate async
const delay = <T>(data: T): Promise<T> => {
  return new Promise((resolve) => setTimeout(() => resolve(data), DELAY));
};

// Seed Data
const SEED_CUSTOMERS: Customer[] = [
  { id: 'c1', name: 'Acme Corp', email: 'contact@acme.com', status: 'active', notes: 'Enterprise client' },
  { id: 'c2', name: 'John Doe', email: 'john@example.com', status: 'active', notes: '' },
  { id: 'c3', name: 'Jane Smith', email: 'jane@test.com', status: 'inactive', notes: 'Churned last month' },
];

const SEED_PLANS: Plan[] = [
  { id: 'p1', name: 'Basic', price: 29.90, active: true },
  { id: 'p2', name: 'Pro', price: 99.90, active: true },
];

const SEED_SUBS: Subscription[] = [
  { id: 's1', customer_id: 'c1', plan_id: 'p2', start_date: '2023-01-01', next_renewal: new Date(Date.now() + 86400000 * 5).toISOString(), status: 'active' }, // Expires in 5 days
  { id: 's2', customer_id: 'c2', plan_id: 'p1', start_date: '2023-06-15', next_renewal: new Date(Date.now() - 86400000).toISOString(), status: 'expired' }, // Expired yesterday
  { id: 's3', customer_id: 'c3', plan_id: 'p1', start_date: '2023-02-01', next_renewal: '2023-03-01', status: 'canceled' },
];

const SEED_PAYMENTS: Payment[] = [
  { id: 'py1', subscription_id: 's1', amount: 99.90, paid_at: '2023-09-01T10:00:00Z' },
  { id: 'py2', subscription_id: 's2', amount: 29.90, paid_at: '2023-09-15T14:30:00Z' },
];

// Initialize Storage
const initStorage = () => {
  if (!localStorage.getItem('sc_customers')) {
    localStorage.setItem('sc_customers', JSON.stringify(SEED_CUSTOMERS));
    localStorage.setItem('sc_plans', JSON.stringify(SEED_PLANS));
    localStorage.setItem('sc_subs', JSON.stringify(SEED_SUBS));
    localStorage.setItem('sc_payments', JSON.stringify(SEED_PAYMENTS));
  }
};

initStorage();

// Generic LocalStorage Helpers
const getItems = <T>(key: string): T[] => JSON.parse(localStorage.getItem(key) || '[]');
const setItems = (key: string, items: any[]) => localStorage.setItem(key, JSON.stringify(items));
const generateId = () => Math.random().toString(36).substr(2, 9);

// --- Customers ---
export const getCustomers = async (): Promise<Customer[]> => delay(getItems('sc_customers'));

export const createCustomer = async (data: Omit<Customer, 'id'>): Promise<Customer> => {
  const items = getItems<Customer>('sc_customers');
  const newItem = { ...data, id: generateId() };
  setItems('sc_customers', [...items, newItem]);
  return delay(newItem);
};

export const updateCustomer = async (id: string, data: Partial<Customer>): Promise<Customer> => {
  const items = getItems<Customer>('sc_customers');
  const index = items.findIndex(i => i.id === id);
  if (index === -1) throw new Error('Customer not found');
  items[index] = { ...items[index], ...data };
  setItems('sc_customers', items);
  return delay(items[index]);
};

export const deleteCustomer = async (id: string): Promise<void> => {
  const items = getItems<Customer>('sc_customers');
  setItems('sc_customers', items.filter(i => i.id !== id));
  return delay(undefined);
};

// --- Plans ---
export const getPlans = async (): Promise<Plan[]> => delay(getItems('sc_plans'));

export const createPlan = async (data: Omit<Plan, 'id'>): Promise<Plan> => {
  const items = getItems<Plan>('sc_plans');
  const newItem = { ...data, id: generateId() };
  setItems('sc_plans', [...items, newItem]);
  return delay(newItem);
};

export const updatePlan = async (id: string, data: Partial<Plan>): Promise<Plan> => {
  const items = getItems<Plan>('sc_plans');
  const index = items.findIndex(i => i.id === id);
  if (index === -1) throw new Error('Plan not found');
  items[index] = { ...items[index], ...data };
  setItems('sc_plans', items);
  return delay(items[index]);
};

export const deletePlan = async (id: string): Promise<void> => {
  const items = getItems<Plan>('sc_plans');
  setItems('sc_plans', items.filter(i => i.id !== id));
  return delay(undefined);
};

// --- Subscriptions ---
export const getSubscriptions = async (): Promise<Subscription[]> => {
  // Auto-expire logic on fetch to keep data fresh
  const items = getItems<Subscription>('sc_subs');
  const now = new Date();
  let changed = false;
  
  const updatedItems = items.map(sub => {
    if (sub.status === 'active' && new Date(sub.next_renewal) < now) {
      changed = true;
      return { ...sub, status: 'expired' as const };
    }
    return sub;
  });

  if (changed) setItems('sc_subs', updatedItems);
  return delay(updatedItems);
};

export const createSubscription = async (data: Omit<Subscription, 'id'>): Promise<Subscription> => {
  const items = getItems<Subscription>('sc_subs');
  const newItem = { ...data, id: generateId() };
  setItems('sc_subs', [...items, newItem]);
  return delay(newItem);
};

export const updateSubscription = async (id: string, data: Partial<Subscription>): Promise<Subscription> => {
  const items = getItems<Subscription>('sc_subs');
  const index = items.findIndex(i => i.id === id);
  if (index === -1) throw new Error('Subscription not found');
  items[index] = { ...items[index], ...data };
  setItems('sc_subs', items);
  return delay(items[index]);
};

export const deleteSubscription = async (id: string): Promise<void> => {
  const items = getItems<Subscription>('sc_subs');
  setItems('sc_subs', items.filter(i => i.id !== id));
  return delay(undefined);
};

// --- Payments ---
export const getPayments = async (): Promise<Payment[]> => delay(getItems('sc_payments'));

export const createPayment = async (data: Omit<Payment, 'id'>): Promise<Payment> => {
  // 1. Record Payment
  const payments = getItems<Payment>('sc_payments');
  const newPayment = { ...data, id: generateId() };
  setItems('sc_payments', [...payments, newPayment]);

  // 2. Update Subscription (Renew)
  const subs = getItems<Subscription>('sc_subs');
  const subIndex = subs.findIndex(s => s.id === data.subscription_id);
  
  if (subIndex !== -1) {
    const sub = subs[subIndex];
    // Add 30 days to renewal date
    const currentRenewal = new Date(sub.next_renewal);
    // If expired, start 30 days from now, else add to existing date
    const baseDate = sub.status === 'expired' ? new Date() : currentRenewal;
    baseDate.setDate(baseDate.getDate() + 30);
    
    subs[subIndex] = {
      ...sub,
      status: 'active',
      next_renewal: baseDate.toISOString()
    };
    setItems('sc_subs', subs);
  }

  return delay(newPayment);
};
