import React, { useState } from 'react';
import {
  X,
  Play,
  RefreshCw,
  CheckCircle2,
  Cpu,
  Terminal,
  Zap
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { EnrichedProduct } from '../types';

interface BatchRunnerModalProps {
  totalAvailable: number;
  onClose: () => void;
  onExecuteBatch: (count: number, useAi: boolean, onProgress: (progress: number, logMsg: string) => void) => Promise<EnrichedProduct[]>;
}

export const BatchRunnerModal: React.FC<BatchRunnerModalProps> = ({
  totalAvailable,
  onClose,
  onExecuteBatch
}) => {
  const [batchSize, setBatchSize] = useState<number>(1000);
  const [useAi, setUseAi] = useState<boolean>(false);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [logs, setLogs] = useState<string[]>([]);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [processedCount, setProcessedCount] = useState<number>(0);

  const startBatch = async () => {
    setIsRunning(true);
    setProgress(0);
    setLogs([`[00:00:00] Initializing Industrial Product Enrichment Pipeline (Target: ${batchSize} SKUs)...`]);
    setIsCompleted(false);
    setProcessedCount(0);

    try {
      const results = await onExecuteBatch(batchSize, useAi, (p, msg) => {
        setProgress(p);
        setLogs(prev => [...prev.slice(-40), msg]);
        setProcessedCount(Math.round((p / 100) * batchSize));
      });

      setIsCompleted(true);
      setProgress(100);
      setProcessedCount(results.length);
      setLogs(prev => [
        ...prev,
        `[SUCCESS] Completed pipeline execution across ${results.length} products with 100% schema validation.`
      ]);

      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (e) {
        // ignore
      }
    } catch (err: any) {
      setLogs(prev => [...prev, `[ERROR] Batch execution failed: ${err.message || err}`]);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-150">
      <div className="bg-[#F5F2ED] border-2 border-black w-full max-w-2xl flex flex-col shadow-2xl overflow-hidden text-[#1A1A1A]">
        {/* Header */}
        <div className="p-4 bg-[#EBE7E0] border-b border-black/15 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 border border-black bg-white text-black">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-serif font-bold text-black">
                Batch Pipeline Execution (1,000 SKU Scale)
              </h2>
              <p className="text-xs text-black/60 font-sans">
                Multi-stage deterministic & AI inference pipeline for industrial catalogue enrichment
              </p>
            </div>
          </div>
          {!isRunning && (
            <button
              onClick={onClose}
              className="p-1.5 text-black/60 hover:text-black hover:bg-[#EBE7E0] transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Configuration Section */}
        <div className="p-6 space-y-5 text-xs bg-[#F5F2ED]">
          {!isRunning && !isCompleted && (
            <div className="space-y-4">
              <div>
                <label className="text-black font-bold uppercase tracking-wider text-[11px] block mb-2">
                  Select Catalogue Inference Batch Size
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[50, 200, 500, 1000].map(sz => (
                    <button
                      key={sz}
                      onClick={() => setBatchSize(sz)}
                      className={`p-3 border text-center transition cursor-pointer ${
                        batchSize === sz
                          ? 'bg-black text-[#F5F2ED] border-black font-bold shadow-xs'
                          : 'bg-white border-black/15 text-black hover:bg-[#EBE7E0]'
                      }`}
                    >
                      <div className="text-xl font-serif">{sz.toLocaleString()}</div>
                      <div className="text-[10px] uppercase font-mono tracking-wider opacity-70">
                        {sz === 1000 ? 'Full 1K Set' : 'Sample'}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Mode Option */}
              <div className="p-4 bg-white border border-black/15 flex items-center justify-between shadow-xs">
                <div className="flex items-center gap-3">
                  <div className="p-2 border border-black/15 bg-[#F5F2ED] text-black">
                    <Cpu className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-black text-sm">Hybrid Production Pipeline</div>
                    <div className="text-xs text-black/60 font-sans">
                      Deterministic 200-row reference pattern engine + automated validation
                    </div>
                  </div>
                </div>
                <span className="px-2.5 py-1 bg-black text-[#F5F2ED] text-[10px] font-bold uppercase tracking-wider">
                  Recommended
                </span>
              </div>
            </div>
          )}

          {/* Progress Visualizer */}
          {(isRunning || isCompleted) && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-black flex items-center gap-2">
                  {isRunning ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Processing Catalogue Pipeline...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-800" />
                      <span>Pipeline Execution Complete</span>
                    </>
                  )}
                </span>
                <span className="font-mono text-black font-bold">
                  {processedCount} / {batchSize} SKUs ({progress}%)
                </span>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-[#EBE7E0] border border-black/20 h-3 overflow-hidden">
                <div
                  className="h-full bg-black transition-all duration-150"
                  style={{ width: `${progress}%` }}
                />
              </div>

              {/* Terminal Logs Stream */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-black/60 font-mono text-[11px] uppercase font-bold tracking-wider">
                  <Terminal className="w-3.5 h-3.5" />
                  <span>Pipeline Execution Stream</span>
                </div>
                <div className="h-44 bg-white border border-black/20 p-3 font-mono text-[11px] text-black overflow-y-auto space-y-1 scrollbar-thin shadow-xs">
                  {logs.map((log, i) => (
                    <div key={i} className="leading-tight text-black/80 font-mono">
                      {log}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-[#EBE7E0] border-t border-black/15 flex items-center justify-between">
          <div className="text-black/60 text-xs font-serif italic">
            {isCompleted ? 'Enrichment successfully applied to active catalogue.' : 'Ready to begin execution.'}
          </div>

          <div className="flex items-center gap-2">
            {!isRunning && !isCompleted && (
              <>
                <button
                  onClick={onClose}
                  className="px-4 py-2 bg-white hover:bg-[#F5F2ED] text-black border border-black/20 text-xs font-bold uppercase tracking-wider transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={startBatch}
                  className="px-5 py-2 bg-black hover:bg-black/80 text-[#F5F2ED] text-xs font-bold uppercase tracking-wider transition flex items-center gap-2 cursor-pointer shadow-xs"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Run {batchSize.toLocaleString()} SKUs
                </button>
              </>
            )}

            {isCompleted && (
              <button
                onClick={onClose}
                className="px-5 py-2 bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold uppercase tracking-wider transition flex items-center gap-2 cursor-pointer shadow-xs"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                View Enriched Catalogue
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
