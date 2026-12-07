import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { validateLandRecord } from '@/lib/validation';
import { logAuditTrail, createNotification } from '@/lib/audit';

const OBJECT_ID_REGEX = /^[a-f\d]{24}$/i;

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    if (!OBJECT_ID_REGEX.test(id)) {
      return NextResponse.json({ error: 'Invalid record ID format' }, { status: 400 });
    }
    const record = await prisma.landRecord.findUnique({
      where: { id },
      include: {
        documents: true,
        extractedData: true,
        validationResult: true,
        verifications: {
          orderBy: { createdAt: 'desc' },
          include: { officer: { select: { id: true, name: true, role: true, designation: true } } },
        },
        auditLogs: {
          orderBy: { createdAt: 'desc' },
        },
        createdBy: {
          select: { id: true, name: true, email: true, designation: true },
        },
      },
    });

    if (!record) {
      return NextResponse.json({ error: 'Land record not found' }, { status: 404 });
    }

    return NextResponse.json({ record });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to fetch record' }, { status: 500 });
  }
}

// Update / Correct / Verify Record
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const { id } = await params;
    if (!OBJECT_ID_REGEX.test(id)) {
      return NextResponse.json({ error: 'Invalid record ID format' }, { status: 400 });
    }
    const body = await req.json();

    const existing = await prisma.landRecord.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Record not found' }, { status: 404 });
    }

    // Actions handled: VERIFY_APPROVE, VERIFY_REJECT, REQUEST_CORRECTION, UPDATE_FIELDS, SUBMIT_VERIFICATION
    const action = body.action;

    if (action === 'APPROVE' || action === 'REJECT' || action === 'REQUEST_CORRECTION') {
      if (session.role !== 'ADMIN' && session.role !== 'VERIFICATION_OFFICER') {
        return NextResponse.json({ error: 'Forbidden: Only verification officers can verify records' }, { status: 403 });
      }

      const nextStatus =
        action === 'APPROVE' ? 'VERIFIED' : action === 'REJECT' ? 'REJECTED' : 'NEEDS_CORRECTION';

      const updated = await prisma.landRecord.update({
        where: { id },
        data: {
          status: nextStatus,
          remarks: body.remarks || existing.remarks,
        },
      });

      await prisma.verification.create({
        data: {
          landRecordId: id,
          officerId: session.userId,
          action,
          remarks: body.remarks || 'Verification action processed',
          corrections: body.corrections ? JSON.stringify(body.corrections) : null,
        },
      });

      await logAuditTrail({
        userId: session.userId,
        userName: session.name,
        action: `RECORD_${action}`,
        recordId: id,
        recordNumber: existing.recordNumber,
        details: `Officer marked status as ${nextStatus}. Remarks: ${body.remarks || 'None'}`,
      });

      await createNotification({
        userId: existing.createdById,
        title: `Record ${existing.recordNumber} ${nextStatus.replace('_', ' ')}`,
        message: `Officer ${session.name} completed review with remarks: ${body.remarks || 'Standard approval'}`,
        type: `RECORD_${action}`,
        recordId: id,
        linkUrl: `/dashboard/records/${id}`,
      });

      return NextResponse.json({ success: true, record: updated });
    }

    // Standard field correction / update
    const updatedData: any = {};
    if (body.ownerName) updatedData.ownerName = body.ownerName;
    if (body.relativeName !== undefined) updatedData.relativeName = body.relativeName;
    if (body.khasraNumber) updatedData.khasraNumber = body.khasraNumber;
    if (body.khataNumber) updatedData.khataNumber = body.khataNumber;
    if (body.landArea) updatedData.landArea = parseFloat(body.landArea);
    if (body.areaUnit) updatedData.areaUnit = body.areaUnit;
    if (body.village) updatedData.village = body.village;
    if (body.tehsil) updatedData.tehsil = body.tehsil;
    if (body.district) updatedData.district = body.district;
    if (body.state) updatedData.state = body.state;
    if (body.landType) updatedData.landType = body.landType;
    if (body.status) updatedData.status = body.status;

    const updated = await prisma.landRecord.update({
      where: { id },
      data: updatedData,
    });

    // Re-evaluate validation
    const validation = validateLandRecord({
      ownerName: updated.ownerName,
      khasraNumber: updated.khasraNumber,
      khataNumber: updated.khataNumber,
      landArea: updated.landArea,
      areaUnit: updated.areaUnit,
      state: updated.state,
      district: updated.district,
      tehsil: updated.tehsil,
      village: updated.village,
      confidenceScore: updated.confidenceScore,
    });

    await prisma.validationResult.upsert({
      where: { landRecordId: id },
      create: {
        landRecordId: id,
        overallStatus: validation.overallStatus,
        score: validation.score,
        issuesJson: JSON.stringify(validation.issues),
        checksCompleted: JSON.stringify(validation.checksCompleted),
      },
      update: {
        overallStatus: validation.overallStatus,
        score: validation.score,
        issuesJson: JSON.stringify(validation.issues),
      },
    });

    await logAuditTrail({
      userId: session.userId,
      userName: session.name,
      action: 'RECORD_MODIFIED_CORRECTED',
      recordId: id,
      recordNumber: updated.recordNumber,
      details: `Fields updated and re-validated. New validation score: ${validation.score}%`,
    });

    return NextResponse.json({ success: true, record: updated });
  } catch (error: any) {
    console.error('Update record error:', error);
    return NextResponse.json({ error: error.message || 'Failed to update record' }, { status: 500 });
  }
}
