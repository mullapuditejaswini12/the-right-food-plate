import { supabase } from '../supabase/client';

export interface ApplicationUser {
  id: string;
  email: string;
  google_id?: string;
  full_name?: string;
  avatar_url?: string;
  role: string;
  patient_id?: string;
  created_at: string;
  updated_at: string;
}

export class UsersRepository {
  async findByEmail(email: string): Promise<ApplicationUser | null> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .maybeSingle();

    if (error) {
      console.error('[UsersRepository] findByEmail error:', error);
      throw new Error('Database error finding user');
    }
    return data as ApplicationUser | null;
  }

  async findByGoogleId(googleId: string): Promise<ApplicationUser | null> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('google_id', googleId)
      .maybeSingle();

    if (error) {
      console.error('[UsersRepository] findByGoogleId error:', error);
      throw new Error('Database error finding user by Google ID');
    }
    return data as ApplicationUser | null;
  }

  async create(user: Partial<ApplicationUser>): Promise<ApplicationUser> {
    const { data, error } = await supabase
      .from('users')
      .insert({
        ...user,
        role: user.role || 'patient'
      })
      .select()
      .single();

    if (error) {
      console.error('[UsersRepository] create error:', error);
      throw new Error('Database error creating user');
    }
    return data as ApplicationUser;
  }

  async update(id: string, updates: Partial<ApplicationUser>): Promise<ApplicationUser> {
    const { data, error } = await supabase
      .from('users')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('[UsersRepository] update error:', error);
      throw new Error('Database error updating user');
    }
    return data as ApplicationUser;
  }
}
