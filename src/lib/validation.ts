// Land Record Automated Validation System
// Implements business rules for land parcel integrity, boundaries, duplicate detection, and OCR tolerances.

export interface ValidationIssue {
  code: string;
  field: string;
  message: string;
  severity: 'ERROR' | 'WARNING' | 'INFO';
  resolved?: boolean;
}

export interface ValidationSummary {
  overallStatus: 'PASSED' | 'WARNING' | 'FAILED';
  score: number; // 0 - 100%
  issues: ValidationIssue[];
  checksCompleted: string[];
}

export interface RecordDataForValidation {
  id?: string;
  ownerName?: string;
  relativeName?: string;
  khasraNumber?: string;
  khataNumber?: string;
  landArea?: number;
  areaUnit?: string;
  state?: string;
  district?: string;
  tehsil?: string;
  village?: string;
  confidenceScore?: number;
  lowConfidenceFields?: string[];
  existingKhasraCount?: number; // for duplicate checks
  existingDuplicateDocs?: number;
}

export function validateLandRecord(data: RecordDataForValidation): ValidationSummary {
  const issues: ValidationIssue[] = [];
  const checksCompleted: string[] = [];

  // Check 1: Mandatory Fields
  checksCompleted.push('Mandatory Fields Presence Check');
  if (!data.ownerName || data.ownerName.trim().length < 3) {
    issues.push({
      code: 'MISSING_OWNER',
      field: 'ownerName',
      message: 'Owner name is missing or less than 3 characters.',
      severity: 'ERROR',
    });
  }

  if (!data.khasraNumber || data.khasraNumber.trim().length === 0) {
    issues.push({
      code: 'MISSING_KHASRA',
      field: 'khasraNumber',
      message: 'Khasra / Plot parcel number is required for ROR registration.',
      severity: 'ERROR',
    });
  }

  if (!data.khataNumber || data.khataNumber.trim().length === 0) {
    issues.push({
      code: 'MISSING_KHATA',
      field: 'khataNumber',
      message: 'Khata / Account number is required.',
      severity: 'ERROR',
    });
  }

  // Check 2: Geographical Hierarchy Check
  checksCompleted.push('Administrative Geo-Hierarchy Completeness');
  if (!data.state || !data.district || !data.tehsil || !data.village) {
    issues.push({
      code: 'INCOMPLETE_LOCATION',
      field: 'location',
      message: 'Complete revenue hierarchy (State, District, Tehsil, Village) must be recorded.',
      severity: 'ERROR',
    });
  }

  // Check 3: Land Area Boundary & Sanity Validation
  checksCompleted.push('Land Area Dimension & Range Verification');
  if (data.landArea === undefined || data.landArea === null || isNaN(data.landArea) || data.landArea <= 0) {
    issues.push({
      code: 'INVALID_AREA',
      field: 'landArea',
      message: 'Land area must be a positive non-zero quantity.',
      severity: 'ERROR',
    });
  } else if (data.landArea > 500) {
    issues.push({
      code: 'UNUSUALLY_LARGE_AREA',
      field: 'landArea',
      message: `Land parcel area (${data.landArea} ${data.areaUnit || 'Acres'}) exceeds typical ceiling limits. Requires senior officer clearance.`,
      severity: 'WARNING',
    });
  }

  // Check 4: Khasra Parcel Format validation
  checksCompleted.push('Khasra Standard Notation Format');
  if (data.khasraNumber && !/^[0-9]+(\/[0-9]+)?$/i.test(data.khasraNumber.trim()) && !data.khasraNumber.includes('-')) {
    issues.push({
      code: 'NON_STANDARD_KHASRA',
      field: 'khasraNumber',
      message: 'Khasra notation format deviates from standard revenue patterns (e.g., 142 or 142/1).',
      severity: 'WARNING',
    });
  }

  // Check 5: Duplicate Khasra within village check
  checksCompleted.push('Duplicate Land Parcel Identification');
  if (data.existingKhasraCount && data.existingKhasraCount > 1) {
    issues.push({
      code: 'DUPLICATE_KHASRA_PARCEL',
      field: 'khasraNumber',
      message: `Potential conflict: Khasra No. ${data.khasraNumber} already registered in ${data.village}. Verify non-overlap.`,
      severity: 'WARNING',
    });
  }

  // Check 6: OCR Confidence Tolerance
  checksCompleted.push('OCR Recognition Confidence Thresholds');
  if (data.confidenceScore !== undefined && data.confidenceScore < 80) {
    issues.push({
      code: 'LOW_OCR_CONFIDENCE',
      field: 'confidenceScore',
      message: `Overall OCR extraction confidence (${data.confidenceScore}%) is below the automated approval threshold of 80%. Manual verification required.`,
      severity: 'WARNING',
    });
  }

  // Check 7: Low Confidence Fields Flagging
  if (data.lowConfidenceFields && data.lowConfidenceFields.length > 0) {
    issues.push({
      code: 'FIELDS_REQUIRE_VERIFICATION',
      field: data.lowConfidenceFields.join(', '),
      message: `Fields with low extraction clarity: ${data.lowConfidenceFields.join(', ')}. Verification officer review advised.`,
      severity: 'INFO',
    });
  }

  // Determine overall status and score
  const errorCount = issues.filter((i) => i.severity === 'ERROR').length;
  const warningCount = issues.filter((i) => i.severity === 'WARNING').length;

  let overallStatus: 'PASSED' | 'WARNING' | 'FAILED' = 'PASSED';
  if (errorCount > 0) {
    overallStatus = 'FAILED';
  } else if (warningCount > 0) {
    overallStatus = 'WARNING';
  }

  // Score calculation: 100 base, -25 per ERROR, -10 per WARNING, -2 per INFO (min 10)
  let calculatedScore = 100 - errorCount * 25 - warningCount * 10 - issues.filter((i) => i.severity === 'INFO').length * 2;
  calculatedScore = Math.max(10, Math.min(100, calculatedScore));

  return {
    overallStatus,
    score: calculatedScore,
    issues,
    checksCompleted,
  };
}
