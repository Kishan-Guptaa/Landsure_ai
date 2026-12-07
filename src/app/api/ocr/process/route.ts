import { NextResponse } from 'next/server';
import { ocrEngine } from '@/lib/ocr';
import { validateLandRecord } from '@/lib/validation';
import { getSession } from '@/lib/auth';

// POST: Simulate or Process Document with OCR Engine
export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const state = (formData.get('state') as string) || 'Uttar Pradesh';
    const district = (formData.get('district') as string) || 'Lucknow';
    const tehsil = (formData.get('tehsil') as string) || 'Bakshi Ka Talab';
    const village = (formData.get('village') as string) || 'Chandrika Puram';
    const documentType = (formData.get('documentType') as string) || 'KHASRA_KHATAUNI';

    const fileName = file ? file.name : 'scanned_land_record_2026.pdf';
    const mimeType = file ? file.type : 'application/pdf';

    // Process using decoupled OCR service
    const extracted = await ocrEngine.processDocument(
      file ? await file.text() : '',
      fileName,
      mimeType,
      { state, district }
    );

    // Run automated validation immediately on extracted data
    const validation = validateLandRecord({
      ownerName: extracted.ownerName,
      khasraNumber: extracted.khasraNumber,
      khataNumber: extracted.khataNumber,
      landArea: extracted.landArea,
      areaUnit: extracted.areaUnit,
      state: extracted.state,
      district: extracted.district,
      tehsil: extracted.tehsil,
      village: extracted.village,
      confidenceScore: extracted.overallConfidence,
      lowConfidenceFields: extracted.lowConfidenceFields,
    });

    return NextResponse.json({
      success: true,
      extracted,
      validation,
      metadata: {
        fileName,
        fileSize: file ? file.size : 1248000,
        fileType: mimeType,
        documentType,
        state,
        district,
        tehsil,
        village,
      },
    });
  } catch (error: any) {
    console.error('OCR processing endpoint error:', error);
    return NextResponse.json({ error: 'Failed to process document with OCR engine' }, { status: 500 });
  }
}
