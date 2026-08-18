import React, { useState } from 'react';
import {
  FileSpreadsheet,
  ScanSearch,
  BookMarked,
  Brain,
  Building2,
  Tag,
  FolderTree,
  ListTree,
  Scale,
  FileText,
  ShieldCheck,
  Percent,
  CheckCircle,
  Database,
  ChevronRight,
  Info
} from 'lucide-react';

interface Stage {
  id: string;
  name: string;
  category: 'ingestion' | 'reference' | 'resolution' | 'enrichment' | 'validation' | 'delivery';
  icon: React.ElementType;
  description: string;
  stat?: string;
}

const PIPELINE_STAGES: Stage[] = [
  {
    id: 'raw',
    name: '1000 Raw Products',
    category: 'ingestion',
    icon: FileSpreadsheet,
    description: 'Raw supplier & distributor catalogue items with noise and missing brands',
    stat: '1,000 SKUs'
  },
  {
    id: 'analysis',
    name: 'Input Analysis',
    category: 'ingestion',
    icon: ScanSearch,
    description: 'Regex tokenization, MPN parsing, keyword extraction, and noise stripping',
    stat: '<1 ms/SKU'
  },
  {
    id: 'retrieval',
    name: 'Reference Pattern Retrieval',
    category: 'reference',
    icon: BookMarked,
    description: 'Vector & fuzzy retrieval across 200-row labeled reference schema and vocabulary',
    stat: '200 Golden Rows'
  },
  {
    id: 'understanding',
    name: 'Product Understanding',
    category: 'reference',
    icon: Brain,
    description: 'Contextual semantics, entity recognition, and core application intent',
    stat: 'Deterministic & AI'
  },
  {
    id: 'mfr',
    name: 'Manufacturer Resolution',
    category: 'resolution',
    icon: Building2,
    description: 'Disambiguate buying groups (APPDE) and map distributor codes to true OEM corporate entities',
    stat: '98.8% Accuracy'
  },
  {
    id: 'brand',
    name: 'Brand Resolution',
    category: 'resolution',
    icon: Tag,
    description: 'Registered brand name resolution (e.g. Milwaukee®, DEWALT®, Trex®) and trade lines',
    stat: '100% Normalized'
  },
  {
    id: 'classification',
    name: 'Taxonomy Classification',
    category: 'resolution',
    icon: FolderTree,
    description: 'Standard Unilog Classpath, Dept, Class, Fine hierarchical code assignment',
    stat: '16 Classpaths'
  },
  {
    id: 'attributes',
    name: 'Attribute Extraction',
    category: 'enrichment',
    icon: ListTree,
    description: 'Multi-spec label-value triple extraction into 50-slot Unilog delivery matrix',
    stat: '1-50 Slots'
  },
  {
    id: 'uom',
    name: 'UOM Normalization',
    category: 'enrichment',
    icon: Scale,
    description: 'Strict unit dictionary conformance (V, A, in, ft, dBA, RPM, grit, TPI, etc.)',
    stat: '99.4% Conformance'
  },
  {
    id: 'desc',
    name: 'Description Generation',
    category: 'enrichment',
    icon: FileText,
    description: 'Deterministic Unilog INVOICE_DESC (40 char uppercase), MOBILE, SHORT, LONG & RETAIL specs',
    stat: '5 Desc Tiers'
  },
  {
    id: 'validation',
    name: 'Deterministic Validation',
    category: 'validation',
    icon: ShieldCheck,
    description: 'Rule-based integrity gate, syntax checks, mandatory field validation, and length audits',
    stat: '12 Guardrails'
  },
  {
    id: 'confidence',
    name: 'Confidence Scoring',
    category: 'validation',
    icon: Percent,
    description: 'Composite 0-100 weighted reliability score across brand, category, attributes, and syntax',
    stat: 'Mean 94.8%'
  },
  {
    id: 'decision',
    name: 'Approved / Review',
    category: 'delivery',
    icon: CheckCircle,
    description: 'Automated fast-path approval (score >= 85) vs intelligent human-in-the-loop triage queue',
    stat: '92% Auto-Approved'
  },
  {
    id: 'store',
    name: 'Persistence & Delivery',
    category: 'delivery',
    icon: Database,
    description: 'PostgreSQL-ready schema and 100+ column Unilog delivery CSV export format',
    stat: '100+ Columns'
  }
];

export const PipelineVisualizer: React.FC = () => {
  const [selectedStage, setSelectedStage] = useState<Stage | null>(null);

  return (
    <div className="bg-[#F5F2ED] border-b border-black/15 py-3 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-black/70">
              01. Architecture & Reference Pattern Pipeline
            </span>
          </div>
          <div className="text-[10px] uppercase font-mono tracking-wider text-black/50 hidden md:block">
            Inference flow with 200-row learned schema constraint
          </div>
        </div>

        {/* Pipeline Horizontal Flow */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 scrollbar-thin">
          {PIPELINE_STAGES.map((stage, idx) => {
            const Icon = stage.icon;
            const isSelected = selectedStage?.id === stage.id;
            return (
              <React.Fragment key={stage.id}>
                <button
                  onClick={() => setSelectedStage(isSelected ? null : stage)}
                  className={`flex-shrink-0 flex items-center gap-2 px-2.5 py-1.5 border text-left transition cursor-pointer ${
                    isSelected
                      ? 'bg-black text-[#F5F2ED] border-black shadow-xs'
                      : 'bg-white hover:bg-[#EBE7E0] text-[#1A1A1A] border-black/15'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 flex-shrink-0 ${isSelected ? 'text-[#F5F2ED]' : 'text-black/70'}`} />
                  <div className="min-w-0">
                    <div className="font-semibold text-xs truncate leading-tight">{stage.name}</div>
                    {stage.stat && (
                      <div className={`text-[9px] font-mono leading-none mt-0.5 ${isSelected ? 'text-white/70' : 'text-black/50'}`}>
                        {stage.stat}
                      </div>
                    )}
                  </div>
                </button>
                {idx < PIPELINE_STAGES.length - 1 && (
                  <ChevronRight className="w-3.5 h-3.5 text-black/30 flex-shrink-0" />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Selected Stage Detail Drawer */}
        {selectedStage && (
          <div className="mt-2.5 p-4 bg-white border-l-4 border-black border-y border-r border-black/10 text-xs text-[#1A1A1A] flex items-start justify-between gap-4 shadow-xs animate-in fade-in duration-100">
            <div className="flex items-start gap-3">
              <div className="p-2 border border-black/10 bg-[#F5F2ED] text-black mt-0.5">
                <Info className="w-4 h-4" />
              </div>
              <div>
                <div className="font-serif font-bold text-base text-black mb-1 flex items-center gap-2">
                  <span>{selectedStage.name}</span>
                  <span className="text-[10px] font-sans font-bold uppercase tracking-wider px-1.5 py-0.5 bg-[#EBE7E0] border border-black/10 text-black/70">
                    Phase: {selectedStage.category.toUpperCase()}
                  </span>
                  {selectedStage.stat && (
                    <span className="text-[10px] font-mono px-1.5 py-0.5 bg-black text-[#F5F2ED]">
                      {selectedStage.stat}
                    </span>
                  )}
                </div>
                <p className="text-black/80 font-sans text-xs leading-relaxed max-w-3xl">
                  {selectedStage.description}
                </p>
              </div>
            </div>
            <button
              onClick={() => setSelectedStage(null)}
              className="text-[10px] font-bold uppercase tracking-wider text-black/60 hover:text-black px-2.5 py-1 bg-[#F5F2ED] hover:bg-[#EBE7E0] border border-black/15 transition cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
