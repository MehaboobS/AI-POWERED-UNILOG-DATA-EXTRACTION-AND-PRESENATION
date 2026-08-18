import React from 'react';
import {
  Sparkles,
  Play,
  Download,
  Upload,
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Cpu,
  Layers
} from 'lucide-react';

interface HeaderProps {
  totalCount: number;
  approvedCount: number;
  reviewCount: number;
  onRunBatch: () => void;
  onOpenRules: () => void;
  onExportCsv: () => void;
  onOpenUpload: () => void;
  onOpenEvaluation: () => void;
  isProcessing: boolean;
  geminiAvailable: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  totalCount,
  approvedCount,
  reviewCount,
  onRunBatch,
  onOpenRules,
  onExportCsv,
  onOpenUpload,
  onOpenEvaluation,
  isProcessing,
  geminiAvailable
}) => {
  return (
    <header className="bg-[#EBE7E0] border-b border-black/15 text-[#1A1A1A] sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Brand & Editorial Title */}
        <div className="flex items-center gap-3.5">
          <div className="w-9 h-9 border-2 border-black flex items-center justify-center font-serif font-bold text-lg text-black bg-[#F5F2ED] shadow-xs flex-shrink-0">
            U
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-black/60">
                Industrial Product Enrichment
              </span>
              <span className="text-[9px] uppercase tracking-widest font-mono bg-black text-[#F5F2ED] px-1.5 py-0.5 font-semibold">
                v4.02 &bull; 200-Row Ref
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-serif italic font-normal tracking-tight text-[#1A1A1A] leading-tight">
              Unilog Enrichment Engine
            </h1>
          </div>
        </div>

        {/* Live Metrics in Editorial Layout */}
        <div className="flex items-center gap-6 text-xs">
          <div className="hidden lg:flex items-center gap-6 border-r border-black/15 pr-6">
            <div>
              <p className="text-[9px] uppercase font-bold tracking-widest text-black/50">Catalogue</p>
              <p className="text-lg font-serif leading-none font-medium text-[#1A1A1A]">
                {totalCount.toLocaleString()} <span className="text-xs text-black/40 font-sans">SKUs</span>
              </p>
            </div>
            <div className="h-6 w-px bg-black/10" />
            <div>
              <p className="text-[9px] uppercase font-bold tracking-widest text-emerald-700">Approved</p>
              <p className="text-lg font-serif leading-none font-medium text-emerald-800">
                {approvedCount.toLocaleString()}
              </p>
            </div>
            <div className="h-6 w-px bg-black/10" />
            <div>
              <p className="text-[9px] uppercase font-bold tracking-widest text-amber-700">Review</p>
              <p className="text-lg font-serif leading-none font-medium text-amber-800">
                {reviewCount.toLocaleString()}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={onOpenRules}
              id="btn-rules-studio"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F5F2ED] hover:bg-white text-black text-xs font-semibold uppercase tracking-wider rounded-none border border-black/20 transition cursor-pointer shadow-2xs"
              title="View 200-row Golden Pattern Rules"
            >
              <BookOpen className="w-3.5 h-3.5 opacity-70" />
              <span>Patterns</span>
            </button>

            <button
              onClick={onOpenEvaluation}
              id="btn-evaluation-qa"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F5F2ED] hover:bg-white text-black text-xs font-semibold uppercase tracking-wider rounded-none border border-black/20 transition cursor-pointer shadow-2xs"
              title="Quality QA Benchmark Report"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
              <span>QA Report</span>
            </button>

            <button
              onClick={onOpenUpload}
              id="btn-upload-catalogue"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F5F2ED] hover:bg-white text-black text-xs font-semibold uppercase tracking-wider rounded-none border border-black/20 transition cursor-pointer shadow-2xs"
            >
              <Upload className="w-3.5 h-3.5 opacity-70" />
              <span className="hidden sm:inline">Upload</span>
            </button>

            <button
              onClick={onExportCsv}
              id="btn-export-delivery-csv"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F5F2ED] hover:bg-white text-black text-xs font-semibold uppercase tracking-wider rounded-none border border-black/20 transition cursor-pointer shadow-2xs"
              title="Export 100+ columns Unilog Delivery CSV"
            >
              <Download className="w-3.5 h-3.5 text-emerald-700" />
              <span>Export CSV</span>
            </button>

            <button
              onClick={onRunBatch}
              disabled={isProcessing}
              id="btn-run-pipeline"
              className="inline-flex items-center gap-2 px-4 py-1.5 bg-black hover:bg-black/85 text-[#F5F2ED] text-xs font-bold uppercase tracking-widest rounded-none border border-black transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-xs"
            >
              {isProcessing ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Running...</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Run Pipeline</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
