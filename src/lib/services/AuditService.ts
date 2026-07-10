import { readDb, writeDb, AuditLog, generateId } from "@/lib/db";

export class AuditService {
  static async log(
    action: string,
    entityType: AuditLog['entityType'],
    entityId: string,
    author: string = 'System'
  ) {
    const db = readDb();
    
    // Ensure auditLogs array exists (for legacy DBs)
    if (!db.auditLogs) {
      db.auditLogs = [];
    }

    const newLog: AuditLog = {
      id: generateId('AUDIT'),
      timestamp: new Date().toISOString(),
      action,
      entityType,
      entityId,
      author
    };

    db.auditLogs.push(newLog);
    writeDb(db);
  }

  static async getLogsForEntity(entityType: AuditLog['entityType'], entityId: string) {
    const db = readDb();
    if (!db.auditLogs) return [];
    return db.auditLogs.filter(log => log.entityType === entityType && log.entityId === entityId);
  }
}
