import React, { useState } from 'react';
import {
  X,
  BookOpen,
  Building2,
  FolderTree,
  Scale,
  Sparkles
} from 'lucide-react';
import {
  REFERENCE_PATTERNS,
  MANUFACTURER_RULES,
  CATEGORY_TAXONOMY,
  VALID_UOMS
} from '../data/referencePatterns';

interface RuleStudioModalProps {
  onClose: () => void;
}

export const RuleStudioModal: React.FC<RuleStudioModalProps> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<'patterns' | 'mfr' | 'taxonomy' | 'uom'>('patterns');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-150">
      <div className="bg-[#F5F2ED] border-2 border-black w-full max-w-4xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden text-[#1A1A1A]">
        {/* Header */}
        <div className="p-4 bg-[#EBE7E0] border-b border-black/15 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 border border-black bg-white text-black">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-serif font-bold text-black flex items-center gap-2">
                200-Row Reference Pattern Studio & Learned Schema
              </h2>
              <p className="text-xs text-black/60 font-sans">
                Derived reusable mappings, vocabulary constraints, and formatting rules (Non-leaking reference model)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-black/60 hover:text-black hover:bg-[#EBE7E0] transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sub-tabs */}
        <div className="flex border-b border-black/15 bg-[#EBE7E0] px-4 text-xs font-bold uppercase tracking-wider">
          <button
            onClick={() => setActiveTab('patterns')}
            className={`py-2.5 px-4 border-b-2 transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'patterns'
                ? 'border-black text-black bg-[#F5F2ED]'
                : 'border-transparent text-black/50 hover:text-black'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Derived Rules ({REFERENCE_PATTERNS.length})
          </button>
          <button
            onClick={() => setActiveTab('mfr')}
            className={`py-2.5 px-4 border-b-2 transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'mfr'
                ? 'border-black text-black bg-[#F5F2ED]'
                : 'border-transparent text-black/50 hover:text-black'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            Manufacturer Rules ({MANUFACTURER_RULES.length})
          </button>
          <button
            onClick={() => setActiveTab('taxonomy')}
            className={`py-2.5 px-4 border-b-2 transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'taxonomy'
                ? 'border-black text-black bg-[#F5F2ED]'
                : 'border-transparent text-black/50 hover:text-black'
            }`}
          >
            <FolderTree className="w-3.5 h-3.5" />
            Taxonomies ({CATEGORY_TAXONOMY.length})
          </button>
          <button
            onClick={() => setActiveTab('uom')}
            className={`py-2.5 px-4 border-b-2 transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'uom'
                ? 'border-black text-black bg-[#F5F2ED]'
                : 'border-transparent text-black/50 hover:text-black'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            UOM Dictionary ({VALID_UOMS.size})
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4 text-xs bg-[#F5F2ED]">
          {/* TAB 1: DERIVED RULES */}
          {activeTab === 'patterns' && (
            <div className="space-y-3">
              <div className="p-4 bg-white border-l-4 border-black border-y border-r border-black/15 shadow-xs">
                <p className="font-serif italic text-sm text-black mb-1">Architectural Guarantee</p>
                <p className="text-black/80 leading-relaxed text-xs">
                  In strict compliance with the Unilog guidelines, the 200-row labeled dataset is utilized as a schema-learning, normalization dictionary, and few-shot source. Predictions on the 1,000 products are enriched independently through these derived patterns.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {REFERENCE_PATTERNS.map(pat => (
                  <div key={pat.id} className="p-4 bg-white border border-black/15 shadow-xs space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-black font-bold text-xs">{pat.id}</span>
                      <span className="px-1.5 py-0.5 bg-[#EBE7E0] border border-black/10 text-[10px] text-black font-bold uppercase tracking-wider">
                        {pat.patternType}
                      </span>
                    </div>
                    <div className="font-bold text-black text-sm">
                      {pat.sourceKey} &rarr; <span className="text-emerald-800">{pat.resolvedTarget}</span>
                    </div>
                    <p className="text-black/70 text-xs">{pat.ruleDescription}</p>
                    <div className="text-[10px] text-black/40 pt-1 font-mono">
                      Validated across {pat.sampleCount} reference golden records
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: MANUFACTURER RULES */}
          {activeTab === 'mfr' && (
            <div className="space-y-3">
              <div className="border border-black/15 bg-white shadow-xs overflow-hidden">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#EBE7E0] text-black/70 font-bold uppercase text-[10px] tracking-wider border-b border-black/15">
                      <th className="p-3">Source Pattern</th>
                      <th className="p-3">Resolved Legal Entity</th>
                      <th className="p-3">Default Brand</th>
                      <th className="p-3">Series / Trade Name</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5 font-sans">
                    {MANUFACTURER_RULES.map((m, i) => (
                      <tr key={i} className="hover:bg-[#F5F2ED]/60">
                        <td className="p-3 font-mono text-black text-[11px]">{m.matchPattern.toString()}</td>
                        <td className="p-3 font-semibold text-black">{m.manufacturerName}</td>
                        <td className="p-3 text-emerald-900 font-bold">{m.defaultBrand || '-'}</td>
                        <td className="p-3 text-black/70">{m.tradeName || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: TAXONOMY */}
          {activeTab === 'taxonomy' && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 gap-3">
                {CATEGORY_TAXONOMY.map((c, i) => (
                  <div key={i} className="p-4 bg-white border border-black/15 shadow-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="font-serif text-base font-bold text-black">{c.productName}</h4>
                      <span className="text-xs text-black/70 font-mono">
                        {c.dept} &gt; {c.className} &gt; {c.fine}
                      </span>
                    </div>
                    <div className="text-[11px] text-black font-mono bg-[#F5F2ED] p-2 border border-black/10">
                      {c.classpath}
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <span className="text-[10px] text-black/50 self-center uppercase font-bold">Specs:</span>
                      {c.standardAttributes.map((attr, ai) => (
                        <span key={ai} className="px-2 py-0.5 bg-[#EBE7E0] text-black text-[10px] border border-black/10">
                          {attr}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: UOM */}
          {activeTab === 'uom' && (
            <div className="space-y-3">
              <p className="text-black/80 text-xs">
                Standardized units of measure validated against the Unilog 200-row reference dataset delivery schema.
              </p>
              <div className="flex flex-wrap gap-2 p-4 bg-white border border-black/15 shadow-xs">
                {Array.from(VALID_UOMS).map(uom => (
                  <span
                    key={uom}
                    className="px-3 py-1 bg-[#F5F2ED] text-black font-mono text-xs border border-black/15 font-bold"
                  >
                    {uom}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 bg-[#EBE7E0] border-t border-black/15 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-black hover:bg-black/80 text-[#F5F2ED] text-xs font-bold uppercase tracking-wider transition cursor-pointer shadow-xs"
          >
            Close Studio
          </button>
        </div>
      </div>
    </div>
  );
};
