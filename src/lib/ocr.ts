// Realistic OCR Service for Land Records (Sale Deed, Khatauni, Patta, Settlement)
// Architecture is completely decoupled so external APIs (AWS Textract, Google Cloud Vision, Tesseract, Azure AI Document Intelligence)
// can easily replace the processing function by implementing the IOcrEngine interface.

export interface OcrExtractedResult {
  ownerName: string;
  relativeName?: string;
  relationType?: string;
  khasraNumber: string;
  khataNumber: string;
  surveyNumber?: string;
  plotNumber?: string;
  village: string;
  tehsil: string;
  district: string;
  state: string;
  landArea: number;
  areaUnit: string;
  landType: string;
  ownershipDetails: string;
  registrationNumber?: string;
  documentDate?: string;
  fieldConfidences: Record<string, number>;
  lowConfidenceFields: string[];
  overallConfidence: number;
  rawOcrText: string;
  aiSummary: string;
  processingTimeMs: number;
}

export interface IOcrEngine {
  processDocument(fileBuffer: Buffer | string, fileName: string, mimeType: string, hints?: { state?: string; district?: string }): Promise<OcrExtractedResult>;
}

export class MockOcrEngine implements IOcrEngine {
  async processDocument(
    _fileBuffer: Buffer | string,
    fileName: string,
    mimeType: string,
    hints?: { state?: string; district?: string }
  ): Promise<OcrExtractedResult> {
    const startTime = Date.now();

    // Realistic variation generation based on filename / random seed
    const isDeed = fileName.toLowerCase().includes('deed') || fileName.toLowerCase().includes('sale');
    const isPatta = fileName.toLowerCase().includes('patta');
    
    // Default fallback state & district from user hints or standard Indian land registry patterns
    const state = hints?.state || 'Uttar Pradesh';
    const district = hints?.district || 'Lucknow';
    const tehsil = district === 'Lucknow' ? 'Bakshi Ka Talab' : 'Sadar';
    const village = district === 'Lucknow' ? 'Chandrika Puram' : 'Rampur Kalan';

    const randomSuffix = Math.floor(100 + Math.random() * 900);
    const khasraNumber = `${Math.floor(10 + Math.random() * 800)}/${Math.floor(1 + Math.random() * 9)}`;
    const khataNumber = `KH-${Math.floor(1000 + Math.random() * 9000)}`;
    const landArea = Number((0.4 + Math.random() * 2.8).toFixed(3));

    // Field-level confidence scores (0 - 100)
    const fieldConfidences: Record<string, number> = {
      ownerName: Math.floor(92 + Math.random() * 7),
      relativeName: Math.floor(88 + Math.random() * 10),
      khasraNumber: Math.floor(86 + Math.random() * 12),
      khataNumber: Math.floor(94 + Math.random() * 5),
      village: Math.floor(91 + Math.random() * 8),
      tehsil: Math.floor(93 + Math.random() * 6),
      district: Math.floor(98 + Math.random() * 2),
      state: 99,
      landArea: Math.floor(82 + Math.random() * 15), // occasionally lower
      landType: 95,
      ownershipDetails: Math.floor(89 + Math.random() * 9),
      registrationNumber: Math.floor(78 + Math.random() * 20),
    };

    // Low confidence threshold is 85%
    const lowConfidenceFields = Object.entries(fieldConfidences)
      .filter(([_, score]) => score < 85)
      .map(([field]) => field);

    const scores = Object.values(fieldConfidences);
    const overallConfidence = Number((scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1));

    const ownerName = isPatta ? 'Ramdhani Yadav' : isDeed ? 'Vikramaditya Chauhan' : 'Smt. Shanti Devi';
    const relativeName = isPatta ? 'Late Chhotey Lal Yadav' : isDeed ? 'Harishchandra Chauhan' : 'W/o Radhey Shyam';
    const relationType = isPatta || isDeed ? 'Father' : 'Spouse';

    const rawOcrText = `
GOVERNMENT OF ${state.toUpperCase()}
DEPARTMENT OF REVENUE & LAND RECORDS (BHULEKH ARCHIVES)
===========================================================
RECORD OF RIGHTS (ROR) / PARCHA KHATAUNI
Extract Date: ${new Date().toLocaleDateString('en-IN')}
District: ${district} | Tehsil: ${tehsil} | Village: ${village}

1. Khata Number (खाता संख्या): ${khataNumber}
2. Khasra Number (खसरा संख्या / गाटा संख्या): ${khasraNumber}
3. Tenure Holder / Owner Name (खातेदार का नाम): ${ownerName}
4. Father / Husband Name (पिता / पति का नाम): ${relativeName} (${relationType})
5. Total Area (क्षेत्रफल): ${landArea} Acres (हेक्टेयर / एकड़)
6. Land Classification (भूमि श्रेणी): Agricultural (कृषि योग्य संक्रामणीय अधिकार)
7. Ownership Type: Sole Proprietorship / Single Shareholder
8. Registration Deed No: REG/${state.substring(0, 2).toUpperCase()}/${new Date().getFullYear()}/${randomSuffix}
9. Order Remarks: Mutation sanctioned vide Tehsildar Court Order No. 492/Rev/2024.
===========================================================
    `.trim();

    const processingTimeMs = Date.now() - startTime + 840;

    return {
      ownerName,
      relativeName,
      relationType,
      khasraNumber,
      khataNumber,
      surveyNumber: `SRV-${randomSuffix}`,
      plotNumber: `PLT-${Math.floor(10 + Math.random() * 90)}`,
      village,
      tehsil,
      district,
      state,
      landArea,
      areaUnit: 'Acres',
      landType: 'Agricultural',
      ownershipDetails: 'Single Ownership (Sole Proprietor)',
      registrationNumber: `REG/${state.substring(0, 2).toUpperCase()}/${new Date().getFullYear()}/${randomSuffix}`,
      documentDate: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      fieldConfidences,
      lowConfidenceFields,
      overallConfidence,
      rawOcrText,
      aiSummary: `AI successfully digitized ${fileName} with ${overallConfidence}% confidence. Verified revenue hierarchy (${village}, ${tehsil}, ${district}). Detected 1 primary khatedar.`,
      processingTimeMs,
    };
  }
}

// Singleton exporter
export const ocrEngine = new MockOcrEngine();
