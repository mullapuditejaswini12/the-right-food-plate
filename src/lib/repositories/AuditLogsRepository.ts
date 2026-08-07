/* eslint-disable @typescript-eslint/no-explicit-any */
import { IAuditLogsRepository } from './interfaces';
import { supabase } from '../supabase/client';
import { AuditLog } from '../db';

type AuditLogRow = {
  id: string;
  timestamp: string;
  action: string;
  entity_type: string;
  entity_id: string;
  author: string;
};

export class AuditLogsRepository implements IAuditLogsRepository {
  
  private mapToDomain(row: AuditLogRow): AuditLog {
    return {
      id: row.id,
      timestamp: row.timestamp,
      action: row.action,
      entityType: row.entity_type as any,
      entityId: row.entity_id,
      author: row.author,
    };
  }

  private mapToDb(log: AuditLog): Record<string, unknown> {
    return {
      id: log.id,
      timestamp: log.timestamp,
      action: log.action,
      entity_type: log.entityType,
      entity_id: log.entityId,
      author: log.author,
      // Supabase has strict NOT NULL constraints on these original columns
      table_name: log.entityType,
      record_id: log.entityId,
      performed_by: log.author
    };
  }

  async create(log: AuditLog): Promise<AuditLog> {
    const row = this.mapToDb(log);
    
    const { data, error } = await supabase
      .from('audit_logs')
      .insert(row)
      .select()
      .single();

    if (error) {
      console.error('Error creating audit log:', error);
      throw new Error('Failed to create audit log');
    }

    return this.mapToDomain(data);
  }

  async list(): Promise<AuditLog[]> {
    const { data, error } = await supabase
      .from('audit_logs')
      .select('*')
      .order('timestamp', { ascending: false });

    if (error) {
      console.error('Error fetching all audit logs:', error);
      throw new Error('Failed to fetch audit logs');
    }

    return (data || []).map(row => this.mapToDomain(row));
  }

  async findByEntity(entityType: string, entityId: string): Promise<AuditLog[]> {
    const { data, error } = await supabase
      .from('audit_logs')
      .select('*')
      .eq('entity_type', entityType)
      .eq('entity_id', entityId)
      .order('timestamp', { ascending: false });

    if (error) {
      console.error(`Error fetching audit logs for ${entityType} ${entityId}:`, error);
      throw new Error('Failed to fetch audit logs by entity');
    }

    return (data || []).map(row => this.mapToDomain(row));
  }
}
