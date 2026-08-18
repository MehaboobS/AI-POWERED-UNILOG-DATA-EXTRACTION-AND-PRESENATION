import React, { useState, useMemo } from 'react';
import {
  Search,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  ExternalLink,
  Filter,
  Check,
  X,
  ChevronLeft,
  ChevronRight,
  Package
} from 'lucide-react';
import { EnrichedProduct } from '../types';

interface ProductTableProps {
  products: EnrichedProduct[];
  onSelectProduct: (product: EnrichedProduct) => void;
  onQuickApprove: (productId: string) => void;
  onQuickReject: (productId: string) => void;
  onAiEnhance: (product: EnrichedProduct) => void;
  onBatchApprove: (productIds: string[]) => void;
}

export const ProductTable: React.FC<ProductTableProps> = ({
  products,
  onSelectProduct,
  onQuickApprove,
  onQuickReject,
  onAiEnhance,
  onBatchApprove
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'approved' | 'review'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 15;

  // Extract unique categories
  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach(p => {
      if (p.Product_Name) set.add(p.Product_Name);
    });
    return Array.from(set).sort();
  }, [products]);

  // Filtered products
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      // Status filter
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;

      // Category filter
      if (categoryFilter !== 'all' && p.Product_Name !== categoryFilter) return false;

      // Search filter
      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase();
        const matchMpn = p.Mfg_Part_Num.toLowerCase().includes(term);
        const matchDesc = p.Part_Desc.toLowerCase().includes(term);
        const matchBrand = p.BRAND_NAME.toLowerCase().includes(term);
        const matchMfr = p.MANUFACTURER_NAME.toLowerCase().includes(term);
        const matchClasspath = p.Classpath.toLowerCase().includes(term);
        if (!matchMpn && !matchDesc && !matchBrand && !matchMfr && !matchClasspath) return false;
      }

      return true;
    });
  }, [products, statusFilter, categoryFilter, searchTerm]);

  // Pagination slice
  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const pagedProducts = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredProducts.slice(start, start + pageSize);
  }, [filteredProducts, currentPage, pageSize]);

  // Selection handlers
  const toggleSelectAll = () => {
    if (selectedIds.size === pagedProducts.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(pagedProducts.map(p => p.id)));
    }
  };

  const toggleSelectRow = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  return (
    <div className="bg-[#F5F2ED] flex-1 flex flex-col px-4 sm:px-6 lg:px-8 py-4">
      <div className="max-w-7xl mx-auto w-full flex-1 flex flex-col">
        {/* Section Header & Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-3">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-black/60 block mb-0.5">
              02. Active Catalogue Inference Log
            </span>
            <h2 className="text-xl sm:text-2xl font-serif italic font-light text-[#1A1A1A]">
              Product Repository & Attribute Grid
            </h2>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Search */}
            <div className="relative min-w-[200px] sm:min-w-[280px]">
              <Search className="w-3.5 h-3.5 text-black/40 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search MPN, description, brand, classpath..."
                value={searchTerm}
                onChange={e => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full bg-white border border-black/20 text-[#1A1A1A] text-xs rounded-none pl-8 pr-6 py-1.5 placeholder-black/40 focus:outline-none focus:border-black transition"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-black/40 hover:text-black"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center bg-[#EBE7E0] border border-black/15 p-0.5 text-xs">
              <button
                onClick={() => { setStatusFilter('all'); setCurrentPage(1); }}
                className={`px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider transition cursor-pointer ${
                  statusFilter === 'all' ? 'bg-black text-[#F5F2ED]' : 'text-black/60 hover:text-black'
                }`}
              >
                All ({products.length})
              </button>
              <button
                onClick={() => { setStatusFilter('approved'); setCurrentPage(1); }}
                className={`px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider transition cursor-pointer ${
                  statusFilter === 'approved' ? 'bg-emerald-800 text-[#F5F2ED]' : 'text-black/60 hover:text-black'
                }`}
              >
                Approved ({products.filter(p => p.status === 'approved').length})
              </button>
              <button
                onClick={() => { setStatusFilter('review'); setCurrentPage(1); }}
                className={`px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider transition cursor-pointer ${
                  statusFilter === 'review' ? 'bg-amber-800 text-[#F5F2ED]' : 'text-black/60 hover:text-black'
                }`}
              >
                Review ({products.filter(p => p.status === 'review').length})
              </button>
            </div>

            {/* Category dropdown */}
            <div className="flex items-center gap-1.5 bg-white border border-black/20 px-2 py-1.5 text-xs">
              <Filter className="w-3 h-3 text-black/40" />
              <select
                value={categoryFilter}
                onChange={e => { setCategoryFilter(e.target.value); setCurrentPage(1); }}
                className="bg-transparent text-[#1A1A1A] focus:outline-none text-xs cursor-pointer font-sans"
              >
                <option value="all">All Taxonomies</option>
                {categories.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Bulk approve button */}
            {selectedIds.size > 0 && (
              <button
                onClick={() => {
                  onBatchApprove(Array.from(selectedIds));
                  setSelectedIds(new Set());
                }}
                className="px-3 py-1.5 bg-black text-[#F5F2ED] text-xs font-bold uppercase tracking-wider transition cursor-pointer flex items-center gap-1 shadow-xs"
              >
                <Check className="w-3 h-3" />
                Approve {selectedIds.size} Selected
              </button>
            )}
          </div>
        </div>

        {/* Editorial Table Container */}
        <div className="bg-white border border-black/15 shadow-xs overflow-x-auto flex-1">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#EBE7E0] text-black/70 border-b border-black/15 uppercase text-[10px] font-bold tracking-wider">
                <th className="p-3 w-10 text-center">
                  <input
                    type="checkbox"
                    checked={pagedProducts.length > 0 && selectedIds.size === pagedProducts.length}
                    onChange={toggleSelectAll}
                    className="accent-black cursor-pointer"
                  />
                </th>
                <th className="p-3">Part # & Name</th>
                <th className="p-3">Raw Description</th>
                <th className="p-3">Resolved MFR & Brand</th>
                <th className="p-3">Taxonomy Classpath</th>
                <th className="p-3">Invoice Desc (40ch)</th>
                <th className="p-3">Specs Extracted</th>
                <th className="p-3 text-center">Confidence</th>
                <th className="p-3 text-center">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5 font-sans">
              {pagedProducts.length === 0 ? (
                <tr>
                  <td colSpan={10} className="p-12 text-center text-black/50">
                    <p className="font-serif italic text-base text-black/70 mb-1">No catalogue records found</p>
                    <p className="text-xs">Try broadening your search query or resetting filters.</p>
                  </td>
                </tr>
              ) : (
                pagedProducts.map((product, idx) => {
                  const isSelected = selectedIds.has(product.id);
                  const confidence = product.confidence?.overall ?? 90;

                  return (
                    <tr
                      key={product.id}
                      className={`hover:bg-[#F5F2ED]/70 transition cursor-pointer ${
                        idx % 2 === 1 ? 'bg-[#F9F8F6]' : 'bg-white'
                      } ${isSelected ? 'bg-[#EBE7E0]' : ''}`}
                      onClick={() => onSelectProduct(product)}
                    >
                      {/* Checkbox */}
                      <td className="p-3 text-center" onClick={e => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectRow(product.id)}
                          className="accent-black cursor-pointer"
                        />
                      </td>

                      {/* Part Number & Product Name */}
                      <td className="p-3 whitespace-nowrap">
                        <div className="font-mono font-bold text-[#1A1A1A] text-xs">{product.Mfg_Part_Num}</div>
                        <div className="text-[11px] text-black/60 font-serif italic">{product.Product_Name}</div>
                      </td>

                      {/* Raw Description */}
                      <td className="p-3 max-w-xs">
                        <div className="line-clamp-2 text-xs text-black/80 font-mono text-[11px]" title={product.Part_Desc}>
                          {product.Part_Desc}
                        </div>
                        <div className="text-[10px] text-black/40 mt-0.5 truncate">
                          MFR: {product.raw.Part_Manuf}
                        </div>
                      </td>

                      {/* Resolved MFR & Brand */}
                      <td className="p-3 whitespace-nowrap">
                        <div className="font-bold text-[#1A1A1A] flex items-center gap-1.5">
                          <span>{product.BRAND_NAME}</span>
                          {product.TRADE_NAME && (
                            <span className="text-[9px] font-mono bg-[#EBE7E0] px-1 py-0.2 border border-black/10 text-black/70">
                              {product.TRADE_NAME}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-black/60 truncate max-w-[190px]" title={product.MANUFACTURER_NAME}>
                          {product.MANUFACTURER_NAME}
                        </div>
                      </td>

                      {/* Classpath */}
                      <td className="p-3 max-w-[180px]">
                        <div className="text-[11px] text-black/80 truncate font-mono text-[10px]" title={product.Classpath}>
                          {product.Classpath}
                        </div>
                        <div className="text-[10px] text-black/50">
                          {product.Dept} &gt; {product.Class}
                        </div>
                      </td>

                      {/* INVOICE_DESC */}
                      <td className="p-3 max-w-[190px]">
                        <span className="font-mono text-[10px] bg-[#EBE7E0] text-black font-semibold px-1.5 py-0.5 border border-black/10 truncate block" title={product.INVOICE_DESC}>
                          {product.INVOICE_DESC}
                        </span>
                      </td>

                      {/* Extracted Specs */}
                      <td className="p-3 max-w-[170px]">
                        <div className="flex flex-wrap gap-1">
                          {product.attributes?.slice(0, 3).map((attr, i) => (
                            <span key={i} className="text-[9px] font-mono bg-[#F5F2ED] text-black/80 px-1 py-0.5 border border-black/10">
                              {attr.value}{attr.uom ? ' ' + attr.uom : ''}
                            </span>
                          ))}
                          {(product.attributes?.length || 0) > 3 && (
                            <span className="text-[9px] text-black/50 font-mono">
                              +{(product.attributes?.length || 0) - 3}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Confidence Score */}
                      <td className="p-3 text-center whitespace-nowrap">
                        <span className="font-mono font-bold text-xs text-black">
                          {confidence}%
                        </span>
                      </td>

                      {/* Status */}
                      <td className="p-3 text-center whitespace-nowrap">
                        {product.status === 'approved' ? (
                          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100/70 px-2 py-0.5 border border-emerald-300">
                            OK
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold uppercase tracking-wider text-orange-800 bg-orange-100/70 px-2 py-0.5 border border-orange-300">
                            REVIEW
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="p-3 text-right whitespace-nowrap" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => onAiEnhance(product)}
                            title="Deep AI Gemini Refinement"
                            className="p-1.5 text-black hover:bg-black hover:text-[#F5F2ED] border border-black/15 transition cursor-pointer"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                          </button>
                          {product.status !== 'approved' ? (
                            <button
                              onClick={() => onQuickApprove(product.id)}
                              title="Approve SKU"
                              className="p-1.5 text-emerald-800 hover:bg-emerald-800 hover:text-white border border-emerald-700/30 transition cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <button
                              onClick={() => onQuickReject(product.id)}
                              title="Send to Review"
                              className="p-1.5 text-amber-800 hover:bg-amber-800 hover:text-white border border-amber-700/30 transition cursor-pointer"
                            >
                              <AlertTriangle className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            onClick={() => onSelectProduct(product)}
                            title="Inspect 100+ Columns"
                            className="p-1.5 text-black/70 hover:bg-black hover:text-[#F5F2ED] border border-black/15 transition cursor-pointer"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="p-3 bg-[#EBE7E0] border-x border-b border-black/15 flex items-center justify-between text-xs text-black/60">
          <div>
            Showing <strong className="text-black">{filteredProducts.length > 0 ? (currentPage - 1) * pageSize + 1 : 0}</strong> to{' '}
            <strong className="text-black">{Math.min(currentPage * pageSize, filteredProducts.length)}</strong> of{' '}
            <strong className="text-black">{filteredProducts.length.toLocaleString()}</strong> items
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-2.5 py-1 bg-white hover:bg-[#F5F2ED] text-black border border-black/20 text-xs font-bold uppercase tracking-wider disabled:opacity-40 transition cursor-pointer flex items-center gap-1"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Prev
            </button>
            <span className="text-black px-1 font-mono font-semibold">
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-2.5 py-1 bg-white hover:bg-[#F5F2ED] text-black border border-black/20 text-xs font-bold uppercase tracking-wider disabled:opacity-40 transition cursor-pointer flex items-center gap-1"
            >
              Next
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
