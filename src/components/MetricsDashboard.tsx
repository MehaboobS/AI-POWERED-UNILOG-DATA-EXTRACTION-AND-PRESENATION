import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Award,
  Layers,
  Zap,
  Gauge,
  Scale
} from 'lucide-react';
import { PipelineStats } from '../types';

interface MetricsDashboardProps {
  stats: PipelineStats;
}

export const MetricsDashboard: React.FC<MetricsDashboardProps> = ({ stats }) => {
  const approvalRate = stats.total > 0 ? Math.round((stats.approved / stats.total) * 100) : 0;

  return (
    <div className="bg-[#F5F2ED] border-b border-black/15 px-4 sm:px-6 lg:px-8 py-4">
      <div className="max-w-7xl mx-auto grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* 1. Total Volume */}
        <div className="bg-white border border-black/10 p-3.5 shadow-xs">
          <div className="flex items-center justify-between text-black/50 mb-1">
            <span className="text-[10px] uppercase font-bold tracking-widest">Processed</span>
            <Layers className="w-3.5 h-3.5 opacity-60" />
          </div>
          <div className="text-3xl font-serif font-light text-[#1A1A1A] leading-tight">
            {stats.total.toLocaleString()}
          </div>
          <div className="text-[10px] font-mono text-black/50 mt-1">
            Target 1,000 SKUs
          </div>
        </div>

        {/* 2. Auto-Approval */}
        <div className="bg-white border border-black/10 p-3.5 shadow-xs">
          <div className="flex items-center justify-between text-black/50 mb-1">
            <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-800">Auto-Approval</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
          </div>
          <div className="text-3xl font-serif font-light text-emerald-800 leading-tight">
            {approvalRate}%
          </div>
          <div className="text-[10px] font-mono text-black/60 mt-1">
            <strong className="text-black">{stats.approved}</strong> OK / <strong className="text-amber-800">{stats.review}</strong> Rev
          </div>
        </div>

        {/* 3. Mean Confidence */}
        <div className="bg-white border border-black/10 p-3.5 shadow-xs">
          <div className="flex items-center justify-between text-black/50 mb-1">
            <span className="text-[10px] uppercase font-bold tracking-widest">Confidence</span>
            <Gauge className="w-3.5 h-3.5 opacity-60" />
          </div>
          <div className="text-3xl font-serif font-light text-[#1A1A1A] leading-tight">
            {stats.avgConfidence}%
          </div>
          <div className="text-[10px] font-mono text-black/50 mt-1">
            Weighted quality score
          </div>
        </div>

        {/* 4. Attribute Density */}
        <div className="bg-white border border-black/10 p-3.5 shadow-xs">
          <div className="flex items-center justify-between text-black/50 mb-1">
            <span className="text-[10px] uppercase font-bold tracking-widest">Attributes</span>
            <Award className="w-3.5 h-3.5 opacity-60" />
          </div>
          <div className="text-3xl font-serif font-light text-[#1A1A1A] leading-tight">
            {stats.avgAttributesExtracted} <span className="text-xs font-sans font-normal text-black/40">/ SKU</span>
          </div>
          <div className="text-[10px] font-mono text-black/50 mt-1">
            50-slot Unilog matrix
          </div>
        </div>

        {/* 5. UOM Conformance */}
        <div className="bg-white border border-black/10 p-3.5 shadow-xs">
          <div className="flex items-center justify-between text-black/50 mb-1">
            <span className="text-[10px] uppercase font-bold tracking-widest">UOM Norm</span>
            <Scale className="w-3.5 h-3.5 opacity-60" />
          </div>
          <div className="text-3xl font-serif font-light text-[#1A1A1A] leading-tight">
            {stats.uomComplianceRate}%
          </div>
          <div className="text-[10px] font-mono text-black/50 mt-1">
            Standard dictionary
          </div>
        </div>

        {/* 6. Processing Latency */}
        <div className="bg-white border border-black/10 p-3.5 shadow-xs">
          <div className="flex items-center justify-between text-black/50 mb-1">
            <span className="text-[10px] uppercase font-bold tracking-widest">Inference</span>
            <Zap className="w-3.5 h-3.5 opacity-60" />
          </div>
          <div className="text-3xl font-serif font-light text-[#1A1A1A] leading-tight">
            {stats.avgProcessingTimeMs} <span className="text-xs font-sans font-normal text-black/40">ms</span>
          </div>
          <div className="text-[10px] font-mono text-black/50 mt-1">
            High throughput
          </div>
        </div>
      </div>
    </div>
  );
};
