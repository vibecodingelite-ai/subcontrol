export type Status = 'active' | 'inactive' | 'expired' | 'canceled';

export interface Customer {
  id: string;
  name: string;
  email: string;
  status: 'active' | 'inactive';
  notes?: string;
}

export interface Plan {
  id: string;
  name: string;
  price: number; // Monthly price
  active: boolean;
}

export interface Subscription {
  id: string;
  customer_id: string;
  plan_id: string;
  start_date: string; // ISO Date
  next_renewal: string; // ISO Date
  status: Status;
}

export interface Payment {
  id: string;
  subscription_id: string;
  amount: number;
  paid_at: string; // ISO Date
}

export interface AuthState {
  isAuthenticated: boolean;
  user: { email: string } | null;
}
