import { AnalysisResult, AnalyticsSummary, ModalityClassificationResult, PatientInfo, MedicalReport } from '../types';

export const apiClient = {
  async checkHealth() {
    const res = await fetch('/api/health');
    return res.json();
  },

  async classifyInput(text: string, filename?: string): Promise<ModalityClassificationResult> {
    try {
      const res = await fetch('/api/classify-input', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, filename })
      });
      if (!res.ok) throw new Error('Classification failed');
      return await res.json();
    } catch (e) {
      console.warn('classifyInput fallback', e);
      return {
        detectedModality: 'unknown',
        confidence: 0,
        details: 'Input modality could not be determined.',
        suggestedAction: 'Upload a brain MRI for analysis.'
      };
    }
  },

  async analyzeBrainMri(imageName: string, imageUrl: string, targetCategory?: string): Promise<AnalysisResult | any> {
    const res = await fetch('/api/analyze/brain-mri', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageName, imageUrl, targetCategory })
    });
    
    const data = await res.json();
    if (res.status === 422 || data.status === 'rejected') {
      return {
        ...data,
        status: 'rejected'
      };
    }
    if (!res.ok) {
      throw new Error(data.error || `Inference engine returned HTTP ${res.status}`);
    }
    return data;
  },

  async validateMriOnly(imageName: string, imageUrl: string, targetCategory?: string) {
    const res = await fetch('/api/validate-mri', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageName, imageUrl, targetCategory })
    });
    return res.json();
  },

  async generateReport(patientInfo: PatientInfo, analysisResult: AnalysisResult): Promise<MedicalReport> {
    const res = await fetch('/api/generate-report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ patientInfo, analysisResult })
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || `Report generation failed with HTTP ${res.status}`);
    }
    return data;
  },

  async getAnalytics(): Promise<AnalyticsSummary> {
    const res = await fetch('/api/analytics');
    if (!res.ok) throw new Error('Failed to load analytics');
    return res.json();
  },

  async getHistory() {
    const res = await fetch('/api/history');
    if (!res.ok) throw new Error('Failed to load history');
    return res.json();
  }
};
