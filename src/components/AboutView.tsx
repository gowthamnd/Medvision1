import React from 'react';
import { BookOpen, GraduationCap, Code2, Network, CheckCircle2, AlertTriangle, ShieldCheck, Cpu, Database } from 'lucide-react';

export const AboutView: React.FC = () => {
  return (
    <div id="about-system-view" className="p-6 max-w-5xl mx-auto space-y-8">
      {/* Top Header */}
      <div>
        <span className="text-[11px] font-bold tracking-wider uppercase text-teal-600 dark:text-teal-400 font-mono">
          ACADEMIC & RESEARCH DOCUMENTATION
        </span>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-0.5">
          Major Project: RAG-Powered Brain Tumor AI System
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Final-Year BE Project Reference, System Architecture & Viva Preparation Guide.
        </p>
      </div>

      {/* Project Abstract Banner */}
      <div className="p-6 md:p-8 rounded-3xl bg-linear-to-br from-slate-900 via-[#0a1a2f] to-slate-900 text-white border border-[#17334d] shadow-lg space-y-4">
        <div className="flex items-center space-x-2 text-teal-400 font-mono text-xs font-bold uppercase tracking-wider">
          <GraduationCap className="w-4 h-4" />
          <span>Final Year Project Thesis Abstract</span>
        </div>
        <h2 className="text-xl md:text-2xl font-black text-white">
          "RAG-Powered AI System with Explainability for the Detection and Classification of Brain Tumor"
        </h2>
        <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
          This system integrates transfer learning with ResNet50 convolutional neural networks for 4-class brain tumor classification (No Tumor, Glioma, Meningioma, Pituitary). To solve the deep learning "black box" dilemma in clinical decision support, the platform implements Gradient-weighted Class Activation Mapping (Grad-CAM) at the final convolutional layer to visualize spatial model attribution. Furthermore, a Retrieval-Augmented Generation (RAG) pipeline couples dense vector similarity search with the Gemini large language model, delivering strictly evidence-grounded, traceable diagnostic explanations substantiated by curated WHO CNS5 and neuro-oncology guidelines.
        </p>
      </div>

      {/* System Architecture Flow Diagram */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
        <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Network className="w-5 h-5 text-teal-500" />
          <span>End-to-End System Pipeline</span>
        </h3>

        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 font-mono text-xs text-slate-700 dark:text-slate-300 overflow-x-auto">
          <pre className="leading-relaxed">
{`USER (MRI Scan)
   │
   ▼
[ Image Validation & Preprocessing (224x224 Normalization) ]
   │
   ▼
[ ResNet50 Convolutional Neural Network (Transfer Learning) ]
   │
   ├──────────────────────────────┬──────────────────────────────┐
   ▼                              ▼                              ▼
Prediction Class           Class Probabilities           Grad-CAM Attribution
(No Tumor, Glioma,         (Softmax distribution         (layer4.conv3 feature
 Meningioma, Pituitary)     summing to 1.0)               saliency heatmap)
   │                                                             │
   ▼                                                             ▼
[ Query Formulation ]                                    [ Visual Saliency Overlay ]
   │
   ▼
[ FAISS / Dense Vector Store (WHO CNS5 Medical Knowledge) ]
   │
   ▼
[ Retrieved Evidence Context (Top-K Chunks) ]
   │
   ▼
[ Gemini LLM Synthesis Engine (Grounded RAG Pipeline) ]
   │
   ▼
[ Clinical Limitation & Evidence-Grounded Explanation ]
   │
   ▼
[ Streamlit / Responsive Web Interface ]`}
          </pre>
        </div>
      </div>

      {/* Viva Preparation Guide: Frequently Asked Questions */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-6">
        <div className="flex items-center space-x-2 pb-3 border-b border-slate-100 dark:border-slate-800">
          <BookOpen className="w-5 h-5 text-teal-500" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Examiner Viva Preparation Guide (Key Concepts)
          </h3>
        </div>

        <div className="space-y-4 text-xs">
          {/* Question 1 */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/60 space-y-1.5">
            <h4 className="font-bold text-slate-900 dark:text-white text-sm">
              1. Why did you choose ResNet50 over standard CNNs?
            </h4>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              <strong>Viva Answer:</strong> "ResNet50 solves the degradation problem through residual skip connections (<span className="font-mono">F(x) + x</span>), enabling gradients to flow backward unimpeded without vanishing. Pretrained on ImageNet, its lower layers extract generalized edge, texture, and contour filters, while fine-tuning the replaced 4-class classifier tailors high-level representations to cranial MRI pathology."
            </p>
          </div>

          {/* Question 2 */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/60 space-y-1.5">
            <h4 className="font-bold text-slate-900 dark:text-white text-sm">
              2. How does Grad-CAM compute heatmaps without retraining?
            </h4>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              <strong>Viva Answer:</strong> "Grad-CAM computes the gradient of the winning class score <span className="font-mono">y^c</span> with respect to the feature activation maps <span className="font-mono">A^k</span> of the final conv layer. Global average pooling calculates importance weights <span className="font-mono">alpha_k^c</span>. A rectified linear combination (<span className="font-mono">ReLU</span>) isolates features that have a positive correlation with the target class."
            </p>
          </div>

          {/* Question 3 */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/60 space-y-1.5">
            <h4 className="font-bold text-slate-900 dark:text-white text-sm">
              3. Why is RAG essential rather than asking an LLM directly?
            </h4>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              <strong>Viva Answer:</strong> "Direct LLM prompting in medical domains suffers from hallucination and outdated knowledge. RAG restricts the generative model to evidence retrieved from a curated medical knowledge base (WHO CNS5 classification). This guarantees auditability: every claim is traced back to a specific medical passage."
            </p>
          </div>

          {/* Question 4 */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/60 space-y-1.5">
            <h4 className="font-bold text-slate-900 dark:text-white text-sm">
              4. Is Grad-CAM considered tumor segmentation?
            </h4>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              <strong>Viva Answer:</strong> "No. Grad-CAM is an explainability attribution method that visualizes which receptive fields contributed to the model's classification score. It does not perform pixel-level boundary delineation or volumetric segmentation (which requires U-Net or V-Net architectures)."
            </p>
          </div>
        </div>
      </div>

      {/* Medical Safety & Research Disclaimer */}
      <div className="p-5 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-500/30 text-xs text-amber-900 dark:text-amber-200 flex items-start space-x-3">
        <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
        <div className="space-y-1 leading-relaxed">
          <strong className="block font-bold">Research Prototype Disclaimer:</strong>
          This system is an academic and research prototype developed for final-year engineering evaluation. It is not approved for clinical diagnostic usage. In actual clinical workflows, AI outputs must be corroborated with biopsy histology and multidisciplinary neuroradiology review.
        </div>
      </div>
    </div>
  );
};
