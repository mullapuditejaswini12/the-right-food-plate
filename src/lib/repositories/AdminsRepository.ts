import { IAdminsRepository } from './interfaces';
import { supabase } from '../supabase/client';
import { Admin } from '../db';

export class AdminsRepository implements IAdminsRepository {
  async create(admin: Admin): Promise<Admin> {
    const { data, error } = await supabase
      .from('admins')
      .insert(admin)
      .select()
      .single();

    if (error) {
      console.error('Error creating admin:', error);
      throw new Error('Failed to create admin');
    }

    return data as Admin;
  }

  async update(id: string, admin: Partial<Admin>): Promise<Admin> {
    const { data, error } = await supabase
      .from('admins')
      .update(admin)
      .eq('id', id)
      .is('deleted_at', null)
      .select()
      .single();

    if (error) {
      console.error(`Error updating admin ${id}:`, error);
      throw new Error('Failed to update admin');
    }

    return data as Admin;
  }

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('admins')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id);

    if (error) {
      console.error(`Error deleting admin ${id}:`, error);
      throw new Error('Failed to delete admin');
    }
  }

  async findById(id: string): Promise<Admin | null> {
    const { data, error } = await supabase
      .from('admins')
      .select('*')
      .eq('id', id)
      .is('deleted_at', null)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      console.error(`Error fetching admin ${id}:`, error);
      throw new Error('Failed to fetch admin by ID');
    }

    return data ? (data as Admin) : null;
  }

  async findByUsername(username: string): Promise<Admin | null> {
    const { data, error } = await supabase
      .from('admins')
      .select('*')
      .eq('username', username)
      .is('deleted_at', null)
      .maybeSingle();

    if (error) {
      console.error(`Error fetching admin by username ${username}:`, error);
      throw new Error('Failed to fetch admin by username');
    }

    return data ? (data as Admin) : null;
  }

  async findByEmail(email: string): Promise<Admin | null> {
    const { data, error } = await supabase
      .from('admins')
      .select('*')
      .eq('email', email)
      .is('deleted_at', null)
      .maybeSingle();

    if (error) {
      console.error(`Error fetching admin by email ${email}:`, error);
      throw new Error('Failed to fetch admin by email');
    }

    return data ? (data as Admin) : null;
  }

  async findByResetToken(hash: string): Promise<Admin | null> {
    const { data, error } = await supabase
      .from('admins')
      .select('*')
      .eq('reset_token_hash', hash)
      .is('deleted_at', null)
      .maybeSingle();

    if (error) {
      console.error('Error fetching admin by reset token:', error);
      throw new Error('Failed to fetch admin by reset token');
    }

    return data ? (data as Admin) : null;
  }
}
