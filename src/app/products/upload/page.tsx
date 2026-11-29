// src/app/products/upload/page.tsx
"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ChevronLeft,
  Upload,
  Download,
  FileSpreadsheet,
  CheckCircle,
  // XCircle,
  AlertCircle,
  Loader2,
  FileText,
  Trash2,
  Eye,
} from "lucide-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
// import { Button } from "@/components/ui/button";
import { Button, toast } from "@/components/ui/index";
// import { productApi } from "@/lib/apiService";
import { cn } from "@/lib/utils";
import { getAccessToken } from "@/lib/api";

interface UploadSummary {
  total: number;
  imported: number;
  failed: number;
  errors: Array<{
    row: number;
    message: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    data?: any;
  }>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  products: any[];
}

interface UploadError {
  row?: number;
  message: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data?: any;
}

export default function UploadProductsPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [summary, setSummary] = useState<UploadSummary | null>(null);
  const [errors, setErrors] = useState<UploadError[]>([]);
  const [showErrors, setShowErrors] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [uploadComplete, setUploadComplete] = useState(false);

  const baseURL = process.env.NEXT_PUBLIC_API_URL + "/api/v1";

  // Template ডাউনলোড
  const handleDownloadTemplate = async () => {
    try {
      // setDownloading(true);
      const token = getAccessToken();

      console.log(
        "Downloading from:",
        `${baseURL}/products/upload/excel/template`,
      );

      const response = await fetch(
        `${baseURL}/products/upload/excel/template`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept:
              "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          },
        },
      );

      console.log("Response status:", response.status);
      console.log("Response headers:", Object.fromEntries(response.headers));

      if (!response.ok) {
        const text = await response.text();
        console.error("Error response:", text);
        throw new Error(`HTTP ${response.status}: ${text}`);
      }

      const blob = await response.blob();
      console.log("Blob received:", {
        size: blob.size,
        type: blob.type,
      });

      if (blob.size === 0) {
        throw new Error("File is empty");
      }

      // ব্লব থেকে ডাউনলোড লিংক
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "product_template.xlsx";
      link.style.display = "none";
      document.body.appendChild(link);
      link.click();

      // Cleanup
      setTimeout(() => {
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      }, 1000);

      toast({
        title: `Template downloaded successfully!`,
        variant: "success",
      });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      console.error("Download error:", error);
      toast({
        title: error.message || "Failed to download template",
        variant: "destructive",
      });
    } finally {
      //     setDownloading(false);
    }
  };

  // File handle
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      validateAndSetFile(selectedFile);
    }
  };

  const validateAndSetFile = (selectedFile: File) => {
    // File type validation
    const validTypes = [
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", // .xlsx
      "application/vnd.ms-excel", // .xls
      "text/csv", // .csv
    ];

    if (!validTypes.includes(selectedFile.type)) {
      toast({
        title:
          "Invalid file type. Please upload Excel (.xlsx, .xls) or CSV file.",
        variant: "destructive",
      });
      return;
    }

    // File size validation (5MB)
    if (selectedFile.size > 5 * 1024 * 1024) {
      toast({
        title: "File size exceeds 5MB limit.",
        variant: "destructive",
      });
      return;
    }

    setFile(selectedFile);
    setSummary(null);
    setErrors([]);
    setUploadComplete(false);
  };

  // Drag and drop handlers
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

    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      validateAndSetFile(droppedFile);
    }
  };

  // Upload handler
  // src/app/products/upload/page.tsx - handleUpload ফাংশনটি প্রতিস্থাপন করুন

  const handleUpload = async () => {
    if (!file) {
      toast({
        title: "Please select a file first.",
        variant: "destructive",
      });
      return;
    }

    setUploading(true);
    setUploadComplete(false);

    try {
      const token = getAccessToken();
      const formData = new FormData();
      formData.append("file", file, file.name);

      console.log("Uploading file:", {
        name: file.name,
        size: file.size,
        type: file.type,
      });

      const response = await fetch(`${baseURL}/products/upload/excel`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
        credentials: "include",
      });

      // Response টি JSON হিসেবে পার্স করুন
      const result = await response.json();
      console.log("Upload result:", result);

      // Error handling
      if (!response.ok) {
        // যদি ব্যাকএন্ড থেকে errors অ্যারে আসে
        if (result.errors && Array.isArray(result.errors)) {
          setErrors(result.errors);
          setUploadComplete(true);
          // summary সেট করুন (যদি থাকে)
          if (result.total !== undefined) {
            setSummary({
              total: result.total || 0,
              imported: result.imported || 0,
              failed: result.failed || 0,
              errors: result.errors || [],
              products: result.products || [],
            });
          }
          toast({
            title: `Upload completed with ${result.errors.length} error(s)`,
            variant: "destructive",
          });
          return;
        }

        throw new Error(result.message || "Upload failed");
      }

      // Success - summary সেট করুন
      setSummary({
        total: result.total || 0,
        imported: result.imported || 0,
        failed: result.failed || 0,
        errors: result.errors || [],
        products: result.products || [],
      });

      setErrors(result.errors || []);
      setUploadComplete(true);

      // Toast message
      if (result.imported > 0 && result.failed === 0) {
        toast({
          title: `✅ Upload complete! ${result.imported} products imported successfully.`,
          variant: "success",
        });
      } else if (result.imported > 0 && result.failed > 0) {
        toast({
          title: `⚠️ ${result.imported} products imported, ${result.failed} failed.`,
          variant: "destructive",
        });
      } else if (result.imported === 0 && result.failed > 0) {
        toast({
          title: `❌ All ${result.failed} products failed to import. Please check errors.`,
          variant: "destructive",
        });
      } else {
        toast({
          title: "No products were processed.",
          variant: "default",
        });
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      console.error("Upload error:", error);

      // Error response এ errors থাকলে দেখান
      if (error?.errors && Array.isArray(error.errors)) {
        setErrors(error.errors);
        setUploadComplete(true);
        setSummary({
          total: error.total || 0,
          imported: 0,
          failed: error.errors.length,
          errors: error.errors,
          products: [],
        });
      }

      toast({
        title: error.message || "Failed to upload products",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  // Reset everything
  const handleReset = () => {
    setFile(null);
    setSummary(null);
    setErrors([]);
    setUploadComplete(false);
    setShowErrors(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Remove file
  const handleRemoveFile = () => {
    handleReset();
  };

  // Navigate to products list
  const handleViewProducts = () => {
    router.push("/products");
  };

  return (
    <AdminLayout title="Bulk Upload Products">
      <div className="max-w-5xl">
        {/* Breadcrumb */}
        <div className="flex items-center gap-3 mb-6">
          <Link
            href="/products"
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </Link>
          <div>
            <h2 className="text-base font-bold text-gray-900">
              Bulk Upload Products
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Upload multiple products at once using Excel file
            </p>
          </div>
        </div>

        {/* Main content */}
        <div className="bg-white rounded-2xl border p-6">
          {/* Upload steps */}
          <div className="flex items-center gap-4 mb-8">
            <div className="flex items-center gap-2">
              <div
                className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold",
                  file ? "bg-brand text-white" : "bg-gray-200 text-gray-500",
                )}
              >
                1
              </div>
              <span
                className={cn(
                  "text-sm font-medium",
                  file ? "text-brand" : "text-gray-400",
                )}
              >
                Select File
              </span>
            </div>
            <div className="flex-1 h-0.5 bg-gray-200">
              <div
                className={cn(
                  "h-0.5 bg-brand transition-all duration-500",
                  file ? "w-full" : "w-0",
                )}
              />
            </div>
            <div className="flex items-center gap-2">
              <div
                className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold",
                  uploading
                    ? "bg-blue-500 text-white"
                    : uploadComplete
                      ? "bg-green-500 text-white"
                      : "bg-gray-200 text-gray-500",
                )}
              >
                {uploading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : uploadComplete ? (
                  <CheckCircle className="w-4 h-4" />
                ) : (
                  2
                )}
              </div>
              <span
                className={cn(
                  "text-sm font-medium",
                  uploading
                    ? "text-blue-500"
                    : uploadComplete
                      ? "text-green-500"
                      : "text-gray-400",
                )}
              >
                Upload
              </span>
            </div>
            <div className="flex-1 h-0.5 bg-gray-200">
              <div
                className={cn(
                  "h-0.5 transition-all duration-500",
                  uploadComplete ? "bg-green-500 w-full" : "w-0",
                )}
              />
            </div>
            <div className="flex items-center gap-2">
              <div
                className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold",
                  uploadComplete
                    ? "bg-green-500 text-white"
                    : "bg-gray-200 text-gray-500",
                )}
              >
                {uploadComplete ? <CheckCircle className="w-4 h-4" /> : 3}
              </div>
              <span
                className={cn(
                  "text-sm font-medium",
                  uploadComplete ? "text-green-500" : "text-gray-400",
                )}
              >
                Complete
              </span>
            </div>
          </div>

          {/* Upload area */}
          {!uploadComplete && (
            <>
              {/* Template download button */}
              <div className="flex justify-end mb-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDownloadTemplate}
                  className="gap-2"
                >
                  <Download className="w-4 h-4" />
                  Download Template
                </Button>
              </div>

              {/* Drop zone */}
              <div
                className={cn(
                  "relative border-2 border-dashed rounded-xl p-8 transition-all duration-200",
                  dragActive
                    ? "border-brand bg-brand/5"
                    : "border-gray-300 hover:border-brand/40",
                  file ? "bg-green-50 border-green-300" : "bg-gray-50",
                )}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                {file ? (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center">
                        <FileSpreadsheet className="w-6 h-6 text-green-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{file.name}</p>
                        <p className="text-sm text-gray-500">
                          {(file.size / 1024).toFixed(1)} KB •
                          {file.type === "text/csv" ? " CSV" : " Excel"} file
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={handleRemoveFile}
                      className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                ) : (
                  <div className="text-center">
                    <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                      <Upload className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="text-gray-600 font-medium mb-1">
                      Drop your Excel file here
                    </p>
                    <p className="text-sm text-gray-400 mb-4">
                      or click to browse files (XLSX, XLS, CSV)
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => fileInputRef.current?.click()}
                      className="gap-2"
                    >
                      <FileText className="w-4 h-4" />
                      Browse Files
                    </Button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".xlsx,.xls,.csv"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </div>
                )}
              </div>

              {/* Actions */}
              {file && (
                <div className="flex items-center gap-3 mt-6">
                  <Button
                    variant="brand"
                    className="gap-2 flex-1"
                    onClick={handleUpload}
                    disabled={uploading}
                  >
                    {uploading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4" />
                        Upload Products
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleReset}
                    disabled={uploading}
                  >
                    Cancel
                  </Button>
                </div>
              )}
            </>
          )}

          {/* Upload summary */}
          {uploadComplete && summary && (
            <div className="space-y-6">
              {/* Summary stats */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-gray-50 rounded-xl p-4 text-center">
                  <p className="text-2xl font-bold text-gray-900">
                    {summary.total}
                  </p>
                  <p className="text-sm text-gray-500">Total Products</p>
                </div>
                <div className="bg-green-50 rounded-xl p-4 text-center border border-green-200">
                  <p className="text-2xl font-bold text-green-600">
                    {summary.imported}
                  </p>
                  <p className="text-sm text-gray-500">Successfully Imported</p>
                </div>
                <div
                  className={cn(
                    "rounded-xl p-4 text-center border",
                    summary.failed > 0
                      ? "bg-red-50 border-red-200"
                      : "bg-gray-50 border-transparent",
                  )}
                >
                  <p
                    className={cn(
                      "text-2xl font-bold",
                      summary.failed > 0 ? "text-red-600" : "text-gray-900",
                    )}
                  >
                    {summary.failed}
                  </p>
                  <p className="text-sm text-gray-500">Failed</p>
                </div>
              </div>

              {/* Errors list - আপডেটেড */}
              {errors.length > 0 && (
                <div className="border border-red-200 rounded-xl overflow-hidden">
                  <button
                    onClick={() => setShowErrors(!showErrors)}
                    className="w-full flex items-center justify-between p-4 bg-red-50 hover:bg-red-100 transition-colors"
                  >
                    <div className="flex items-center gap-2 text-red-700">
                      <AlertCircle className="w-5 h-5" />
                      <span className="font-medium">
                        {errors.length} Error(s) Found
                      </span>
                    </div>
                    <span className="text-sm text-red-500">
                      {showErrors ? "Hide Details ▲" : "Show Details ▼"}
                    </span>
                  </button>

                  {showErrors && (
                    <div className="max-h-96 overflow-y-auto">
                      <table className="w-full text-sm">
                        <thead className="bg-gray-50 sticky top-0 border-b">
                          <tr>
                            <th className="px-4 py-2 text-left font-medium text-gray-500 w-20">
                              Row
                            </th>
                            <th className="px-4 py-2 text-left font-medium text-gray-500">
                              Error Message
                            </th>
                            <th className="px-4 py-2 text-left font-medium text-gray-500 w-32">
                              Actions
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y">
                          {errors.map((error, index) => (
                            <tr key={index} className="hover:bg-gray-50">
                              <td className="px-4 py-2 font-mono text-xs text-gray-500">
                                {error.row || "N/A"}
                              </td>
                              <td className="px-4 py-2 text-red-600 text-xs break-words">
                                {error.message}
                              </td>
                              <td className="px-4 py-2">
                                {error.data && (
                                  <button
                                    onClick={() => {
                                      console.log("Error Data:", error.data);
                                      alert(
                                        JSON.stringify(error.data, null, 2),
                                      );
                                    }}
                                    className="text-xs text-blue-500 hover:underline"
                                  >
                                    View Data
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* Success message when no errors */}
              {errors.length === 0 && summary.imported > 0 && (
                <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <p className="text-sm text-green-700">
                    All {summary.imported} products imported successfully!
                  </p>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-col sm:flex-row items-center gap-3 pt-4 border-t">
                <Button
                  variant="brand"
                  className="gap-2 flex-1"
                  onClick={handleViewProducts}
                >
                  <Eye className="w-4 h-4" />
                  View All Products
                </Button>
                <Button
                  variant="outline"
                  className="gap-2 flex-1"
                  onClick={handleReset}
                >
                  <Upload className="w-4 h-4" />
                  Upload More
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Help text */}
        {!uploadComplete && !file && (
          <div className="mt-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
            <h4 className="text-sm font-semibold text-blue-800 mb-2">
              📋 How to use:
            </h4>
            <ol className="text-sm text-blue-700 space-y-1 list-decimal list-inside">
              <li>Download the template using the button above</li>
              <li>Fill in your product data in the Excel file</li>
              <li>Upload the filled file using the drop zone</li>
              <li>Review the summary and fix any errors</li>
            </ol>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
