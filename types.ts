
export enum ErrorCategory {
  ContentLoss = 'content_loss',
  MeaningChange = 'meaning_change',
  Terminology = 'terminology',
  LanguageError = 'language_error',
  Consistency = 'consistency',
  MachineTranslation = 'machine_translation',
  Proofreading = 'proofreading',
  BasicGrammar = 'basic_grammar'
}

export enum IssueSeverity {
  Few = 'Few',
  Many = 'Many'
}

export interface Evidence {
  sourceSnippet: string;
  testSnippet: string;
  explanation: string;
  fix: string;
}

export interface GradedIssue {
  category: ErrorCategory;
  severity: IssueSeverity;
  evidence: Evidence[];
}

export interface GradingResult {
  score: number;
  pass: boolean;
  issues: GradedIssue[];
}