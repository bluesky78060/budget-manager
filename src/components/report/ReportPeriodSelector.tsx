'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Calendar, ChevronDown } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';

export type PeriodType = 'month' | 'quarter' | 'year' | 'custom';

export interface PeriodSelection {
  type: PeriodType;
  year: number;
  quarter?: number;
  month?: number;
  startDate?: Date;
  endDate?: Date;
}

interface ReportPeriodSelectorProps {
  value: PeriodSelection;
  onChange: (value: PeriodSelection) => void;
  className?: string;
}

const PRESETS = [
  { label: '이번 달', type: 'month' as const },
  { label: '이번 분기', type: 'quarter' as const },
  { label: '올해', type: 'year' as const },
];

const QUARTERS = [
  { value: 1, label: '1분기 (1-3월)' },
  { value: 2, label: '2분기 (4-6월)' },
  { value: 3, label: '3분기 (7-9월)' },
  { value: 4, label: '4분기 (10-12월)' },
];

const MONTHS = [
  { value: 1, label: '1월' },
  { value: 2, label: '2월' },
  { value: 3, label: '3월' },
  { value: 4, label: '4월' },
  { value: 5, label: '5월' },
  { value: 6, label: '6월' },
  { value: 7, label: '7월' },
  { value: 8, label: '8월' },
  { value: 9, label: '9월' },
  { value: 10, label: '10월' },
  { value: 11, label: '11월' },
  { value: 12, label: '12월' },
];

export function ReportPeriodSelector({ value, onChange, className }: ReportPeriodSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

  const handlePreset = (type: PeriodType) => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const quarter = Math.ceil(month / 3);

    onChange({
      type,
      year,
      ...(type === 'month' && { month }),
      ...(type === 'quarter' && { quarter }),
    });
    setIsOpen(false);
  };

  const getLabel = () => {
    if (value.type === 'custom' && value.startDate && value.endDate) {
      return `${value.startDate.toLocaleDateString()} - ${value.endDate.toLocaleDateString()}`;
    }
    if (value.type === 'month' && value.month) {
      return `${value.year}년 ${value.month}월`;
    }
    if (value.type === 'quarter' && value.quarter) {
      return `${value.year}년 ${value.quarter}분기`;
    }
    return `${value.year}년`;
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            'group relative h-11 gap-3 overflow-hidden border-2 px-5 font-medium transition-all hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5',
            className
          )}
        >
          <Calendar className="h-4 w-4 transition-transform group-hover:scale-110" />
          <span className="text-sm">{getLabel()}</span>
          <ChevronDown className="h-4 w-4 opacity-50 transition-transform group-hover:translate-y-0.5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="start">
        <div className="border-b border-border bg-muted/30 p-4">
          <h4 className="font-semibold text-sm">기간 선택</h4>
          <p className="text-muted-foreground text-xs mt-1">보고서 분석 기간을 설정하세요</p>
        </div>

        <div className="p-4 space-y-4">
          {/* Presets */}
          <div className="space-y-2">
            <label className="text-muted-foreground text-xs font-medium uppercase tracking-wider">
              빠른 선택
            </label>
            <div className="grid grid-cols-3 gap-2">
              {PRESETS.map((preset) => (
                <Button
                  key={preset.type}
                  variant={value.type === preset.type ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handlePreset(preset.type)}
                  className="h-9 text-xs font-medium"
                >
                  {preset.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Year Selector */}
          <div className="space-y-2">
            <label className="text-muted-foreground text-xs font-medium uppercase tracking-wider">
              연도
            </label>
            <Select
              value={value.year.toString()}
              onValueChange={(val) =>
                onChange({ ...value, year: parseInt(val) })
              }
            >
              <SelectTrigger className="h-10 font-medium">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {years.map((year) => (
                  <SelectItem key={year} value={year.toString()}>
                    {year}년
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Quarter Selector */}
          {value.type === 'quarter' && (
            <div className="space-y-2">
              <label className="text-muted-foreground text-xs font-medium uppercase tracking-wider">
                분기
              </label>
              <Select
                value={value.quarter?.toString() || '1'}
                onValueChange={(val) =>
                  onChange({ ...value, quarter: parseInt(val) })
                }
              >
                <SelectTrigger className="h-10 font-medium">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {QUARTERS.map((q) => (
                    <SelectItem key={q.value} value={q.value.toString()}>
                      {q.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Month Selector */}
          {value.type === 'month' && (
            <div className="space-y-2">
              <label className="text-muted-foreground text-xs font-medium uppercase tracking-wider">
                월
              </label>
              <Select
                value={value.month?.toString() || '1'}
                onValueChange={(val) =>
                  onChange({ ...value, month: parseInt(val) })
                }
              >
                <SelectTrigger className="h-10 font-medium">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MONTHS.map((m) => (
                    <SelectItem key={m.value} value={m.value.toString()}>
                      {m.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <div className="border-t border-border bg-muted/30 p-3">
          <Button
            variant="ghost"
            size="sm"
            className="w-full text-xs font-medium"
            onClick={() => setIsOpen(false)}
          >
            확인
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
