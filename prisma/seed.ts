import { PrismaClient, Role, RecordStatus, ValidationStatus, DocumentType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  if (process.env.SEED_IF_EMPTY === 'true') {
    const existingCount = await prisma.landRecord.count();
    if (existingCount > 0) {
      console.log(`Database already has ${existingCount} land records. Skipping seed.`);
      return;
    }
  }

  console.log('Seeding LandSure AI database with realistic records...');

  // Clean existing data
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.verification.deleteMany();
  await prisma.validationResult.deleteMany();
  await prisma.extractedData.deleteMany();
  await prisma.uploadedDocument.deleteMany();
  await prisma.landRecord.deleteMany();
  await prisma.user.deleteMany();

  // Create Users with fixed password: "password123" and deterministic IDs matching inbuilt auth
  const passwordHash = await bcrypt.hash('password123', 10);

  const admin = await prisma.user.create({
    data: {
      id: '675000000000000000000001',
      email: 'admin@landsure.gov.in',
      name: 'Dr. Rajeshwar Sharma',
      passwordHash,
      role: Role.ADMIN,
      department: 'Revenue & Land Reforms Department',
      designation: 'Chief Revenue Commissioner (Admin)',
      active: true,
      lastLoginAt: new Date(),
    },
  });

  const officer1 = await prisma.user.create({
    data: {
      id: '675000000000000000000002',
      email: 'officer@landsure.gov.in',
      name: 'Sunita Meena',
      passwordHash,
      role: Role.VERIFICATION_OFFICER,
      department: 'District Revenue Office',
      designation: 'Sub-Divisional Magistrate (SDM) / Verification Officer',
      active: true,
      lastLoginAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    },
  });

  const operator1 = await prisma.user.create({
    data: {
      id: '675000000000000000000003',
      email: 'operator@landsure.gov.in',
      name: 'Amit Kumar Verma',
      passwordHash,
      role: Role.DATA_ENTRY_OPERATOR,
      department: 'Tehsil Digitization Center',
      designation: 'Senior Data Entry & OCR Operator',
      active: true,
      lastLoginAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
    },
  });

  console.log('Created core users: Admin, Verification Officer, Data Entry Operator.');

  // Sample Records Data
  const sampleRecords = [
    {
      recordNumber: 'LR-2026-0001',
      ownerName: 'Ramdhani Yadav',
      relativeName: 'Late Chhotey Lal Yadav',
      relationType: 'Father',
      khasraNumber: '142/1',
      khataNumber: 'KH-4920',
      surveyNumber: 'SRV-882',
      plotNumber: 'PLT-42',
      state: 'Uttar Pradesh',
      district: 'Lucknow',
      tehsil: 'Bakshi Ka Talab',
      village: 'Chandrika Puram',
      landArea: 1.45,
      areaUnit: 'Acres',
      landType: 'Agricultural',
      ownershipDetails: 'Single Ownership (Sole Proprietor)',
      registrationNumber: 'REG/UP/2026/8821',
      documentDate: new Date('2024-03-15'),
      status: RecordStatus.VERIFIED,
      confidenceScore: 94.5,
      aiSummary: 'Digitized Khatauni extract verified against Settlement Survey Map 2018. Clear title record.',
      validationStatus: ValidationStatus.PASSED,
      validationScore: 100,
      validationIssues: [],
      officerRemarks: 'Document authentic. Khatauni entry cross-matched with Tehsil revenue register folios 88-92. Approved.',
      isVerified: true,
    },
    {
      recordNumber: 'LR-2026-0002',
      ownerName: 'Vikramaditya Chauhan',
      relativeName: 'Harishchandra Chauhan',
      relationType: 'Father',
      khasraNumber: '318/2',
      khataNumber: 'KH-1082',
      surveyNumber: 'SRV-310',
      plotNumber: 'PLT-19',
      state: 'Uttar Pradesh',
      district: 'Varanasi',
      tehsil: 'Pindra',
      village: 'Shivpur Kalan',
      landArea: 2.15,
      areaUnit: 'Acres',
      landType: 'Agricultural',
      ownershipDetails: 'Joint Ownership (1/2 Share)',
      registrationNumber: 'REG/UP/2025/4410',
      documentDate: new Date('2025-01-20'),
      status: RecordStatus.PENDING_VERIFICATION,
      confidenceScore: 89.2,
      aiSummary: 'Sale Deed digitization complete. Minor ink smudging on registration seal recognized with 84% accuracy.',
      validationStatus: ValidationStatus.PASSED,
      validationScore: 95,
      validationIssues: [
        { code: 'MINOR_OCR_SPECKLE', field: 'registrationNumber', message: 'Registration number font slightly distorted.', severity: 'INFO' }
      ],
      officerRemarks: null,
      isVerified: false,
    },
    {
      recordNumber: 'LR-2026-0003',
      ownerName: 'Smt. Anandi Devi',
      relativeName: 'W/o Jagdish Prasad Patel',
      relationType: 'Spouse',
      khasraNumber: '75',
      khataNumber: 'KH-7714',
      surveyNumber: 'SRV-504',
      plotNumber: 'PLT-08',
      state: 'Madhya Pradesh',
      district: 'Bhopal',
      tehsil: 'Huzur',
      village: 'Kolar Baghela',
      landArea: 0.85,
      areaUnit: 'Acres',
      landType: 'Residential',
      ownershipDetails: 'Single Ownership',
      registrationNumber: 'REG/MP/2026/1932',
      documentDate: new Date('2026-02-10'),
      status: RecordStatus.PENDING_VERIFICATION,
      confidenceScore: 78.4, // Low confidence
      aiSummary: 'Extracted from old Patta document. Low contrast on Hindi typography.',
      validationStatus: ValidationStatus.WARNING,
      validationScore: 80,
      validationIssues: [
        { code: 'LOW_OCR_CONFIDENCE', field: 'confidenceScore', message: 'Extraction confidence 78.4% is below normal tolerance (80%).', severity: 'WARNING' },
        { code: 'FIELDS_REQUIRE_VERIFICATION', field: 'relativeName', message: 'Spouse name spelling ambiguity in Hindi script.', severity: 'INFO' }
      ],
      officerRemarks: null,
      isVerified: false,
    },
    {
      recordNumber: 'LR-2026-0004',
      ownerName: 'Mohammad Tariq Ansari',
      relativeName: 'Late Noor Mohammad Ansari',
      relationType: 'Father',
      khasraNumber: '402/1',
      khataNumber: 'KH-3319',
      surveyNumber: 'SRV-912',
      plotNumber: 'PLT-64',
      state: 'Bihar',
      district: 'Patna',
      tehsil: 'Danapur',
      village: 'Shahpur Buzurg',
      landArea: 0.62,
      areaUnit: 'Acres',
      landType: 'Commercial',
      ownershipDetails: 'Single Ownership',
      registrationNumber: 'REG/BR/2024/9912',
      documentDate: new Date('2024-11-05'),
      status: RecordStatus.VERIFIED,
      confidenceScore: 96.8,
      aiSummary: 'Commercial land mutation deed fully validated. All boundaries confirmed.',
      validationStatus: ValidationStatus.PASSED,
      validationScore: 100,
      validationIssues: [],
      officerRemarks: 'Commercial registry verified with Danapur sub-registrar office record. Seal intact.',
      isVerified: true,
    },
    {
      recordNumber: 'LR-2026-0005',
      ownerName: 'Rameshwar Lal Gurjar',
      relativeName: 'Moti Ram Gurjar',
      relationType: 'Father',
      khasraNumber: '889',
      khataNumber: 'KH-5521',
      surveyNumber: 'SRV-118',
      plotNumber: 'PLT-33',
      state: 'Rajasthan',
      district: 'Jaipur',
      tehsil: 'Sanganer',
      village: 'Bilwa Kalan',
      landArea: 3.40,
      areaUnit: 'Acres',
      landType: 'Agricultural',
      ownershipDetails: 'Joint Ancestral Family Holding',
      registrationNumber: 'REG/RJ/2025/3001',
      documentDate: new Date('2025-08-14'),
      status: RecordStatus.NEEDS_CORRECTION,
      confidenceScore: 82.1,
      aiSummary: 'Record shows discrepancy between entered parcel boundaries and cadastral map.',
      validationStatus: ValidationStatus.WARNING,
      validationScore: 75,
      validationIssues: [
        { code: 'BOUNDARY_MISMATCH', field: 'khasraNumber', message: 'Khasra sub-division notation missing forward slash.', severity: 'WARNING' }
      ],
      officerRemarks: 'Kindly provide the revised Form-4 sub-division sketch. Khasra 889 was split into 889/1 and 889/2 in 2023.',
      isVerified: false,
    },
    {
      recordNumber: 'LR-2026-0006',
      ownerName: 'Kavita Rajesh Deshmukh',
      relativeName: 'Rajesh Deshmukh',
      relationType: 'Spouse',
      khasraNumber: '210/4',
      khataNumber: 'KH-9041',
      surveyNumber: 'SRV-447',
      plotNumber: 'PLT-11',
      state: 'Maharashtra',
      district: 'Pune',
      tehsil: 'Haveli',
      village: 'Wagholi Gram',
      landArea: 0.35,
      areaUnit: 'Acres',
      landType: 'Residential',
      ownershipDetails: 'Single Ownership (Sole Proprietor)',
      registrationNumber: 'REG/MH/2026/7822',
      documentDate: new Date('2026-01-18'),
      status: RecordStatus.DRAFT,
      confidenceScore: 91.0,
      aiSummary: '7/12 (Satbara Utara) extract drafted. Awaiting operator confirmation of boundary measurements.',
      validationStatus: ValidationStatus.PASSED,
      validationScore: 100,
      validationIssues: [],
      officerRemarks: null,
      isVerified: false,
    },
    {
      recordNumber: 'LR-2026-0007',
      ownerName: 'Balwinder Singh Dhillon',
      relativeName: 'Late Gurmukh Singh',
      relationType: 'Father',
      khasraNumber: '99',
      khataNumber: 'KH-1200',
      surveyNumber: 'SRV-092',
      plotNumber: 'PLT-50',
      state: 'Punjab',
      district: 'Ludhiana',
      tehsil: 'Samrala',
      village: 'Machiwara Khurd',
      landArea: 5.80,
      areaUnit: 'Acres',
      landType: 'Agricultural',
      ownershipDetails: 'Single Ownership',
      registrationNumber: 'REG/PB/2025/1124',
      documentDate: new Date('2025-04-12'),
      status: RecordStatus.REJECTED,
      confidenceScore: 64.2,
      aiSummary: 'Validation detected duplicate parcel claim and missing Tehsildar court endorsement.',
      validationStatus: ValidationStatus.FAILED,
      validationScore: 40,
      validationIssues: [
        { code: 'DUPLICATE_KHASRA_PARCEL', field: 'khasraNumber', message: 'Parcel 99 already registered under title deed PB-4819.', severity: 'ERROR' },
        { code: 'MISSING_ENDORSEMENT', field: 'registrationNumber', message: 'Sub-registrar seal could not be verified in state treasury record.', severity: 'ERROR' }
      ],
      officerRemarks: 'Rejected due to unresolved conflicting title litigation reported in Revenue Court case #12/2024.',
      isVerified: false,
    }
  ];

  for (const item of sampleRecords) {
    const record = await prisma.landRecord.create({
      data: {
        recordNumber: item.recordNumber,
        ownerName: item.ownerName,
        relativeName: item.relativeName,
        relationType: item.relationType,
        khasraNumber: item.khasraNumber,
        khataNumber: item.khataNumber,
        surveyNumber: item.surveyNumber,
        plotNumber: item.plotNumber,
        state: item.state,
        district: item.district,
        tehsil: item.tehsil,
        village: item.village,
        landArea: item.landArea,
        areaUnit: item.areaUnit,
        landType: item.landType,
        ownershipDetails: item.ownershipDetails,
        registrationNumber: item.registrationNumber,
        documentDate: item.documentDate,
        status: item.status,
        confidenceScore: item.confidenceScore,
        aiSummary: item.aiSummary,
        remarks: item.officerRemarks,
        createdById: operator1.id,
      },
    });

    // Create Uploaded Document
    await prisma.uploadedDocument.create({
      data: {
        landRecordId: record.id,
        fileName: `${item.ownerName.toLowerCase().replace(/[^a-z0-9]/g, '_')}_document.pdf`,
        fileSize: 1845200,
        fileType: 'application/pdf',
        fileUrl: '/sample-document.pdf',
        documentType: DocumentType.KHASRA_KHATAUNI,
        pageCount: 2,
        ocrStatus: 'COMPLETED',
        rawOcrText: `Land Records Department ${item.state}. Record Number: ${item.recordNumber}. Owner: ${item.ownerName}. Khasra: ${item.khasraNumber}.`,
      },
    });

    // Create Extracted Data
    await prisma.extractedData.create({
      data: {
        landRecordId: record.id,
        rawFields: JSON.stringify({
          ownerName: item.ownerName,
          relativeName: item.relativeName,
          khasraNumber: item.khasraNumber,
          khataNumber: item.khataNumber,
          state: item.state,
          district: item.district,
          tehsil: item.tehsil,
          village: item.village,
          landArea: item.landArea,
        }),
        fieldConfidences: JSON.stringify({
          ownerName: Math.min(99, item.confidenceScore + 3),
          khasraNumber: item.confidenceScore,
          khataNumber: Math.min(99, item.confidenceScore + 2),
          district: 99,
          landArea: item.confidenceScore - 4,
        }),
        normalizedData: JSON.stringify({
          standardOwner: item.ownerName,
          parcelCode: `${item.district.toUpperCase()}-${item.khasraNumber}`,
        }),
        extractionModel: 'LandSure-OCR-v2.4',
        processingTimeMs: 1420,
      },
    });

    // Create Validation Result
    await prisma.validationResult.create({
      data: {
        landRecordId: record.id,
        overallStatus: item.validationStatus,
        score: item.validationScore,
        issuesJson: JSON.stringify(item.validationIssues),
        checksCompleted: JSON.stringify([
          'Mandatory Fields Presence Check',
          'Administrative Geo-Hierarchy Completeness',
          'Land Area Dimension & Range Verification',
          'Khasra Standard Notation Format',
          'Duplicate Land Parcel Identification',
          'OCR Recognition Confidence Thresholds',
        ]),
      },
    });

    // Create Verification if verified or rejected or remark
    if (item.officerRemarks) {
      await prisma.verification.create({
        data: {
          landRecordId: record.id,
          officerId: officer1.id,
          action: item.status === RecordStatus.VERIFIED ? 'APPROVED' : item.status === RecordStatus.REJECTED ? 'REJECTED' : 'CORRECTION_REQUESTED',
          remarks: item.officerRemarks,
        },
      });
    }

    // Create Audit Log
    await prisma.auditLog.create({
      data: {
        userId: operator1.id,
        userName: operator1.name,
        action: 'RECORD_DIGITIZED_OCR',
        recordId: record.id,
        recordNumber: record.recordNumber,
        details: `Record ${record.recordNumber} successfully ingested via OCR with ${item.confidenceScore}% confidence.`,
      },
    });

    if (item.isVerified) {
      await prisma.auditLog.create({
        data: {
          userId: officer1.id,
          userName: officer1.name,
          action: 'RECORD_VERIFIED_APPROVED',
          recordId: record.id,
          recordNumber: record.recordNumber,
          details: `Verification Officer ${officer1.name} approved the land record authenticity.`,
        },
      });
    }
  }

  // Create Notifications
  await prisma.notification.create({
    data: {
      userId: officer1.id,
      title: 'Verification Queue Updated',
      message: 'New land records from Lucknow & Bhopal districts are awaiting verification.',
      type: 'VERIFICATION_REQUIRED',
      linkUrl: '/dashboard/verification',
    },
  });

  await prisma.notification.create({
    data: {
      userId: operator1.id,
      title: 'Digitization Approved',
      message: 'Record LR-2026-0001 (Ramdhani Yadav) has been verified and stamped by SDM.',
      type: 'RECORD_APPROVED',
      linkUrl: '/dashboard/records',
    },
  });

  console.log('Seeding finished successfully with 7 detailed land records, validations, audit logs, and notifications.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
