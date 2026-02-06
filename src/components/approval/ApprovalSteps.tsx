'use client';

import { Check, Circle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ApprovalStepsProps {
  currentStep: number;
  totalSteps: number;
  steps: Array<{
    step: number;
    role: string;
    status: 'completed' | 'current' | 'pending';
  }>;
}

const ROLE_DISPLAY: Record<string, string> = {
  LEADER: '팀장',
  ACCOUNTANT: '회계',
  ADMIN: '관리자',
};

export function ApprovalSteps({ currentStep, totalSteps, steps }: ApprovalStepsProps) {
  return (
    <div className="relative">
      {/* Progress bar background */}
      <div className="absolute top-5 left-0 right-0 h-1 bg-slate-200" />

      {/* Progress bar fill */}
      <div
        className="absolute top-5 left-0 h-1 bg-gradient-to-r from-violet-500 to-indigo-500 transition-all duration-500"
        style={{
          width: `${((currentStep - 1) / (totalSteps - 1)) * 100}%`,
        }}
      />

      {/* Steps */}
      <div className="relative flex justify-between">
        {steps.map((step, index) => (
          <div key={step.step} className="flex flex-col items-center">
            {/* Step circle */}
            <div
              className={cn(
                'flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all duration-300',
                step.status === 'completed' &&
                  'border-violet-500 bg-violet-500 text-white shadow-lg shadow-violet-500/30',
                step.status === 'current' &&
                  'border-violet-500 bg-white text-violet-600 shadow-lg shadow-violet-500/30 ring-4 ring-violet-100',
                step.status === 'pending' &&
                  'border-slate-300 bg-white text-slate-400',
              )}
            >
              {step.status === 'completed' ? (
                <Check className="h-5 w-5" />
              ) : (
                <span className="text-sm font-semibold">{step.step}</span>
              )}
            </div>

            {/* Step label */}
            <div className="mt-2 text-center">
              <p
                className={cn(
                  'text-xs font-medium transition-colors',
                  step.status === 'completed' && 'text-violet-700',
                  step.status === 'current' && 'text-violet-600',
                  step.status === 'pending' && 'text-slate-500',
                )}
              >
                {ROLE_DISPLAY[step.role] || step.role}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
