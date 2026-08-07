/* eslint-disable @typescript-eslint/no-explicit-any */
import { AuditLog } from "@/lib/db";
import { DatabaseService } from "./DatabaseService";

export class AuditService {
  static async log(
    action: string,
    entityType: AuditLog['entityType'],
    entityId: string,
    author: string = 'System',
    metadata?: {
      requestId?: string;
      correlationId?: string;
      oldValue?: any;
      newValue?: any;
      ipAddress?: string;
      userAgent?: string;
      status?: string;
    }
  ) {
    const newLog: AuditLog = {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      action,
      entityType,
      entityId,
      author,
      ...metadata
    };

    await DatabaseService.auditLogs.create(newLog);
  }

  static async getLogsForEntity(entityType: AuditLog['entityType'], entityId: string) {
    return await DatabaseService.auditLogs.findByEntity(entityType, entityId);
  }
}
