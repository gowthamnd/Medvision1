import { RetrievedEvidence } from '../types';

export interface SampleScan {
  id: string;
  name: string;
  modality: 'brain_mri';
  category: string;
  description: string;
  svgDataUrl: string;
  groundTruth: string;
  expectedStage1?: 'pass' | 'reject';
  scenarioNumber?: number;
  scenarioType?: 'valid_mri' | 'non_mri_rejection';
}

function generatePhotographSvg(): string {
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500" width="500" height="500">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#38bdf8"/>
        <stop offset="60%" stop-color="#bae6fd"/>
      </linearGradient>
      <linearGradient id="mountains" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#64748b"/>
        <stop offset="100%" stop-color="#334155"/>
      </linearGradient>
      <linearGradient id="grass" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#22c55e"/>
        <stop offset="100%" stop-color="#15803d"/>
      </linearGradient>
    </defs>
    <!-- Sky & Sun -->
    <rect width="500" height="300" fill="url(#sky)"/>
    <circle cx="380" cy="90" r="45" fill="#facc15"/>
    <circle cx="380" cy="90" r="55" fill="#fef08a" opacity="0.4"/>
    <!-- Mountain ranges -->
    <polygon points="40,300 180,120 320,300" fill="url(#mountains)"/>
    <polygon points="120,120 180,120 220,170 140,170" fill="#ffffff" opacity="0.9"/>
    <polygon points="200,300 350,150 480,300" fill="#475569"/>
    <!-- Green hills -->
    <rect y="280" width="500" height="220" fill="url(#grass)"/>
    <path d="M 0,300 Q 150,260 300,310 T 500,290 L 500,500 L 0,500 Z" fill="#16a34a"/>
    <!-- Banner -->
    <rect x="20" y="20" width="220" height="32" rx="6" fill="#000000" opacity="0.6"/>
    <text x="30" y="42" fill="#ffffff" font-family="sans-serif" font-size="13" font-weight="bold">PHOTO: Sunny Mountain Field</text>
  </svg>
  `;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function generateInternetImageSvg(): string {
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500" width="500" height="500">
    <rect width="500" height="500" fill="#e2e8f0"/>
    <!-- Road -->
    <rect y="320" width="500" height="180" fill="#334155"/>
    <line x1="0" y1="410" x2="500" y2="410" stroke="#facc15" stroke-width="6" stroke-dasharray="25,20"/>
    <!-- Red Sports Car Body -->
    <path d="M 70 320 Q 90 270 150 260 L 220 220 L 330 220 L 410 270 L 450 320 Z" fill="#ef4444"/>
    <!-- Car Cabin / Windows -->
    <path d="M 170 255 L 225 228 L 320 228 L 350 255 Z" fill="#0f172a"/>
    <!-- Headlights & Chrome -->
    <polygon points="440,300 450,300 445,315" fill="#fef08a"/>
    <!-- Wheels -->
    <circle cx="150" cy="330" r="38" fill="#0f172a"/>
    <circle cx="150" cy="330" r="20" fill="#94a3b8"/>
    <circle cx="370" cy="330" r="38" fill="#0f172a"/>
    <circle cx="370" cy="330" r="20" fill="#94a3b8"/>
    <!-- Watermark label -->
    <rect x="20" y="20" width="220" height="32" rx="6" fill="#000000" opacity="0.6"/>
    <text x="30" y="42" fill="#ffffff" font-family="sans-serif" font-size="13" font-weight="bold">WEB: Sports Coupe Vehicle</text>
  </svg>
  `;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function generateScreenshotSvg(): string {
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500" width="500" height="500">
    <rect width="500" height="500" fill="#1e1e1e"/>
    <!-- Window Titlebar -->
    <rect width="500" height="36" fill="#2d2d2d"/>
    <circle cx="20" cy="18" r="6" fill="#ff5f56"/>
    <circle cx="38" cy="18" r="6" fill="#ffbd2e"/>
    <circle cx="56" cy="18" r="6" fill="#27c93f"/>
    <text x="80" y="22" fill="#cccccc" font-family="monospace" font-size="12">VS Code - App.tsx [Screenshot]</text>
    <!-- Sidebar -->
    <rect y="36" width="90" height="464" fill="#252526"/>
    <rect x="10" y="55" width="70" height="12" rx="3" fill="#383838"/>
    <rect x="10" y="75" width="55" height="12" rx="3" fill="#383838"/>
    <rect x="10" y="95" width="65" height="12" rx="3" fill="#383838"/>
    <!-- Code lines -->
    <text x="110" y="70" fill="#569cd6" font-family="monospace" font-size="13">import</text>
    <text x="165" y="70" fill="#9cdcfe" font-family="monospace" font-size="13">React</text>
    <text x="215" y="70" fill="#569cd6" font-family="monospace" font-size="13">from</text>
    <text x="255" y="70" fill="#ce9178" font-family="monospace" font-size="13">'react';</text>
    <text x="110" y="100" fill="#4fc1ff" font-family="monospace" font-size="13">const</text>
    <text x="160" y="100" fill="#dcdcaa" font-family="monospace" font-size="13">Dashboard</text>
    <text x="245" y="100" fill="#d4d4d4" font-family="monospace" font-size="13">= () =&gt; {</text>
    <text x="130" y="130" fill="#c586c0" font-family="monospace" font-size="13">return</text>
    <text x="185" y="130" fill="#808080" font-family="monospace" font-size="13">&lt;</text>
    <text x="195" y="130" fill="#4ec9b0" font-family="monospace" font-size="13">div</text>
    <text x="225" y="130" fill="#9cdcfe" font-family="monospace" font-size="13">className</text>
    <text x="300" y="130" fill="#d4d4d4" font-family="monospace" font-size="13">=</text>
    <text x="310" y="130" fill="#ce9178" font-family="monospace" font-size="13">"p-6"</text>
    <text x="350" y="130" fill="#808080" font-family="monospace" font-size="13">&gt;;</text>
    <text x="110" y="160" fill="#d4d4d4" font-family="monospace" font-size="13">};</text>
    <!-- Line numbers -->
    <text x="96" y="70" fill="#858585" font-family="monospace" font-size="11" text-anchor="end">1</text>
    <text x="96" y="100" fill="#858585" font-family="monospace" font-size="11" text-anchor="end">2</text>
    <text x="96" y="130" fill="#858585" font-family="monospace" font-size="11" text-anchor="end">3</text>
    <text x="96" y="160" fill="#858585" font-family="monospace" font-size="11" text-anchor="end">4</text>
  </svg>
  `;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function generateDocumentSvg(): string {
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500" width="500" height="500">
    <!-- Paper background -->
    <rect width="500" height="500" fill="#f8fafc"/>
    <rect x="40" y="30" width="420" height="440" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
    <!-- Document Header -->
    <rect x="70" y="60" width="140" height="24" fill="#0284c7" rx="4"/>
    <text x="78" y="76" fill="#ffffff" font-family="sans-serif" font-size="12" font-weight="bold">INVOICE &amp; REPORT</text>
    <text x="310" y="75" fill="#64748b" font-family="sans-serif" font-size="11">DATE: 2026-09-04</text>
    <line x1="70" y1="100" x2="430" y2="100" stroke="#e2e8f0" stroke-width="2"/>
    <!-- Text Lines Simulation -->
    <rect x="70" y="125" width="280" height="10" rx="2" fill="#334155"/>
    <rect x="70" y="145" width="340" height="8" rx="2" fill="#94a3b8"/>
    <rect x="70" y="162" width="320" height="8" rx="2" fill="#94a3b8"/>
    <rect x="70" y="179" width="290" height="8" rx="2" fill="#94a3b8"/>
    <!-- Table Mockup -->
    <rect x="70" y="210" width="360" height="120" rx="4" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1"/>
    <line x1="70" y1="240" x2="430" y2="240" stroke="#cbd5e1" stroke-width="1"/>
    <line x1="70" y1="270" x2="430" y2="270" stroke="#cbd5e1" stroke-width="1"/>
    <line x1="70" y1="300" x2="430" y2="300" stroke="#cbd5e1" stroke-width="1"/>
    <text x="85" y="230" fill="#475569" font-family="sans-serif" font-size="11" font-weight="bold">Description</text>
    <text x="360" y="230" fill="#475569" font-family="sans-serif" font-size="11" font-weight="bold">Amount</text>
    <!-- Barcode at footer -->
    <rect x="70" y="370" width="160" height="35" fill="#0f172a"/>
    <text x="70" y="425" fill="#64748b" font-family="monospace" font-size="10">REF: DOC-99214-BILLING</text>
  </svg>
  `;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function generateCorruptedSvg(): string {
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500" width="500" height="500">
    <rect width="500" height="500" fill="#000000"/>
    <!-- Glitch / Static Blocks -->
    <rect x="20" y="40" width="460" height="50" fill="#00ffcc" opacity="0.7"/>
    <rect x="60" y="120" width="380" height="30" fill="#ff0055" opacity="0.6"/>
    <rect x="10" y="180" width="480" height="90" fill="#ffffff" opacity="0.2"/>
    <rect x="40" y="310" width="420" height="40" fill="#ffe600" opacity="0.5"/>
    <rect x="100" y="390" width="300" height="70" fill="#7700ff" opacity="0.8"/>
    <!-- Corrupted Static Warning -->
    <rect x="80" y="220" width="340" height="60" rx="8" fill="#111827" stroke="#ef4444" stroke-width="2"/>
    <text x="250" y="248" fill="#ef4444" font-family="monospace" font-size="14" font-weight="bold" text-anchor="middle">⚠ CORRUPTED_STREAM_PAYLOAD</text>
    <text x="250" y="266" fill="#9ca3af" font-family="monospace" font-size="11" text-anchor="middle">CRC32 Checksum Mismatch [0xDEADBEEF]</text>
  </svg>
  `;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// Generate high-contrast procedural SVG medical imaging representations
function generateBrainMriSvg(type: 'pituitary' | 'glioma' | 'meningioma' | 'normal'): string {
  let lesionSvg = '';
  
  if (type === 'pituitary') {
    // Sellar / pituitary lesion at skull base
    lesionSvg = `
      <!-- Pituitary Sellar Region Mass -->
      <ellipse cx="250" cy="275" rx="22" ry="18" fill="#ffffff" opacity="0.9" filter="url(#glow)"/>
      <ellipse cx="250" cy="275" rx="14" ry="11" fill="#f1f5f9" opacity="0.95"/>
      <!-- Sella Turcica contour -->
      <path d="M 220 295 Q 250 310 280 295" stroke="#94a3b8" stroke-width="3" fill="none" opacity="0.7"/>
      <!-- Sphenoid Sinus -->
      <path d="M 230 320 Q 250 335 270 320 Z" fill="#090d16" stroke="#475569" stroke-width="1.5"/>
    `;
  } else if (type === 'glioma') {
    // Infiltrative parenchymal hemispheric mass with necrotic core and edema
    lesionSvg = `
      <!-- Infiltrative Peritumoral Edema -->
      <ellipse cx="185" cy="180" rx="48" ry="42" fill="#64748b" opacity="0.45" filter="url(#blur)"/>
      <!-- Hyperintense Glioma Mass -->
      <path d="M 160 170 Q 185 140 215 165 Q 230 195 200 215 Q 165 210 160 170 Z" fill="#ffffff" opacity="0.88" filter="url(#glow)"/>
      <!-- Heterogeneous Necrotic Center -->
      <ellipse cx="190" cy="180" rx="14" ry="12" fill="#1e293b" opacity="0.8"/>
      <!-- Mass effect on lateral ventricle -->
      <path d="M 225 170 Q 240 195 235 220" stroke="#0f172a" stroke-width="6" stroke-linecap="round" fill="none"/>
    `;
  } else if (type === 'meningioma') {
    // Extra-axial dural based lesion with broad dural tail
    lesionSvg = `
      <!-- Extra-axial Dura attachment & Broad Dural Tail -->
      <path d="M 125 150 Q 130 220 145 260" stroke="#f8fafc" stroke-width="5" fill="none" opacity="0.9"/>
      <!-- Homogeneously Enhancing Meningioma -->
      <ellipse cx="155" cy="205" rx="32" ry="26" fill="#ffffff" opacity="0.95" filter="url(#glow)"/>
      <ellipse cx="155" cy="205" rx="26" ry="20" fill="#e2e8f0" opacity="0.9"/>
      <!-- Brain parenchyma displacement (CSF cleft) -->
      <path d="M 188 185 Q 192 210 185 230" stroke="#0f172a" stroke-width="2" fill="none"/>
    `;
  }

  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500" width="500" height="500">
    <defs>
      <radialGradient id="brainGrad" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#334155" />
        <stop offset="65%" stop-color="#1e293b" />
        <stop offset="85%" stop-color="#0f172a" />
        <stop offset="100%" stop-color="#020617" />
      </radialGradient>
      <radialGradient id="parenchyma" cx="50%" cy="45%" r="45%">
        <stop offset="0%" stop-color="#64748b" stop-opacity="0.75" />
        <stop offset="70%" stop-color="#475569" stop-opacity="0.6" />
        <stop offset="100%" stop-color="#1e293b" stop-opacity="0.3" />
      </radialGradient>
      <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="3" result="blur" />
        <feComposite in="SourceGraphic" in2="blur" operator="over" />
      </filter>
      <filter id="blur">
        <feGaussianBlur stdDeviation="8" />
      </filter>
    </defs>
    <!-- MRI Background -->
    <rect width="500" height="500" fill="#050811" />
    <!-- Outer Calvarium (Skull Vault) -->
    <ellipse cx="250" cy="245" rx="190" ry="215" fill="url(#brainGrad)" stroke="#cbd5e1" stroke-width="3" stroke-opacity="0.85" />
    <ellipse cx="250" cy="245" rx="180" ry="205" fill="#090d16" stroke="#475569" stroke-width="2" />
    
    <!-- Brain Parenchyma (Cerebral Hemispheres) -->
    <ellipse cx="250" cy="240" rx="165" ry="185" fill="url(#parenchyma)" />
    
    <!-- Interhemispheric Falx Cerebri -->
    <line x1="250" y1="65" x2="250" y2="425" stroke="#090d16" stroke-width="4" opacity="0.85" />
    
    <!-- Gyri & Sulci Patterns -->
    <path d="M 120 140 Q 150 160 170 140 Q 200 120 220 150" stroke="#1e293b" stroke-width="2.5" fill="none" opacity="0.8"/>
    <path d="M 110 210 Q 140 230 180 200 Q 210 220 230 200" stroke="#1e293b" stroke-width="2.5" fill="none" opacity="0.8"/>
    <path d="M 380 140 Q 350 160 330 140 Q 300 120 280 150" stroke="#1e293b" stroke-width="2.5" fill="none" opacity="0.8"/>
    <path d="M 390 210 Q 360 230 320 200 Q 290 220 270 200" stroke="#1e293b" stroke-width="2.5" fill="none" opacity="0.8"/>
    <path d="M 130 310 Q 170 330 200 300 Q 220 320 240 310" stroke="#1e293b" stroke-width="2.5" fill="none" opacity="0.8"/>
    <path d="M 370 310 Q 330 330 300 300 Q 280 320 260 310" stroke="#1e293b" stroke-width="2.5" fill="none" opacity="0.8"/>

    <!-- Lateral Ventricles (CSF - Hypointense on T1) -->
    <path d="M 235 180 C 235 220 215 250 225 270 C 235 255 242 225 240 180 Z" fill="#04060b" />
    <path d="M 265 180 C 265 220 285 250 275 270 C 265 255 258 225 260 180 Z" fill="#04060b" />
    <!-- Third Ventricle -->
    <ellipse cx="250" cy="245" rx="3.5" ry="18" fill="#04060b" />

    <!-- Specific Pathology Lesion Layer -->
    ${lesionSvg}

    <!-- Medical Annotation Overlay -->
    <text x="24" y="36" fill="#38bdf8" font-family="monospace" font-size="12" font-weight="bold">MEDVISION MR T1-SE AX</text>
    <text x="24" y="54" fill="#64748b" font-family="monospace" font-size="11">TE: 14ms TR: 520ms</text>
    <text x="24" y="70" fill="#64748b" font-family="monospace" font-size="11">FOV: 224x224 SL: 3.0mm</text>
    <text x="440" y="36" fill="#38bdf8" font-family="monospace" font-size="12" font-weight="bold">R</text>
    <text x="440" y="470" fill="#38bdf8" font-family="monospace" font-size="12" font-weight="bold">P</text>
  </svg>
  `;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const SAMPLE_SCANS: SampleScan[] = [
  // --- SCENARIOS 1-4: VALID BRAIN MRIS (Pass Stage 1, Classified by Stage 2) ---
  {
    id: 'sample-glioma',
    name: 'scenario_1_glioma_axial_mri.jpg',
    modality: 'brain_mri',
    scenarioNumber: 1,
    scenarioType: 'valid_mri',
    category: 'Scenario 1: Valid Brain MRI (Glioma)',
    description: 'Axial T1 contrast MRI showing infiltrative intra-axial lesion with necrotic core and mass effect.',
    svgDataUrl: generateBrainMriSvg('glioma'),
    groundTruth: 'Glioma',
    expectedStage1: 'pass'
  },
  {
    id: 'sample-meningioma',
    name: 'scenario_2_meningioma_sagittal_mri.jpg',
    modality: 'brain_mri',
    scenarioNumber: 2,
    scenarioType: 'valid_mri',
    category: 'Scenario 2: Valid Brain MRI (Meningioma)',
    description: 'Well-circumscribed extra-axial dural-based mass displaying broad dural tail sign.',
    svgDataUrl: generateBrainMriSvg('meningioma'),
    groundTruth: 'Meningioma',
    expectedStage1: 'pass'
  },
  {
    id: 'sample-pituitary',
    name: 'scenario_3_pituitary_tumor_sagittal_mri.jpg',
    modality: 'brain_mri',
    scenarioNumber: 3,
    scenarioType: 'valid_mri',
    category: 'Scenario 3: Valid Brain MRI (Pituitary Tumor)',
    description: 'Sagittal T1-weighted neuro-imaging demonstrating sellar/suprasellar mass with optic chiasm abutment.',
    svgDataUrl: generateBrainMriSvg('pituitary'),
    groundTruth: 'Pituitary Tumor',
    expectedStage1: 'pass'
  },
  {
    id: 'sample-normal-brain',
    name: 'scenario_4_normal_cranial_mri.jpg',
    modality: 'brain_mri',
    scenarioNumber: 4,
    scenarioType: 'valid_mri',
    category: 'Scenario 4: Valid Brain MRI (No Tumor)',
    description: 'Symmetric ventricular system, normal cortical sulcation, and absence of focal mass lesions.',
    svgDataUrl: generateBrainMriSvg('normal'),
    groundTruth: 'No Tumor',
    expectedStage1: 'pass'
  },

  // --- SCENARIOS 5-9: NON-MRI / UNRELATED IMAGES (Must be REJECTED at Stage 1 Gatekeeper) ---
  {
    id: 'sample-photograph',
    name: 'scenario_5_normal_photograph.jpg',
    modality: 'brain_mri',
    scenarioNumber: 5,
    scenarioType: 'non_mri_rejection',
    category: 'Scenario 5: Normal Photograph',
    description: 'Natural outdoor landscape photo with high color variance and non-medical geometry. (Must be REJECTED)',
    svgDataUrl: generatePhotographSvg(),
    groundTruth: 'reject',
    expectedStage1: 'reject'
  },
  {
    id: 'sample-internet',
    name: 'scenario_6_random_internet_image_car.jpg',
    modality: 'brain_mri',
    scenarioNumber: 6,
    scenarioType: 'non_mri_rejection',
    category: 'Scenario 6: Random Internet Image',
    description: 'Photograph of sports vehicle downloaded from the web. (Must be REJECTED)',
    svgDataUrl: generateInternetImageSvg(),
    groundTruth: 'reject',
    expectedStage1: 'reject'
  },
  {
    id: 'sample-screenshot',
    name: 'scenario_7_screenshot_ide_window.png',
    modality: 'brain_mri',
    scenarioNumber: 7,
    scenarioType: 'non_mri_rejection',
    category: 'Scenario 7: Software Screenshot',
    description: 'Operating system screen capture showing application code editor and UI controls. (Must be REJECTED)',
    svgDataUrl: generateScreenshotSvg(),
    groundTruth: 'reject',
    expectedStage1: 'reject'
  },
  {
    id: 'sample-document',
    name: 'scenario_8_document_text_invoice.png',
    modality: 'brain_mri',
    scenarioNumber: 8,
    scenarioType: 'non_mri_rejection',
    category: 'Scenario 8: Document / Text Image',
    description: 'Printed paper document with high-contrast text lines and invoice table. (Must be REJECTED)',
    svgDataUrl: generateDocumentSvg(),
    groundTruth: 'reject',
    expectedStage1: 'reject'
  },
  {
    id: 'sample-corrupted',
    name: 'scenario_9_corrupted_payload.jpg',
    modality: 'brain_mri',
    scenarioNumber: 9,
    scenarioType: 'non_mri_rejection',
    category: 'Scenario 9: Corrupted Image File',
    description: 'Invalid image stream with corrupted headers and mismatched checksums. (Must be REJECTED)',
    svgDataUrl: generateCorruptedSvg(),
    groundTruth: 'reject',
    expectedStage1: 'reject'
  },

];

export const MEDICAL_KNOWLEDGE_BASE: RetrievedEvidence[] = [
  {
    id: 'ref-who-cns5-glioma',
    source: 'WHO Classification of Tumours of the CNS (5th Ed.)',
    title: 'Molecular & Radiographic Signatures of Diffuse Gliomas',
    category: 'Neuro-Oncology',
    similarityScore: 0.94,
    section: 'Section 3.2 - Astrocytoma & Glioblastoma Imaging Biomarkers',
    snippet: 'Adult-type diffuse gliomas frequently exhibit heterogeneous signal intensity on T1-weighted MRI, pronounced T2/FLAIR hyperintensity reflecting both cytogenic infiltration and vasogenic edema. Contrast enhancement typically corresponds to neo-vascular disruption of the blood-brain barrier.'
  },
  {
    id: 'ref-meningioma-radiology',
    source: 'Journal of Neuro-Oncology & Neuroradiology Guidelines',
    title: 'Differential Diagnosis of Dural-Based Extra-Axial Neoplasms',
    category: 'Neuroradiology',
    similarityScore: 0.91,
    section: 'Clinical Protocol 14B - Extra-axial Dural Tail Dynamics',
    snippet: 'Meningiomas present as circumscribed, extra-axial masses displaying homogeneous contrast enhancement. The pathognomonic "dural tail" sign represents reactive dural thickening adjacent to the tumor margin. Calcifications and hyperostosis of adjacent calvarium are observed in ~25% of cases.'
  },
  {
    id: 'ref-pituitary-endocrinology',
    source: 'Endocrine Society Clinical Practice Guidelines on Sellar Masses',
    title: 'Macroadenoma Morphology and Optic Chiasm Decompression Criteria',
    category: 'Endocrine Oncology',
    similarityScore: 0.95,
    section: 'Paragraph 4.1 - Micro vs. Macro Sellar Expansions',
    snippet: 'Pituitary adenomas originate within the sella turcica. When lesion diameter exceeds 10mm (macroadenoma), cranial extension frequently causes suprasellar displacement and compressive mass effect upon the optic chiasm, leading to bitemporal hemianopsia.'
  },
  {
    id: 'ref-normal-mri-anatomy',
    source: 'Atlas of Functional Neuroanatomy & Clinical MRI Reference',
    title: 'Standard Ventricular Symmetry and Parenchymal Baseline Constants',
    category: 'Anatomical Baseline',
    similarityScore: 0.88,
    section: 'Chapter 2 - Baseline Metrics for Automated CNS Triage',
    snippet: 'Healthy cerebral architecture demonstrates bilateral symmetry across the interhemispheric fissure, patent Sylvian fissures, non-displaced third and fourth ventricles, and uniform gray-white matter junction differentiation without abnormal focal susceptibility.'
  },
];
