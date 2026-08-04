import { AuditLog } from "@/lib/db";
import { DatabaseService } from "./DatabaseService";

export class AuditService {
  static async log(
    action: string,
    entityType: AuditLog['entityType'],
    entityId: string,
    author: string = 'System'
  ) {
    const newLog: AuditLog = {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      action,
      entityType,
      entityId,
      author
    };

    await DatabaseService.auditLogs.create(newLog);
  }

  static async getLogsForEntity(entityType: AuditLog['entityType'], entityId: string) {
    return await DatabaseService.auditLogs.findByEntity(entityType, entityId);
  }
}
