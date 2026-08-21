import { IPackagesRepository } from './interfaces';
import { supabase } from '../supabase/client';
import { Package } from '../db';
import { config } from '../config';

function configPackageToPackage(p: (typeof config.business.packages)[number]): Package {
  return {
    id: p.id,
    name: p.name,
    slug: ('slug' in p ? (p as { slug?: string }).slug : undefined) || undefined,
    description: p.tagline,
    price: p.price,
    duration_minutes: 30,
    duration_label: undefined,
    consultation_type: 'General',
    requires_initial_consultation: false,
    currency: 'INR',
    is_active: true,
    display_order: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}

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
      return config.business.packages.map(configPackageToPackage);
    }

    return data as Package[];
  }

  async findAllActive(): Promise<Package[]> {
    const { data, error } = await supabase
      .from('packages')
      .select('*')
      .is('deleted_at', null)
      .eq('is_active', true)
      .order('display_order', { ascending: true });

    if (error) {
      console.error('Error fetching active packages from Supabase:', error);
      throw new Error('Failed to fetch active packages');
    }

    if (!data || data.length === 0) {
      return config.business.packages.map(configPackageToPackage);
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
          return configPackageToPackage(fallback);
        }
        return null;
      }
      console.error(`Error fetching package ${id} from Supabase:`, error);
      throw new Error('Failed to fetch package');
    }

    return data as Package;
  }

  async findBySlug(slug: string): Promise<Package | null> {
    const { data, error } = await supabase
      .from('packages')
      .select('*')
      .eq('slug', slug)
      .is('deleted_at', null)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        const fallback = config.business.packages.find(
          p => ('slug' in p ? (p as { slug?: string }).slug : undefined) === slug
        );
        if (fallback) {
          return configPackageToPackage(fallback);
        }
        return null;
      }
      console.error(`Error fetching package by slug ${slug} from Supabase:`, error);
      throw new Error('Failed to fetch package by slug');
    }

    return data as Package;
  }
}

