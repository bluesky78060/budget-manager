'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Download, FileSpreadsheet, Loader2 } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';

interface ReportExportButtonProps {
  reportType: string;
  params: Record<string, string | number | boolean>;
  fileName?: string;
  className?: string;
}

export function ReportExportButton({
  reportType,
  params,
  fileName,
  className,
}: ReportExportButtonProps) {
  const [loading, setLoading] = useState(false);

  const handleExport = async (format: 'csv' | 'excel') => {
    try {
      setLoading(true);

      const queryParams = new URLSearchParams({
        ...params,
        format,
      });

      const response = await fetch(`/api/reports/export/${reportType}?${queryParams}`);

      if (!response.ok) {
        throw new Error('Export failed');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download =
        fileName || `report_${reportType}_${new Date().toISOString().split('T')[0]}.${format === 'excel' ? 'xlsx' : 'csv'}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast.success(`보고서가 ${format.toUpperCase()} 형식으로 다운로드되었습니다.`);
    } catch (error) {
      toast.error('보고서 내보내기에 실패했습니다.');
      console.error('Export error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          className={className}
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              내보내는 중...
            </>
          ) : (
            <>
              <Download className="mr-2 h-4 w-4" />
              내보내기
            </>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        <DropdownMenuItem onClick={() => handleExport('csv')} disabled={loading}>
          <FileSpreadsheet className="mr-2 h-4 w-4" />
          CSV 파일
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleExport('excel')} disabled={loading}>
          <FileSpreadsheet className="mr-2 h-4 w-4 text-green-600" />
          Excel 파일
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
