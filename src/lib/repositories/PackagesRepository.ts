import { IPackagesRepository } from './interfaces';
import { supabase } from '../supabase/client';
import { Package } from '../db';

export class PackagesRepository implements IPackagesRepository {
  async findAll(): Promise<Package[]> {
    const { data, error } = await supabase
      .from('packages')
      .select('*')
      .is('deleted_at', null)
      .order('display_order', { ascending: true });

    if (error) {
      console.error('Error fetching packages from Supabase:', error);
      throw new Error('Failed to fetch packages');
    }

    return data as Package[];
  }

  async findById(id: string): Promise<Package | null> {
    const { data, error } = await supabase
      .from('packages')
      .select('*')
      .eq('id', id)
      .is('deleted_at', null)
      .single();

    if (error) {
      if (error.code === 'PGRST116') { // PostgREST error code for "Results contain 0 rows"
        return null;
      }
      console.error(`Error fetching package ${id} from Supabase:`, error);
      throw new Error('Failed to fetch package');
    }

    return data as Package;
  }
}
