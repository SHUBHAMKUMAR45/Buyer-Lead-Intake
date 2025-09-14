'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Download, Upload, FileText, AlertCircle, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/components/providers/AuthProvider';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

interface ImportExportButtonsProps {
  currentFilters?: Record<string, any>;
  onImportComplete?: () => void;
}

interface ImportResult {
  summary: {
    total: number;
    valid: number;
    invalid: number;
  };
  imported: number;
  errors: Array<{
    row: number;
    data: any;
    errors: string[];
  }>;
  importErrors?: Array<{
    data: any;
    error: string;
  }>;
  message: string;
}

export default function ImportExportButtons({ 
  currentFilters = {}, 
  onImportComplete 
}: ImportExportButtonsProps) {
  const { user } = useAuth();
  const [isImporting, setIsImporting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    setImportDialogOpen(true);
    setImportResult(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/buyers/import', {
        method: 'POST',
        body: formData,
        headers: {
          'Authorization': `Bearer ${user?.session?.access_token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Import failed');
      }

      setImportResult(result);
      
      if (result.imported > 0) {
        toast.success(`Successfully imported ${result.imported} buyer leads`);
        onImportComplete?.();
      } else if (result.summary.invalid > 0) {
        toast.warning('Import completed with validation errors');
      }
    } catch (error) {
      console.error('Import error:', error);
      toast.error(error instanceof Error ? error.message : 'Import failed');
    } finally {
      setIsImporting(false);
      // Clear the file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleExport = async () => {
    setIsExporting(true);

    try {
      const params = new URLSearchParams(currentFilters);
      const response = await fetch(`/api/buyers/export?${params}`, {
        headers: {
          'Authorization': `Bearer ${user?.session?.access_token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Export failed');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = response.headers.get('Content-Disposition')?.split('filename=')[1] || 'buyers-export.csv';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast.success('Export completed successfully');
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Export failed');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv"
        onChange={handleFileSelect}
        style={{ display: 'none' }}
      />
      
      <Button 
        variant="outline" 
        size="sm" 
        onClick={handleImportClick}
        disabled={isImporting}
      >
        {isImporting ? (
          <LoadingSpinner size="sm" className="mr-2" />
        ) : (
          <Upload className="w-4 h-4 mr-2" />
        )}
        Import CSV
      </Button>
      
      <Button 
        variant="outline" 
        size="sm" 
        onClick={handleExport}
        disabled={isExporting}
      >
        {isExporting ? (
          <LoadingSpinner size="sm" className="mr-2" />
        ) : (
          <Download className="w-4 h-4 mr-2" />
        )}
        Export CSV
      </Button>

      <Dialog open={importDialogOpen} onOpenChange={setImportDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <FileText className="w-5 h-5" />
              <span>CSV Import Results</span>
            </DialogTitle>
            <DialogDescription>
              Review the import results and validation errors
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {isImporting ? (
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <LoadingSpinner size="sm" />
                  <span className="text-sm text-gray-600">Processing CSV file...</span>
                </div>
                <Progress value={undefined} className="w-full" />
              </div>
            ) : importResult ? (
              <div className="space-y-4">
                {/* Summary */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-blue-50 p-3 rounded-lg text-center">
                    <div className="text-2xl font-bold text-blue-700">
                      {importResult.summary.total}
                    </div>
                    <div className="text-sm text-blue-600">Total Rows</div>
                  </div>
                  
                  <div className="bg-green-50 p-3 rounded-lg text-center">
                    <div className="text-2xl font-bold text-green-700">
                      {importResult.imported}
                    </div>
                    <div className="text-sm text-green-600">Imported</div>
                  </div>
                  
                  <div className="bg-yellow-50 p-3 rounded-lg text-center">
                    <div className="text-2xl font-bold text-yellow-700">
                      {importResult.summary.valid - importResult.imported}
                    </div>
                    <div className="text-sm text-yellow-600">Failed</div>
                  </div>
                  
                  <div className="bg-red-50 p-3 rounded-lg text-center">
                    <div className="text-2xl font-bold text-red-700">
                      {importResult.summary.invalid}
                    </div>
                    <div className="text-sm text-red-600">Invalid</div>
                  </div>
                </div>

                {/* Success Message */}
                {importResult.imported > 0 && (
                  <Alert>
                    <CheckCircle className="h-4 w-4" />
                    <AlertDescription>
                      {importResult.message}
                    </AlertDescription>
                  </Alert>
                )}

                {/* Validation Errors */}
                {importResult.errors.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="font-medium text-red-800 flex items-center space-x-2">
                      <AlertCircle className="w-4 h-4" />
                      <span>Validation Errors ({importResult.errors.length})</span>
                    </h4>
                    <div className="max-h-48 overflow-y-auto space-y-2">
                      {importResult.errors.map((error, index) => (
                        <div key={index} className="bg-red-50 border border-red-200 rounded p-3 text-sm">
                          <div className="font-medium text-red-800">
                            Row {error.row}:
                          </div>
                          <ul className="list-disc list-inside text-red-700 mt-1">
                            {error.errors.map((err, errIndex) => (
                              <li key={errIndex}>{err}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Import Errors */}
                {importResult.importErrors && importResult.importErrors.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="font-medium text-yellow-800 flex items-center space-x-2">
                      <AlertCircle className="w-4 h-4" />
                      <span>Import Errors ({importResult.importErrors.length})</span>
                    </h4>
                    <div className="max-h-48 overflow-y-auto space-y-2">
                      {importResult.importErrors.map((error, index) => (
                        <div key={index} className="bg-yellow-50 border border-yellow-200 rounded p-3 text-sm">
                          <div className="font-medium text-yellow-800">
                            {error.data.fullName} ({error.data.phone}):
                          </div>
                          <p className="text-yellow-700 mt-1">{error.error}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}