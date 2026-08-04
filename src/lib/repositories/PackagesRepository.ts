import { IPackagesRepository } from './interfaces';
import { supabase } from '../supabase/client';
import { Package } from '../db';
import { config } from '../config';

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

    if (!data || data.length === 0) {
      return config.business.packages.map(p => ({
        id: p.id,
        name: p.name,
        description: p.tagline,
        price: p.price,
        duration_minutes: 30,
        consultation_type: 'General',
        is_active: true,
        display_order: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }));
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
        const fallback = config.business.packages.find(p => p.id === id);
        if (fallback) {
          return {
            id: fallback.id,
            name: fallback.name,
            description: fallback.tagline,
            price: fallback.price,
            duration_minutes: 30,
            consultation_type: 'General',
            is_active: true,
            display_order: 0,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          };
        }
        return null;
      }
      console.error(`Error fetching package ${id} from Supabase:`, error);
      throw new Error('Failed to fetch package');
    }

    return data as Package;
  }
}
