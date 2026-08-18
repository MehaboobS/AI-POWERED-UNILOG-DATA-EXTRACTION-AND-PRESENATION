import React, { useState } from 'react';
import {
  X,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Tag,
  ListTree,
  Building2,
  ShieldCheck,
  Plus,
  Trash2,
  RefreshCw,
  Save,
  Check,
  FolderTree,
  Image as ImageIcon
} from 'lucide-react';
import { EnrichedProduct, AttributeSlot } from '../types';
import { VALID_UOMS } from '../data/referencePatterns';

interface ProductDetailModalProps {
  product: EnrichedProduct;
  onClose: () => void;
  onUpdateProduct: (updated: EnrichedProduct) => void;
  onAiEnhanceSingle: (product: EnrichedProduct, customPrompt: string) => Promise<EnrichedProduct | null>;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onUpdateProduct,
  onAiEnhanceSingle
}) => {
  const [editedProduct, setEditedProduct] = useState<EnrichedProduct>({ ...product });
  const [activeTab, setActiveTab] = useState<'brand' | 'desc' | 'attrs' | 'features' | 'assets' | 'diagnostics'>('brand');
  const [customPrompt, setCustomPrompt] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Field change handler
  const handleFieldChange = (field: keyof EnrichedProduct, value: any) => {
    setEditedProduct(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Attribute change handler
  const handleAttrChange = (index: number, key: 'label' | 'value' | 'uom', val: string) => {
    const updatedAttrs = [...(editedProduct.attributes || [])];
    const targetIdx = updatedAttrs.findIndex(a => a.index === index);
    if (targetIdx >= 0) {
      updatedAttrs[targetIdx] = { ...updatedAttrs[targetIdx], [key]: val };
    } else {
      updatedAttrs.push({ index, label: '', value: '', uom: '', [key]: val });
    }
    setEditedProduct(prev => ({ ...prev, attributes: updatedAttrs }));
  };

  // Add new attribute slot
  const handleAddAttribute = () => {
    const nextIdx = (editedProduct.attributes?.length || 0) + 1;
    if (nextIdx > 50) return;
    const newAttr: AttributeSlot = { index: nextIdx, label: '', value: '', uom: '' };
    setEditedProduct(prev => ({
      ...prev,
      attributes: [...(prev.attributes || []), newAttr]
    }));
  };

  // Delete attribute
  const handleDeleteAttribute = (index: number) => {
    const filtered = (editedProduct.attributes || []).filter(a => a.index !== index);
    const reindexed = filtered.map((a, i) => ({ ...a, index: i + 1 }));
    setEditedProduct(prev => ({ ...prev, attributes: reindexed }));
  };

  // Trigger AI Refine
  const handleTriggerAi = async () => {
    setIsAiLoading(true);
    try {
      const result = await onAiEnhanceSingle(editedProduct, customPrompt);
      if (result) {
        setEditedProduct(result);
        setCustomPrompt('');
      }
    } finally {
      setIsAiLoading(false);
    }
  };

  // Save changes
  const handleSave = (newStatus?: 'approved' | 'review') => {
    const finalProduct = {
      ...editedProduct,
      status: newStatus || editedProduct.status,
      enrichedAt: new Date().toISOString()
    };
    onUpdateProduct(finalProduct);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-150">
      <div className="bg-[#F5F2ED] border-2 border-black w-full max-w-5xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-[#1A1A1A]">
        {/* Modal Header */}
        <div className="p-4 bg-[#EBE7E0] border-b border-black/15 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 border border-black flex items-center justify-center font-mono font-bold text-sm bg-white text-black">
              {editedProduct.Mfg_Part_Num.slice(0, 3)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-black font-mono">
                  {editedProduct.Mfg_Part_Num}
                </h2>
                <span className="text-xs text-black/70 font-serif italic font-medium">
                  {editedProduct.Product_Name}
                </span>
                <span className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                  editedProduct.status === 'approved'
                    ? 'bg-emerald-800 text-white'
                    : 'bg-amber-800 text-white'
                }`}>
                  {editedProduct.status.toUpperCase()}
                </span>
              </div>
              <p className="text-xs text-black/60 truncate max-w-xl font-mono text-[11px]">
                {editedProduct.Part_Desc}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleSave('approved')}
              className="px-3 py-1.5 bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              Approve SKU
            </button>
            <button
              onClick={() => handleSave()}
              className="px-3 py-1.5 bg-black hover:bg-black/80 text-[#F5F2ED] text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              {saveSuccess ? 'Saved!' : 'Save'}
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-black/60 hover:text-black hover:bg-[#EBE7E0] transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* AI Quick Enhancement Bar */}
        <div className="bg-white border-b border-black/15 p-3 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-black opacity-70 flex-shrink-0" />
          <input
            type="text"
            placeholder="Ask Gemini to re-classify, extract missing specs, or refine descriptions (e.g. 'Extract sound level and RPM from raw desc')..."
            value={customPrompt}
            onChange={e => setCustomPrompt(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleTriggerAi()}
            className="flex-1 bg-[#F5F2ED] border border-black/20 text-[#1A1A1A] text-xs px-3 py-1.5 placeholder-black/40 focus:outline-none focus:border-black"
          />
          <button
            onClick={handleTriggerAi}
            disabled={isAiLoading}
            className="px-3 py-1.5 bg-black hover:bg-black/85 text-[#F5F2ED] text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 disabled:opacity-50 transition cursor-pointer flex-shrink-0"
          >
            {isAiLoading ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Refining...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Refine</span>
              </>
            )}
          </button>
        </div>

        {/* Tabs Header */}
        <div className="flex border-b border-black/15 bg-[#EBE7E0] px-4 text-xs font-bold uppercase tracking-wider overflow-x-auto">
          <button
            onClick={() => setActiveTab('brand')}
            className={`py-2.5 px-3 border-b-2 transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'brand'
                ? 'border-black text-black font-bold bg-[#F5F2ED]'
                : 'border-transparent text-black/50 hover:text-black'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            Brand & Taxonomy
          </button>

          <button
            onClick={() => setActiveTab('desc')}
            className={`py-2.5 px-3 border-b-2 transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'desc'
                ? 'border-black text-black font-bold bg-[#F5F2ED]'
                : 'border-transparent text-black/50 hover:text-black'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            Descriptions (Unilog)
          </button>

          <button
            onClick={() => setActiveTab('attrs')}
            className={`py-2.5 px-3 border-b-2 transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'attrs'
                ? 'border-black text-black font-bold bg-[#F5F2ED]'
                : 'border-transparent text-black/50 hover:text-black'
            }`}
          >
            <ListTree className="w-3.5 h-3.5" />
            50-Attribute Matrix ({editedProduct.attributes?.length || 0})
          </button>

          <button
            onClick={() => setActiveTab('features')}
            className={`py-2.5 px-3 border-b-2 transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'features'
                ? 'border-black text-black font-bold bg-[#F5F2ED]'
                : 'border-transparent text-black/50 hover:text-black'
            }`}
          >
            <Tag className="w-3.5 h-3.5" />
            Features & Specs
          </button>

          <button
            onClick={() => setActiveTab('assets')}
            className={`py-2.5 px-3 border-b-2 transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'assets'
                ? 'border-black text-black font-bold bg-[#F5F2ED]'
                : 'border-transparent text-black/50 hover:text-black'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            Digital Assets & Docs
          </button>

          <button
            onClick={() => setActiveTab('diagnostics')}
            className={`py-2.5 px-3 border-b-2 transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'diagnostics'
                ? 'border-black text-black font-bold bg-[#F5F2ED]'
                : 'border-transparent text-black/50 hover:text-black'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Diagnostics ({editedProduct.confidence?.overall}%)
          </button>
        </div>

        {/* Modal Tab Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6 text-xs bg-[#F5F2ED]">
          {/* TAB 1: BRAND & TAXONOMY */}
          {activeTab === 'brand' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Raw Inputs */}
                <div className="bg-white p-4 border border-black/15 space-y-3 shadow-xs">
                  <h3 className="font-bold text-black/60 uppercase tracking-[0.2em] text-[10px] flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-black/40"></span>
                    Raw Ingestion Data
                  </h3>
                  <div>
                    <label className="text-black/60 block mb-1 text-[11px] uppercase font-bold">Part_Manuf (Supplier/Distributor)</label>
                    <input
                      type="text"
                      disabled
                      value={editedProduct.raw?.Part_Manuf || ''}
                      className="w-full bg-[#F5F2ED] border border-black/15 px-2.5 py-1.5 text-black/70 font-mono text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="text-black/60 block mb-1 text-[10px] uppercase font-bold">E1_Brand</label>
                      <input
                        type="text"
                        disabled
                        value={editedProduct.raw?.E1_Brand || ''}
                        className="w-full bg-[#F5F2ED] border border-black/15 px-2 py-1 text-black/70 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-black/60 block mb-1 text-[10px] uppercase font-bold">Unilog_Brand</label>
                      <input
                        type="text"
                        disabled
                        value={editedProduct.raw?.Unilog_Brand || ''}
                        className="w-full bg-[#F5F2ED] border border-black/15 px-2 py-1 text-black/70 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-black/60 block mb-1 text-[10px] uppercase font-bold">DIB_Brand</label>
                      <input
                        type="text"
                        disabled
                        value={editedProduct.raw?.DIB_Brand || ''}
                        className="w-full bg-[#F5F2ED] border border-black/15 px-2 py-1 text-black/70 text-xs"
                      />
                    </div>
                  </div>
                </div>

                {/* Resolved Output */}
                <div className="bg-white p-4 border-l-4 border-black border-y border-r border-black/15 space-y-3 shadow-xs">
                  <h3 className="font-bold text-black uppercase tracking-[0.2em] text-[10px] flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-black"></span>
                    Resolved Entity & Brand Standard
                  </h3>
                  <div>
                    <label className="text-black font-bold block mb-1 text-[11px] uppercase">MANUFACTURER_NAME (Legal OEM)</label>
                    <input
                      type="text"
                      value={editedProduct.MANUFACTURER_NAME || ''}
                      onChange={e => handleFieldChange('MANUFACTURER_NAME', e.target.value)}
                      className="w-full bg-[#F5F2ED] border border-black/20 px-2.5 py-1.5 text-black font-semibold focus:outline-none focus:border-black"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-black font-bold block mb-1 text-[11px] uppercase">BRAND_NAME (Registered)</label>
                      <input
                        type="text"
                        value={editedProduct.BRAND_NAME || ''}
                        onChange={e => handleFieldChange('BRAND_NAME', e.target.value)}
                        className="w-full bg-[#F5F2ED] border border-black/20 px-2.5 py-1.5 text-emerald-900 font-bold focus:outline-none focus:border-black"
                      />
                    </div>
                    <div>
                      <label className="text-black font-bold block mb-1 text-[11px] uppercase">TRADE_NAME (Series Line)</label>
                      <input
                        type="text"
                        value={editedProduct.TRADE_NAME || ''}
                        onChange={e => handleFieldChange('TRADE_NAME', e.target.value)}
                        className="w-full bg-[#F5F2ED] border border-black/20 px-2.5 py-1.5 text-black focus:outline-none focus:border-black"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Taxonomy Classification */}
              <div className="bg-white p-4 border border-black/15 space-y-3 shadow-xs">
                <h3 className="font-bold text-black uppercase tracking-[0.2em] text-[10px] flex items-center gap-1.5">
                  <FolderTree className="w-3.5 h-3.5 opacity-70" />
                  Taxonomy Hierarchy & Classification
                </h3>
                <div>
                  <label className="text-black font-bold block mb-1 text-[11px] uppercase">Classpath</label>
                  <input
                    type="text"
                    value={editedProduct.Classpath || ''}
                    onChange={e => handleFieldChange('Classpath', e.target.value)}
                    className="w-full bg-[#F5F2ED] border border-black/20 px-2.5 py-1.5 text-black font-mono text-xs focus:outline-none focus:border-black"
                  />
                </div>
                <div className="grid grid-cols-4 gap-3">
                  <div>
                    <label className="text-black/60 block mb-1 text-[10px] uppercase font-bold">Dept</label>
                    <input
                      type="text"
                      value={editedProduct.Dept || ''}
                      onChange={e => handleFieldChange('Dept', e.target.value)}
                      className="w-full bg-[#F5F2ED] border border-black/20 px-2.5 py-1.5 text-black"
                    />
                  </div>
                  <div>
                    <label className="text-black/60 block mb-1 text-[10px] uppercase font-bold">Class</label>
                    <input
                      type="text"
                      value={editedProduct.Class || ''}
                      onChange={e => handleFieldChange('Class', e.target.value)}
                      className="w-full bg-[#F5F2ED] border border-black/20 px-2.5 py-1.5 text-black"
                    />
                  </div>
                  <div>
                    <label className="text-black/60 block mb-1 text-[10px] uppercase font-bold">Fine</label>
                    <input
                      type="text"
                      value={editedProduct.Fine || ''}
                      onChange={e => handleFieldChange('Fine', e.target.value)}
                      className="w-full bg-[#F5F2ED] border border-black/20 px-2.5 py-1.5 text-black"
                    />
                  </div>
                  <div>
                    <label className="text-black/60 block mb-1 text-[10px] uppercase font-bold">Product Name</label>
                    <input
                      type="text"
                      value={editedProduct.Product_Name || ''}
                      onChange={e => handleFieldChange('Product_Name', e.target.value)}
                      className="w-full bg-[#F5F2ED] border border-black/20 px-2.5 py-1.5 text-black"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: DESCRIPTIONS */}
          {activeTab === 'desc' && (
            <div className="space-y-4">
              {/* INVOICE_DESC */}
              <div className="bg-white p-4 border-l-4 border-black border-y border-r border-black/15 space-y-2 shadow-xs">
                <div className="flex items-center justify-between">
                  <label className="text-black font-bold uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                    INVOICE_DESC
                    <span className="text-[9px] bg-black text-[#F5F2ED] px-1.5 py-0.5">
                      Max 40 &bull; UPPERCASE
                    </span>
                  </label>
                  <span className={`text-xs font-mono font-bold ${
                    (editedProduct.INVOICE_DESC?.length || 0) > 40 ? 'text-rose-600' : 'text-black/60'
                  }`}>
                    {editedProduct.INVOICE_DESC?.length || 0} / 40
                  </span>
                </div>
                <input
                  type="text"
                  value={editedProduct.INVOICE_DESC || ''}
                  onChange={e => handleFieldChange('INVOICE_DESC', e.target.value.toUpperCase())}
                  className="w-full bg-[#F5F2ED] border border-black/20 px-3 py-2 text-black font-mono text-xs font-semibold focus:outline-none focus:border-black"
                />
              </div>

              {/* MOBILE_DESC */}
              <div className="bg-white p-4 border border-black/15 space-y-2 shadow-xs">
                <label className="text-black font-bold uppercase tracking-wider text-[11px] block">MOBILE_DESC</label>
                <input
                  type="text"
                  value={editedProduct.MOBILE_DESC || ''}
                  onChange={e => handleFieldChange('MOBILE_DESC', e.target.value)}
                  className="w-full bg-[#F5F2ED] border border-black/20 px-3 py-2 text-black text-xs focus:outline-none focus:border-black"
                />
              </div>

              {/* SHORT_DESC */}
              <div className="bg-white p-4 border border-black/15 space-y-2 shadow-xs">
                <label className="text-black font-bold uppercase tracking-wider text-[11px] block">SHORT_DESC</label>
                <input
                  type="text"
                  value={editedProduct.SHORT_DESC || ''}
                  onChange={e => handleFieldChange('SHORT_DESC', e.target.value)}
                  className="w-full bg-[#F5F2ED] border border-black/20 px-3 py-2 text-black text-xs focus:outline-none focus:border-black"
                />
              </div>

              {/* LONG_DESC1 */}
              <div className="bg-white p-4 border border-black/15 space-y-2 shadow-xs">
                <label className="text-black font-bold uppercase tracking-wider text-[11px] block">LONG_DESC1 (Technical Spec)</label>
                <textarea
                  rows={3}
                  value={editedProduct.LONG_DESC1 || ''}
                  onChange={e => handleFieldChange('LONG_DESC1', e.target.value)}
                  className="w-full bg-[#F5F2ED] border border-black/20 px-3 py-2 text-black text-xs focus:outline-none focus:border-black"
                />
              </div>

              {/* MARKETING_DESCRIPTION */}
              <div className="bg-white p-4 border border-black/15 space-y-2 shadow-xs">
                <label className="text-black font-bold uppercase tracking-wider text-[11px] block">MARKETING_DESCRIPTION (Editorial Narrative)</label>
                <textarea
                  rows={3}
                  value={editedProduct.MARKETING_DESCRIPTION || ''}
                  onChange={e => handleFieldChange('MARKETING_DESCRIPTION', e.target.value)}
                  className="w-full bg-[#F5F2ED] border border-black/20 px-3 py-2 text-black font-serif italic text-xs leading-relaxed focus:outline-none focus:border-black"
                />
              </div>
            </div>
          )}

          {/* TAB 3: 50-ATTRIBUTE MATRIX */}
          {activeTab === 'attrs' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-serif text-base font-bold text-black">Extracted Attribute Grid</h3>
                  <p className="text-black/60 text-xs">
                    Populates standard Unilog ATTRIBUTE_LABEL 1..50, VALUE 1..50, UOM 1..50 columns.
                  </p>
                </div>
                <button
                  onClick={handleAddAttribute}
                  className="px-3 py-1.5 bg-black text-[#F5F2ED] text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Attribute Slot
                </button>
              </div>

              <div className="border border-black/15 bg-white shadow-xs overflow-hidden">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#EBE7E0] text-black/70 border-b border-black/15 font-bold uppercase text-[10px] tracking-wider">
                      <th className="p-3 w-12 text-center">Slot</th>
                      <th className="p-3">Attribute Label</th>
                      <th className="p-3">Attribute Value</th>
                      <th className="p-3">Standardized UOM</th>
                      <th className="p-3 w-16 text-center">Delete</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5">
                    {(editedProduct.attributes || []).length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-6 text-center text-black/50 font-serif italic">
                          No attributes defined. Click "Add Attribute Slot" or use AI Refine to extract technical attributes.
                        </td>
                      </tr>
                    ) : (
                      editedProduct.attributes?.map(attr => {
                        const isUomValid = !attr.uom || VALID_UOMS.has(attr.uom);
                        return (
                          <tr key={attr.index} className="hover:bg-[#F5F2ED]/60">
                            <td className="p-3 text-center font-mono text-black/50 font-bold">
                              #{attr.index}
                            </td>
                            <td className="p-2">
                              <input
                                type="text"
                                placeholder="e.g. Voltage Rating"
                                value={attr.label}
                                onChange={e => handleAttrChange(attr.index, 'label', e.target.value)}
                                className="w-full bg-[#F5F2ED] border border-black/15 px-2.5 py-1 text-black focus:outline-none focus:border-black"
                              />
                            </td>
                            <td className="p-2">
                              <input
                                type="text"
                                placeholder="e.g. 120"
                                value={attr.value}
                                onChange={e => handleAttrChange(attr.index, 'value', e.target.value)}
                                className="w-full bg-[#F5F2ED] border border-black/15 px-2.5 py-1 text-black focus:outline-none focus:border-black"
                              />
                            </td>
                            <td className="p-2">
                              <input
                                type="text"
                                placeholder="e.g. V, in, A, dBA"
                                value={attr.uom}
                                onChange={e => handleAttrChange(attr.index, 'uom', e.target.value)}
                                className={`w-full bg-[#F5F2ED] border px-2.5 py-1 font-mono text-xs focus:outline-none ${
                                  isUomValid ? 'border-black/15 text-black' : 'border-rose-500 text-rose-700 bg-rose-50'
                                }`}
                              />
                            </td>
                            <td className="p-2 text-center">
                              <button
                                onClick={() => handleDeleteAttribute(attr.index)}
                                className="p-1 text-black/40 hover:text-rose-600 transition cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: FEATURES & SPECS */}
          {activeTab === 'features' && (
            <div className="space-y-4">
              <div className="bg-white p-4 border border-black/15 space-y-3 shadow-xs">
                <h3 className="font-bold text-black uppercase tracking-wider text-[11px]">Item Features (ITEM_FEATURES_1..20)</h3>
                <div className="space-y-2">
                  {editedProduct.ITEM_FEATURES?.map((feat, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <span className="w-6 text-black/50 font-mono text-center">{i + 1}.</span>
                      <input
                        type="text"
                        value={feat}
                        onChange={e => {
                          const nextFeats = [...(editedProduct.ITEM_FEATURES || [])];
                          nextFeats[i] = e.target.value;
                          setEditedProduct(prev => ({ ...prev, ITEM_FEATURES: nextFeats }));
                        }}
                        className="flex-1 bg-[#F5F2ED] border border-black/15 px-2.5 py-1.5 text-black focus:outline-none focus:border-black"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-white p-4 border border-black/15 shadow-xs">
                <div>
                  <label className="text-black/60 block mb-1 text-[10px] uppercase font-bold">Standard/Approvals</label>
                  <input
                    type="text"
                    value={editedProduct.Standard_Approvals || ''}
                    onChange={e => handleFieldChange('Standard_Approvals', e.target.value)}
                    className="w-full bg-[#F5F2ED] border border-black/15 px-2.5 py-1.5 text-black text-xs"
                  />
                </div>
                <div>
                  <label className="text-black/60 block mb-1 text-[10px] uppercase font-bold">Includes</label>
                  <input
                    type="text"
                    value={editedProduct.Includes || ''}
                    onChange={e => handleFieldChange('Includes', e.target.value)}
                    className="w-full bg-[#F5F2ED] border border-black/15 px-2.5 py-1.5 text-black text-xs"
                  />
                </div>
                <div>
                  <label className="text-black/60 block mb-1 text-[10px] uppercase font-bold">Selling UOM</label>
                  <input
                    type="text"
                    value={editedProduct.Selling_UOM || ''}
                    onChange={e => handleFieldChange('Selling_UOM', e.target.value)}
                    className="w-full bg-[#F5F2ED] border border-black/15 px-2.5 py-1.5 text-black text-xs"
                  />
                </div>
                <div>
                  <label className="text-black/60 block mb-1 text-[10px] uppercase font-bold">Warranty</label>
                  <input
                    type="text"
                    value={editedProduct.Warranty || ''}
                    onChange={e => handleFieldChange('Warranty', e.target.value)}
                    className="w-full bg-[#F5F2ED] border border-black/15 px-2.5 py-1.5 text-black text-xs"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: DIGITAL ASSETS */}
          {activeTab === 'assets' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white p-4 border border-black/15 space-y-3 shadow-xs">
                  <h3 className="font-bold text-black uppercase tracking-wider text-[11px] flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 opacity-70" />
                    Product Images
                  </h3>
                  <div>
                    <label className="text-black/60 block mb-1 text-[10px] uppercase font-bold">Product Image</label>
                    <input
                      type="text"
                      value={editedProduct.Product_Image || ''}
                      onChange={e => handleFieldChange('Product_Image', e.target.value)}
                      className="w-full bg-[#F5F2ED] border border-black/15 px-2.5 py-1.5 text-black font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-black/60 block mb-1 text-[10px] uppercase font-bold">Alternate Image 1</label>
                    <input
                      type="text"
                      value={editedProduct.Alternate_Image_1 || ''}
                      onChange={e => handleFieldChange('Alternate_Image_1', e.target.value)}
                      className="w-full bg-[#F5F2ED] border border-black/15 px-2.5 py-1.5 text-black font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-black/60 block mb-1 text-[10px] uppercase font-bold">MFR URL</label>
                    <input
                      type="text"
                      value={editedProduct.MFR_URL || ''}
                      onChange={e => handleFieldChange('MFR_URL', e.target.value)}
                      className="w-full bg-[#F5F2ED] border border-black/15 px-2.5 py-1.5 text-black text-xs"
                    />
                  </div>
                </div>

                <div className="bg-white p-4 border border-black/15 space-y-3 shadow-xs">
                  <h3 className="font-bold text-black uppercase tracking-wider text-[11px] flex items-center gap-2">
                    <FileText className="w-4 h-4 opacity-70" />
                    Technical Documents & Bulletins
                  </h3>
                  <div>
                    <label className="text-black/60 block mb-1 text-[10px] uppercase font-bold">Specification Sheet</label>
                    <input
                      type="text"
                      value={editedProduct.Specification_Sheet || ''}
                      onChange={e => handleFieldChange('Specification_Sheet', e.target.value)}
                      className="w-full bg-[#F5F2ED] border border-black/15 px-2.5 py-1.5 text-black font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-black/60 block mb-1 text-[10px] uppercase font-bold">Warranty Information</label>
                    <input
                      type="text"
                      value={editedProduct.Warranty_Information || ''}
                      onChange={e => handleFieldChange('Warranty_Information', e.target.value)}
                      className="w-full bg-[#F5F2ED] border border-black/15 px-2.5 py-1.5 text-black font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-black/60 block mb-1 text-[10px] uppercase font-bold">RoHS Compliant</label>
                    <input
                      type="text"
                      value={editedProduct.RoHS || ''}
                      onChange={e => handleFieldChange('RoHS', e.target.value)}
                      className="w-full bg-[#F5F2ED] border border-black/15 px-2.5 py-1.5 text-black text-xs"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: DIAGNOSTICS & VALIDATION */}
          {activeTab === 'diagnostics' && (
            <div className="space-y-4">
              {/* Confidence Score Breakdown */}
              <div className="bg-white p-4 border border-black/15 space-y-3 shadow-xs">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-black uppercase tracking-wider text-[11px]">Confidence Score Breakdown</h3>
                  <span className="text-2xl font-serif font-light text-black">
                    {editedProduct.confidence?.overall}%
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
                  <div className="bg-[#F5F2ED] p-2.5 border border-black/10">
                    <span className="text-black/60 block text-[10px] uppercase font-bold">Brand</span>
                    <strong className="text-black font-serif text-lg">{editedProduct.confidence?.brandScore}%</strong>
                  </div>
                  <div className="bg-[#F5F2ED] p-2.5 border border-black/10">
                    <span className="text-black/60 block text-[10px] uppercase font-bold">Taxonomy</span>
                    <strong className="text-black font-serif text-lg">{editedProduct.confidence?.taxonomyScore}%</strong>
                  </div>
                  <div className="bg-[#F5F2ED] p-2.5 border border-black/10">
                    <span className="text-black/60 block text-[10px] uppercase font-bold">Attributes</span>
                    <strong className="text-black font-serif text-lg">{editedProduct.confidence?.attributeScore}%</strong>
                  </div>
                  <div className="bg-[#F5F2ED] p-2.5 border border-black/10">
                    <span className="text-black/60 block text-[10px] uppercase font-bold">UOM</span>
                    <strong className="text-black font-serif text-lg">{editedProduct.confidence?.uomScore}%</strong>
                  </div>
                  <div className="bg-[#F5F2ED] p-2.5 border border-black/10">
                    <span className="text-black/60 block text-[10px] uppercase font-bold">Description</span>
                    <strong className="text-black font-serif text-lg">{editedProduct.confidence?.descriptionScore}%</strong>
                  </div>
                </div>
              </div>

              {/* Validation Issues */}
              <div className="bg-white p-4 border border-black/15 space-y-3 shadow-xs">
                <h3 className="font-bold text-black uppercase tracking-wider text-[11px]">Deterministic Validation Log</h3>
                {(editedProduct.validationIssues || []).length === 0 ? (
                  <div className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-900 flex items-center gap-2 text-xs">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                    <span>All deterministic rule validations passed with zero errors or warnings.</span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {editedProduct.validationIssues?.map((issue, idx) => (
                      <div
                        key={idx}
                        className={`p-3 border flex items-start gap-2.5 text-xs ${
                          issue.severity === 'error'
                            ? 'bg-rose-50 border-rose-300 text-rose-900'
                            : 'bg-amber-50 border-amber-300 text-amber-900'
                        }`}
                      >
                        <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                        <div>
                          <div className="font-bold text-xs">
                            [{issue.ruleId}] Field: <span className="font-mono">{issue.field}</span>
                          </div>
                          <p className="text-xs mt-0.5">{issue.message}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-[#EBE7E0] border-t border-black/15 flex items-center justify-between text-xs text-black/60">
          <div>
            Method: <strong className="text-black uppercase font-mono">{editedProduct.method}</strong> &bull; Latency: <strong className="text-black font-mono">{editedProduct.processingTimeMs || 2} ms</strong>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-white hover:bg-[#F5F2ED] text-black border border-black/20 text-xs font-bold uppercase tracking-wider transition cursor-pointer"
            >
              Close
            </button>
            <button
              onClick={() => handleSave()}
              className="px-4 py-2 bg-black hover:bg-black/80 text-[#F5F2ED] text-xs font-bold uppercase tracking-wider transition cursor-pointer shadow-xs"
            >
              {saveSuccess ? 'Saved Changes!' : 'Apply & Save'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
