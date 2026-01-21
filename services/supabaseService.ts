import { Customer, Plan, Subscription, Payment } from '../types';
import { supabase } from './supabaseClient';

// ==================== CUSTOMERS ====================

export const getCustomers = async (): Promise<Customer[]> => {
    const { data, error } = await supabase
        .from('customers')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) throw new Error(`Error fetching customers: ${error.message}`);
    return data || [];
};

export const createCustomer = async (customerData: Omit<Customer, 'id'>): Promise<Customer> => {
    const { data, error } = await supabase
        .from('customers')
        .insert([customerData])
        .select()
        .single();

    if (error) throw new Error(`Error creating customer: ${error.message}`);
    return data;
};

export const updateCustomer = async (id: string, customerData: Partial<Customer>): Promise<Customer> => {
    const { data, error } = await supabase
        .from('customers')
        .update(customerData)
        .eq('id', id)
        .select()
        .single();

    if (error) throw new Error(`Error updating customer: ${error.message}`);
    return data;
};

export const deleteCustomer = async (id: string): Promise<void> => {
    const { error } = await supabase
        .from('customers')
        .delete()
        .eq('id', id);

    if (error) throw new Error(`Error deleting customer: ${error.message}`);
};

// ==================== PLANS ====================

export const getPlans = async (): Promise<Plan[]> => {
    const { data, error } = await supabase
        .from('plans')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) throw new Error(`Error fetching plans: ${error.message}`);
    return data || [];
};

export const createPlan = async (planData: Omit<Plan, 'id'>): Promise<Plan> => {
    const { data, error } = await supabase
        .from('plans')
        .insert([planData])
        .select()
        .single();

    if (error) throw new Error(`Error creating plan: ${error.message}`);
    return data;
};

export const updatePlan = async (id: string, planData: Partial<Plan>): Promise<Plan> => {
    const { data, error } = await supabase
        .from('plans')
        .update(planData)
        .eq('id', id)
        .select()
        .single();

    if (error) throw new Error(`Error updating plan: ${error.message}`);
    return data;
};

export const deletePlan = async (id: string): Promise<void> => {
    const { error } = await supabase
        .from('plans')
        .delete()
        .eq('id', id);

    if (error) throw new Error(`Error deleting plan: ${error.message}`);
};

// ==================== SUBSCRIPTIONS ====================

export const getSubscriptions = async (): Promise<Subscription[]> => {
    const { data, error } = await supabase
        .from('subscriptions')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) throw new Error(`Error fetching subscriptions: ${error.message}`);
    return data || [];
};

export const createSubscription = async (subscriptionData: Omit<Subscription, 'id'>): Promise<Subscription> => {
    const { data, error } = await supabase
        .from('subscriptions')
        .insert([subscriptionData])
        .select()
        .single();

    if (error) throw new Error(`Error creating subscription: ${error.message}`);
    return data;
};

export const updateSubscription = async (id: string, subscriptionData: Partial<Subscription>): Promise<Subscription> => {
    const { data, error } = await supabase
        .from('subscriptions')
        .update(subscriptionData)
        .eq('id', id)
        .select()
        .single();

    if (error) throw new Error(`Error updating subscription: ${error.message}`);
    return data;
};

export const deleteSubscription = async (id: string): Promise<void> => {
    const { error } = await supabase
        .from('subscriptions')
        .delete()
        .eq('id', id);

    if (error) throw new Error(`Error deleting subscription: ${error.message}`);
};

// ==================== PAYMENTS ====================

export const getPayments = async (): Promise<Payment[]> => {
    const { data, error } = await supabase
        .from('payments')
        .select('*')
        .order('paid_at', { ascending: false });

    if (error) throw new Error(`Error fetching payments: ${error.message}`);
    return data || [];
};

export const createPayment = async (paymentData: Omit<Payment, 'id'>): Promise<Payment> => {
    const { data, error } = await supabase
        .from('payments')
        .insert([paymentData])
        .select()
        .single();

    if (error) throw new Error(`Error creating payment: ${error.message}`);
    return data;
};
