export type Modality = 'brain_mri';

export type BrainTumorClass = 'No Tumor' | 'Glioma' | 'Meningioma' | 'Pituitary Tumor';

export interface PatientInfo {
  patientName: string;
  age: string;
  gender: string;
  doctorName: string;
  hospitalName: string;
  referralNote?: string;
}

export interface MedicalReport {
  patientInfo: PatientInfo;
  scanDetails: {
    modality: string;
    modelUsed: string;
    scanDate: string;
    reportDate: string;
    scanId: string;
    resolution: string;
  };
  diagnosis: {
    classification: string;
    confidence: number;
    conditionDetected: boolean;
    probabilities: Record<string, number>;
  };
  clinicalFindings: string;
  recommendations: string;
  disclaimer: string;
  generatedAt: string;
}

export interface Stage1Validation {
  passed: boolean;
  mriConfidence: number;
  rejectionReason?: string;
  stage: 'stage1_mri_validation';
  checks: {
    cranialVaultStructure: boolean;
    grayscaleSpectrum: boolean;
    darkBackgroundMargin: boolean;
  };
}

export interface RejectionResult {
  status: 'rejected';
  error: string;
  stage: 'stage1_mri_validation' | 'integrity_check';
  isBrainMri: false;
  mriValidationConfidence: number;
  rejectionReason: string;
  details?: string;
}

export interface TumorRegion {
  x: number; // center x (0-100%)
  y: number; // center y (0-100%)
  radius: number; // radius in percentage (5-30%)
  bbox?: [number, number, number, number]; // [ymin, xmin, ymax, xmax] in %
  label: string;
  intensity: number;
  colorPalette?: string[];
}

export interface GradCamData {
  layerName: string;
  targetClass: string;
  heatmapMatrix?: number[][]; // normalized 0-1 values for fine canvas rendering
  focalCoordinates?: { x: number; y: number; intensity: number; label: string }[];
  attributionNote: string;
  resolution: string;
}

export interface AnomalyIssue {
  type: string;
  severity: 'low' | 'medium' | 'high';
  description: string;
  recommendation: string;
}

export interface AnomalyReport {
  hasAnomaly: boolean;
  overallScore: number; // 0 (clean) to 100 (critical anomaly)
  snrDb: number; // Signal to Noise Ratio in decibels
  motionBlurIndex: number; // 0.0 - 1.0
  sliceConsistencyScore: number; // 0 - 100
  phiDetected: boolean;
  phiRedacted: boolean;
  privacyStandardsPassed: boolean;
  issues: AnomalyIssue[];
  timestamp: string;
}

export interface RetrievedEvidence {
  id: string;
  source: string;
  title: string;
  category: string;
  similarityScore: number;
  snippet: string;
  section: string;
}

export interface RagExplanation {
  aiModelResult: string;
  visualAttribution: string;
  curatedEvidence: string;
  clinicalLimitations: string;
  rawText?: string;
  modelUsed: string;
}

export interface AnalysisResult {
  id: string;
  timestamp: string;
  modality: Modality;
  imageName: string;
  imageUrl: string;
  predictedClass: string;
  confidence: number;
  tumorDetected: boolean;
  probabilities: Record<string, number>;
  gradCam: GradCamData;
  anomalyReport: AnomalyReport;
  retrievedEvidence: RetrievedEvidence[];
  ragExplanation: RagExplanation;
  inferenceTimeMs: number;
  modelArchitecture: string;
  inputResolution: string;
  patientPseudoId: string;
  status?: 'success' | 'uncertain' | 'rejected';
  stage1Validation?: Stage1Validation;
  uncertaintyMessage?: string;
  tumorRegion?: TumorRegion;
  medicalReport?: MedicalReport;
  isNonMri?: boolean;
  nonMriSummary?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'radiologist' | 'researcher' | 'oncologist' | 'student';
  institution: string;
  avatarUrl?: string;
}

export interface LearnedPreferences {
  darkPreferenceScore: number; // 0.0 (strictly light) to 1.0 (strictly dark)
  preferredModality: Modality;
  totalInteractions: number;
  lastTrainedAt: string;
  modelConfidence: number; // 0-100%
  featureWeights: {
    timeOfDayWeight: number;
    ambientContrastWeight: number;
    modalityFrequencyWeight: number;
    inspectionDurationWeight: number;
  };
  adaptiveRecommendation: 'light' | 'dark' | 'system';
}

export interface UserPreferences {
  themeMode: 'light' | 'dark' | 'adaptive';
  effectiveTheme: 'light' | 'dark';
  autoDetectModality: boolean;
  highContrastForScans: boolean;
  realtimeAnomalyDetection: boolean;
  strictPrivacySanitization: boolean;
  learnedPreferences: LearnedPreferences;
}

export interface AnalyticsSummary {
  totalScansProcessed: number;
  brainMriScans: number;
  anomaliesFlagged: number;
  privacyComplianceRate: number; // percentage, e.g. 100%
  averageInferenceLatencyMs: number;
  overallAccuracyRate: number;
  classDistribution: {
    'No Tumor': number;
    'Glioma': number;
    'Meningioma': number;
    'Pituitary': number;
  };
  recentScans: AnalysisResult[];
}

export interface ModalityClassificationResult {
  detectedModality: Modality | 'clinical_note' | 'unknown';
  confidence: number;
  details: string;
  suggestedAction: string;
}
