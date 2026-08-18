import React, { useState } from 'react';
import {
  X,
  Upload,
  FileSpreadsheet,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';
import Papa from 'papaparse';
import { RawProduct } from '../types';

interface CsvUploaderModalProps {
  onClose: () => void;
  onUploadProducts: (newRawProducts: RawProduct[]) => void;
}

export const CsvUploaderModal: React.FC<CsvUploaderModalProps> = ({
  onClose,
  onUploadProducts
}) => {
  const [parsedData, setParsedData] = useState<RawProduct[] | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const processCsvFile = (file: File) => {
    setErrorMsg(null);
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const rows = results.data as any[];
        if (!rows || rows.length === 0) {
          setErrorMsg('Uploaded CSV is empty.');
          return;
        }

        // Map column variations
        const mapped: RawProduct[] = rows.map((r, i) => ({
          id: `uploaded-${i + 1}`,
          Mfg_Part_Num: r.Mfg_Part_Num || r.Part_Num || r.MPN || r.SKU || `ITEM-${i + 1}`,
          Part_Desc: r.Part_Desc || r.Description || r.Desc || '',
          E1_Brand: r.E1_Brand || r.Brand || '',
          Unilog_Brand: r.Unilog_Brand || '',
          DIB_Brand: r.DIB_Brand || '',
          Part_Manuf: r.Part_Manuf || r.Manufacturer || r.MFR || ''
        }));

        setParsedData(mapped);
      },
      error: (err) => {
        setErrorMsg(`Failed to parse CSV: ${err.message}`);
      }
    });
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processCsvFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processCsvFile(e.target.files[0]);
    }
  };

  const handleApply = () => {
    if (parsedData && parsedData.length > 0) {
      onUploadProducts(parsedData);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-150">
      <div className="bg-[#F5F2ED] border-2 border-black w-full max-w-xl flex flex-col shadow-2xl overflow-hidden text-[#1A1A1A]">
        {/* Header */}
        <div className="p-4 bg-[#EBE7E0] border-b border-black/15 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 border border-black bg-white text-black">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-serif font-bold text-black">
                Upload Custom Catalogue CSV
              </h2>
              <p className="text-xs text-black/60 font-sans">
                Ingest raw supplier records for pipeline processing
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

        {/* Body */}
        <div className="p-6 space-y-4 text-xs bg-[#F5F2ED]">
          <div
            onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleFileDrop}
            className={`border-2 border-dashed p-8 text-center transition cursor-pointer ${
              isDragging
                ? 'border-black bg-[#EBE7E0]'
                : 'border-black/20 bg-white hover:bg-[#F9F8F6]'
            }`}
          >
            <input
              type="file"
              accept=".csv"
              onChange={handleFileInput}
              className="hidden"
              id="csv-file-input"
            />
            <label htmlFor="csv-file-input" className="cursor-pointer block space-y-3">
              <FileSpreadsheet className="w-10 h-10 mx-auto text-black opacity-60" />
              <div>
                <p className="font-serif font-bold text-base text-black mb-1">
                  Drag and drop CSV here, or click to browse
                </p>
                <p className="text-black/60 text-xs font-sans">
                  Expected headers: <code className="bg-[#EBE7E0] px-1 py-0.5 border border-black/10 font-mono">Mfg_Part_Num</code>, <code className="bg-[#EBE7E0] px-1 py-0.5 border border-black/10 font-mono">Part_Desc</code>, <code className="bg-[#EBE7E0] px-1 py-0.5 border border-black/10 font-mono">Part_Manuf</code>
                </p>
              </div>
            </label>
          </div>

          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-300 text-rose-900 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-700" />
              <span>{errorMsg}</span>
            </div>
          )}

          {parsedData && (
            <div className="p-4 bg-white border border-black/15 flex items-center justify-between shadow-xs">
              <div className="flex items-center gap-2 text-emerald-900 font-bold">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                <span>Successfully parsed {parsedData.length} records</span>
              </div>
              <span className="text-black/60 text-xs font-mono">Ready to enrich</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-[#EBE7E0] border-t border-black/15 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-white hover:bg-[#F5F2ED] text-black border border-black/20 text-xs font-bold uppercase tracking-wider transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleApply}
            disabled={!parsedData}
            className="px-5 py-2 bg-black hover:bg-black/80 text-[#F5F2ED] text-xs font-bold uppercase tracking-wider transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shadow-xs"
          >
            Load & Ingest
          </button>
        </div>
      </div>
    </div>
  );
};
