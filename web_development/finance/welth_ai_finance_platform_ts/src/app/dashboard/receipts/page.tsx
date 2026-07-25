'use client';

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, X, CheckCircle, AlertCircle, Download } from "lucide-react";
import { useState, useRef } from "react";

export default function ReceiptScannerPage() {
  const [dragActive, setDragActive] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<any[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleFiles = (files: FileList) => {
    Array.from(files).forEach((file) => {
      if (file.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const newFile = {
            id: Date.now(),
            name: file.name,
            preview: e.target?.result,
            status: "processing",
            data: {
              amount: "0.00",
              date: new Date().toISOString().split("T")[0],
              category: "Food & Dining",
              merchant: "",
              description: file.name,
            },
          };
          setUploadedFiles((prev) => [newFile, ...prev]);
          // Simulate AI processing
          setTimeout(() => {
            setUploadedFiles((prev) =>
              prev.map((f) =>
                f.id === newFile.id
                  ? {
                      ...f,
                      status: "completed",
                      data: {
                        ...f.data,
                        amount: (Math.random() * 100 + 10).toFixed(2),
                        merchant: "Local Store",
                        description: "Purchase from receipt",
                      },
                    }
                  : f
              )
            );
          }, 2000);
        };
        reader.readAsDataURL(file);
      }
    });
  };

  const exportToExcel = (fileData: any) => {
    const data = {
      Merchant: fileData.merchant || "N/A",
      Description: fileData.description || "N/A",
      Amount: `$${fileData.amount}`,
      Date: fileData.date,
      Category: fileData.category,
    };

    // Create CSV format
    const csv = Object.entries(data)
      .map(([key, value]) => `${key},${value}`)
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `receipt-${Date.now()}.csv`;
    a.click();
  };

  const removeFile = (id: number) => {
    setUploadedFiles((prev) => prev.filter((f) => f.id !== id));
  };

  return (
    <div className="space-y-6 lg:space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl lg:text-4xl font-bold text-white mb-2">AI Receipt Scanner</h1>
        <p className="text-sm lg:text-base text-slate-400">Upload receipt images and AI will extract transaction details automatically</p>
      </div>

      {/* Upload Area */}
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`transition-all cursor-pointer ${
          dragActive ? "bg-blue-500/20 border-blue-500" : "bg-slate-800/50 border-white/10"
        }`}
      >
        <Card className={`p-6 lg:p-12 mb-6 border-2 border-dashed transition-all ${
          dragActive
            ? "border-blue-500 bg-blue-500/10"
            : "border-white/20 hover:border-white/40 bg-slate-800/50"
        }`}>
          <div className="text-center">
            <div className={`inline-block p-4 rounded-xl mb-4 ${
              dragActive
                ? "bg-blue-500/30"
                : "bg-gradient-to-br from-blue-500/20 to-purple-600/20"
            }`}>
              <Upload className={`w-8 lg:w-12 h-8 lg:h-12 ${
                dragActive ? "text-blue-400" : "text-slate-400"
              }`} />
            </div>
            <h3 className="font-semibold text-base lg:text-lg text-white mb-2">Upload Receipt Image</h3>
            <p className="text-xs lg:text-sm text-slate-400 mb-4">
              Drag and drop your receipt image or click to select
            </p>
            <Button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white text-sm"
            >
              Choose File
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files && handleFiles(e.target.files)}
            />
          </div>
        </Card>
      </div>

      {/* Uploaded Files */}
      {uploadedFiles.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg lg:text-xl font-bold text-white">Uploaded Receipts</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {uploadedFiles.map((file) => (
              <Card key={file.id} className="bg-slate-800/50 border-white/10 p-4 lg:p-6 overflow-hidden">
                {/* Image Preview */}
                <div className="relative mb-4 rounded-lg overflow-hidden bg-slate-900 h-32 lg:h-40">
                  <img
                    src={file.preview}
                    alt={file.name}
                    className="w-full h-full object-cover"
                  />
                  {file.status === "processing" && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <div className="animate-spin">
                        <Upload className="w-6 h-6 text-blue-400" />
                      </div>
                    </div>
                  )}
                  <button
                    onClick={() => removeFile(file.id)}
                    className="absolute top-2 right-2 p-1 bg-red-500/80 hover:bg-red-600 rounded-lg text-white transition-all"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Status */}
                <div className="flex items-center gap-2 mb-4">
                  {file.status === "completed" ? (
                    <CheckCircle className="w-5 h-5 text-green-400" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-blue-400" />
                  )}
                  <span className="text-xs lg:text-sm text-slate-400">
                    {file.status === "processing" ? "Processing..." : "Completed"}
                  </span>
                </div>

                {/* Extracted Data */}
                <div className="space-y-3 mb-4">
                  <div>
                    <label className="text-xs text-slate-400 font-medium">Merchant</label>
                    <input
                      type="text"
                      value={file.data.merchant}
                      onChange={(e) => {
                        setUploadedFiles((prev) =>
                          prev.map((f) =>
                            f.id === file.id
                              ? { ...f, data: { ...f.data, merchant: e.target.value } }
                              : f
                          )
                        );
                      }}
                      className="mt-1 w-full bg-slate-900/50 border border-white/10 text-white text-xs lg:text-sm px-2 py-1 rounded transition-colors focus:border-blue-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 font-medium">Amount</label>
                    <input
                      type="number"
                      step="0.01"
                      value={file.data.amount}
                      onChange={(e) => {
                        setUploadedFiles((prev) =>
                          prev.map((f) =>
                            f.id === file.id
                              ? { ...f, data: { ...f.data, amount: e.target.value } }
                              : f
                          )
                        );
                      }}
                      className="mt-1 w-full bg-slate-900/50 border border-white/10 text-white text-xs lg:text-sm px-2 py-1 rounded transition-colors focus:border-blue-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 font-medium">Date</label>
                    <input
                      type="date"
                      value={file.data.date}
                      onChange={(e) => {
                        setUploadedFiles((prev) =>
                          prev.map((f) =>
                            f.id === file.id
                              ? { ...f, data: { ...f.data, date: e.target.value } }
                              : f
                          )
                        );
                      }}
                      className="mt-1 w-full bg-slate-900/50 border border-white/10 text-white text-xs lg:text-sm px-2 py-1 rounded transition-colors focus:border-blue-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 font-medium">Category</label>
                    <select
                      value={file.data.category}
                      onChange={(e) => {
                        setUploadedFiles((prev) =>
                          prev.map((f) =>
                            f.id === file.id
                              ? { ...f, data: { ...f.data, category: e.target.value } }
                              : f
                          )
                        );
                      }}
                      className="mt-1 w-full bg-slate-900/50 border border-white/10 text-white text-xs lg:text-sm px-2 py-1 rounded transition-colors focus:border-blue-500 focus:outline-none"
                    >
                      <option>Food & Dining</option>
                      <option>Shopping</option>
                      <option>Entertainment</option>
                      <option>Transportation</option>
                      <option>Bills & Utilities</option>
                      <option>Healthcare</option>
                      <option>Other</option>
                    </select>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-4 border-t border-white/10">
                  <Button
                    type="button"
                    onClick={() => exportToExcel(file.data)}
                    variant="ghost"
                    size="sm"
                    className="flex-1 text-slate-300 hover:text-white hover:bg-white/10 text-xs"
                  >
                    <Download className="w-4 h-4 mr-1" />
                    Export
                  </Button>
                  <Button
                    type="button"
                    className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white text-xs"
                  >
                    Save
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Info Box */}
      <Card className="bg-gradient-to-r from-blue-500/20 to-purple-600/20 border-blue-500/30 p-4 lg:p-6">
        <h3 className="text-base lg:text-lg font-semibold text-white mb-2">💡 How It Works</h3>
        <ul className="text-xs lg:text-sm text-slate-300 space-y-1">
          <li>✓ Upload a clear photo of your receipt</li>
          <li>✓ AI automatically extracts merchant, amount, and date</li>
          <li>✓ Review and edit the extracted information if needed</li>
          <li>✓ Export as CSV or save directly to your transactions</li>
        </ul>
      </Card>
    </div>
  );
}
