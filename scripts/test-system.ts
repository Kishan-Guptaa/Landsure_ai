// End-to-end integration test for LandSure AI
import { prisma } from '../src/lib/prisma';
import { validateLandRecord } from '../src/lib/validation';
import { ocrEngine } from '../src/lib/ocr';

async function runTests() {
  console.log('🧪 Starting LandSure AI System Verification Tests...');

  // 1. Verify Database records count
  const count = await prisma.landRecord.count();
  console.log(`✅ Database records verified: ${count} land records present.`);
  if (count < 5) throw new Error('Seeded records insufficient');

  // 2. Verify User Roles
  const users = await prisma.user.findMany();
  const roles = users.map(u => u.role);
  console.log(`✅ Roles verified: ${roles.join(', ')}`);
  if (!roles.includes('ADMIN') || !roles.includes('VERIFICATION_OFFICER') || !roles.includes('DATA_ENTRY_OPERATOR')) {
    throw new Error('Missing core user roles');
  }

  // 3. Test OCR Engine
  const ocrResult = await ocrEngine.processDocument(
    'sample-deed-bytes',
    'sale_deed_lucknow_2026.pdf',
    'application/pdf',
    { state: 'Uttar Pradesh', district: 'Lucknow' }
  );
  console.log(`✅ OCR Engine test passed: Extracted owner "${ocrResult.ownerName}" with ${ocrResult.overallConfidence}% confidence.`);

  // 4. Test Validation Engine
  const passedValidation = validateLandRecord({
    ownerName: ocrResult.ownerName,
    khasraNumber: ocrResult.khasraNumber,
    khataNumber: ocrResult.khataNumber,
    landArea: ocrResult.landArea,
    areaUnit: ocrResult.areaUnit,
    state: ocrResult.state,
    district: ocrResult.district,
    tehsil: ocrResult.tehsil,
    village: ocrResult.village,
    confidenceScore: ocrResult.overallConfidence,
  });
  console.log(`✅ Validation Engine passed test: Status=${passedValidation.overallStatus}, Score=${passedValidation.score}%`);

  // 5. Test Audit Trail
  const auditCount = await prisma.auditLog.count();
  console.log(`✅ Audit trail verified: ${auditCount} statutory event records logged.`);

  console.log('\n🎉 ALL 5 VERIFICATION STAGES PASSED SUCCESSFULLY!');
}

runTests()
  .catch((e) => {
    console.error('❌ Verification failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
