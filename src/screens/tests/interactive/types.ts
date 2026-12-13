import { DiagnosticStatus } from '@/features/tests/testsCatalog';
import { AppLanguage } from '@/types/common';

export interface TestVerdict {
  status: DiagnosticStatus;
  summary: string;
}

export interface InteractiveTestProps {
  language: AppLanguage;
  onComplete: (verdict: TestVerdict) => void;
  onCancel: () => void;
}
