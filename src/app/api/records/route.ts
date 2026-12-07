import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { ocrEngine } from '@/lib/ocr';
import { validateLandRecord } from '@/lib/validation';
import { logAuditTrail, createNotification } from '@/lib/audit';

// GET: Filtered & Searchable Land Records
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || '';
    const district = searchParams.get('district') || '';
    const landType = searchParams.get('landType') || '';
    const limit = parseInt(searchParams.get('limit') || '50', 10);
    const page = parseInt(searchParams.get('page') || '1', 10);

    const where: any = {};

    if (search) {
      where.OR = [
        { ownerName: { contains: search, mode: 'insensitive' } },
        { khasraNumber: { contains: search, mode: 'insensitive' } },
        { khataNumber: { contains: search, mode: 'insensitive' } },
        { village: { contains: search, mode: 'insensitive' } },
        { district: { contains: search, mode: 'insensitive' } },
        { recordNumber: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (status && status !== 'ALL') {
      where.status = status;
    }

    if (district && district !== 'ALL') {
      where.district = district;
    }

    if (landType && landType !== 'ALL') {
      where.landType = landType;
    }

    const [total, records] = await Promise.all([
      prisma.landRecord.count({ where }),
      prisma.landRecord.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          validationResult: true,
          verifications: {
            take: 1,
            orderBy: { createdAt: 'desc' },
            include: { officer: { select: { name: true, role: true } } },
          },
          createdBy: { select: { name: true, email: true } },
        },
      }),
    ]);

    return NextResponse.json({
      records,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    console.error('Fetch records error:', error);
    return NextResponse.json({ error: 'Failed to retrieve land records' }, { status: 500 });
  }
}

// POST: Direct Creation or Submit Draft for Processing
export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const body = await req.json();
    const count = await prisma.landRecord.count();
    const recordNumber = `LR-2026-${String(count + 1).padStart(4, '0')}`;

    // Perform validation check
    const validation = validateLandRecord({
      ownerName: body.ownerName,
      khasraNumber: body.khasraNumber,
      khataNumber: body.khataNumber,
      landArea: parseFloat(body.landArea),
      areaUnit: body.areaUnit || 'Acres',
      state: body.state,
      district: body.district,
      tehsil: body.tehsil,
      village: body.village,
      confidenceScore: body.confidenceScore || 90,
      lowConfidenceFields: body.lowConfidenceFields || [],
    });

    const newRecord = await prisma.landRecord.create({
      data: {
        recordNumber,
        ownerName: body.ownerName,
        relativeName: body.relativeName || null,
        relationType: body.relationType || null,
        khasraNumber: body.khasraNumber,
        khataNumber: body.khataNumber,
        surveyNumber: body.surveyNumber || null,
        plotNumber: body.plotNumber || null,
        state: body.state,
        district: body.district,
        tehsil: body.tehsil,
        village: body.village,
        landArea: parseFloat(body.landArea) || 1.0,
        areaUnit: body.areaUnit || 'Acres',
        landType: body.landType || 'Agricultural',
        ownershipDetails: body.ownershipDetails || 'Single Ownership',
        registrationNumber: body.registrationNumber || null,
        status: body.submitForVerification ? 'PENDING_VERIFICATION' : 'DRAFT',
        confidenceScore: body.confidenceScore || 92.0,
        lowConfidenceFields: JSON.stringify(body.lowConfidenceFields || []),
        aiSummary: body.aiSummary || 'Document extracted and formatted for land administration.',
        remarks: body.remarks || null,
        createdById: session.userId,
      },
    });

    // Save Extracted Data snapshot
    await prisma.extractedData.create({
      data: {
        landRecordId: newRecord.id,
        rawFields: JSON.stringify(body),
        fieldConfidences: JSON.stringify(body.fieldConfidences || {}),
        normalizedData: JSON.stringify({ standardOwner: body.ownerName }),
        extractionModel: 'LandSure-OCR-v2.4',
      },
    });

    // Save Validation Result
    await prisma.validationResult.create({
      data: {
        landRecordId: newRecord.id,
        overallStatus: validation.overallStatus,
        score: validation.score,
        issuesJson: JSON.stringify(validation.issues),
        checksCompleted: JSON.stringify(validation.checksCompleted),
      },
    });

    // Link uploaded document if metadata provided
    if (body.documentName) {
      await prisma.uploadedDocument.create({
        data: {
          landRecordId: newRecord.id,
          fileName: body.documentName,
          fileSize: body.fileSize || 1024000,
          fileType: body.fileType || 'application/pdf',
          fileUrl: body.fileUrl || '/sample-document.pdf',
          documentType: body.documentType || 'KHASRA_KHATAUNI',
          rawOcrText: body.rawOcrText || '',
        },
      });
    }

    // Log audit trail
    await logAuditTrail({
      userId: session.userId,
      userName: session.name,
      action: body.submitForVerification ? 'RECORD_SUBMITTED_FOR_VERIFICATION' : 'RECORD_CREATED_DRAFT',
      recordId: newRecord.id,
      recordNumber: newRecord.recordNumber,
      details: `Record ${newRecord.recordNumber} (${newRecord.ownerName}) saved. Status: ${newRecord.status}`,
    });

    return NextResponse.json({ success: true, record: newRecord });
  } catch (error: any) {
    console.error('Create record error:', error);
    return NextResponse.json({ error: error.message || 'Failed to create land record' }, { status: 500 });
  }
}
