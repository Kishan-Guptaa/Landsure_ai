import { prisma } from './prisma';

export async function logAuditTrail({
  userId,
  userName,
  action,
  recordId,
  recordNumber,
  details,
  ipAddress,
}: {
  userId?: string | null;
  userName?: string | null;
  action: string;
  recordId?: string | null;
  recordNumber?: string | null;
  details?: string | null;
  ipAddress?: string | null;
}) {
  try {
    return await prisma.auditLog.create({
      data: {
        userId: userId || null,
        userName: userName || 'System Automated',
        action,
        recordId: recordId || null,
        recordNumber: recordNumber || null,
        details: details || null,
        ipAddress: ipAddress || '127.0.0.1',
      },
    });
  } catch (error) {
    console.error('Audit log creation error:', error);
    return null;
  }
}

export async function createNotification({
  userId,
  title,
  message,
  type,
  linkUrl,
  recordId,
}: {
  userId: string;
  title: string;
  message: string;
  type: string;
  linkUrl?: string;
  recordId?: string;
}) {
  try {
    return await prisma.notification.create({
      data: {
        userId,
        title,
        message,
        type,
        linkUrl,
        recordId,
      },
    });
  } catch (error) {
    console.error('Notification creation error:', error);
    return null;
  }
}
