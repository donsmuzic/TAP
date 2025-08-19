
import React from 'react';
import { useState } from 'react';
import InputSection from './components/InputSection';
import ResultsSection from './components/ResultsSection';
import FeedbackModal from './components/FeedbackModal';
import { gradeTranslation } from './services/geminiService';
import { GradingResult, GradedIssue, ErrorCategory, IssueSeverity } from './types';
import { DEDUCTION_MAP, LANGUAGE_PAIRS, SUBJECT_AREAS, ERROR_CATEGORY_LABELS } from './constants';

const App: React.FC = () => {
  const [sourceText, setSourceText] = useState('');
  const [testTranslation, setTestTranslation] = useState('');
  const [referenceTranslation, setReferenceTranslation] = useState('');
  const [languagePair, setLanguagePair] = useState(LANGUAGE_PAIRS[0]);
  const [customLanguagePair, setCustomLanguagePair] = useState('');
  const [subjectArea, setSubjectArea] = useState(SUBJECT_AREAS[0]);
  const [customSubjectArea, setCustomSubjectArea] = useState('');
  const [subjectAreaSearch, setSubjectAreaSearch] = useState('');
  const [idNumber, setIdNumber] = useState('');
  const [apiKey, setApiKey] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [gradingResult, setGradingResult] = useState<GradingResult | null>(null);

  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
  const [feedbackEmail, setFeedbackEmail] = useState('');

  const calculateScore = (issues: GradedIssue[]): GradingResult => {
    let score = 100;
    let isAutoFail = false;

    for (const issue of issues) {
      const deduction = DEDUCTION_MAP[issue.category]?.[issue.severity] ?? 0;
      score -= deduction;

      if (issue.category === ErrorCategory.ContentLoss && (issue.severity === IssueSeverity.Few || issue.severity === IssueSeverity.Many)) {
        isAutoFail = true;
      }
      if (issue.category === ErrorCategory.MeaningChange && issue.severity === IssueSeverity.Many) {
        isAutoFail = true;
      }
    }
    
    score = Math.max(0, score); // Score can't be negative

    const pass = score >= 60 && !isAutoFail;

    return { score, pass, issues };
  };

  const handleCheckTranslation = async () => {
    if (!apiKey) {
      setError('Please enter your Gemini API Key.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setGradingResult(null);

    const finalLanguagePair = languagePair === 'Other...'
      ? customLanguagePair.toLowerCase().replace(/\s+to\s+/, ' → ')
      : languagePair;
      
    const finalSubjectArea = subjectArea === 'Other...'
      ? customSubjectArea
      : subjectArea;

    try {
      const issues = await gradeTranslation(
        apiKey,
        sourceText,
        testTranslation,
        referenceTranslation,
        finalLanguagePair,
        finalSubjectArea
      );
      
      const result = calculateScore(issues);
      setGradingResult(result);

    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unknown error occurred.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateFeedback = () => {
    if (!gradingResult) return;

    const { issues } = gradingResult;
    const jobId = idNumber || '[Job ID]';

    let emailBody = '';

    if (issues.length === 0) {
        emailBody = `Dear Translator,\n\nWe've reviewed your recent translation for job: ${jobId}. The quality was excellent, and no revisions were needed.\n\nGreat work, and we look forward to collaborating on future projects!\n\n`;
    } else {
        emailBody += `Dear Translator,\n\nWe've reviewed your recent translation for job: ${jobId}. We appreciate your work on this and would like to provide some feedback to help with future projects.\n\nDuring our quality check, we identified a few areas for improvement. Please see the details below:\n\n`;
        issues.forEach(issue => {
            emailBody += `--- ${ERROR_CATEGORY_LABELS[issue.category]} ---\n`;
            issue.evidence.forEach((ev) => {
                emailBody += `\n- Source: "${ev.sourceSnippet}"\n`;
                emailBody += `- Your Translation: "${ev.testSnippet}"\n`;
                emailBody += `- Comment: ${ev.explanation}\n`;
                emailBody += `- Suggested Fix: ${ev.fix}\n`;
            });
            emailBody += `\n`;
        });
    }

    emailBody += `Thank you for your attention to these details. Please let us know if you have any questions.\n\nBest regards,\nThe Translation Operations Team`;
    
    const subject = `Feedback on Translation Job: ${jobId}`;
    const fullEmail = `Subject: ${subject}\n\n${emailBody}`;

    setFeedbackEmail(fullEmail);
    setIsFeedbackModalOpen(true);
  };

  return (
    <>
      <div className="min-h-screen bg-slate-100 p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          <header className="text-center mb-8">
            <h1 className="text-4xl font-extrabold text-slate-800 tracking-tight">
              Translation Test Grader
            </h1>
            <p className="mt-2 text-lg text-slate-600">
              Evaluate translation quality with AI-powered analysis.
            </p>
          </header>
          
          <main className="grid grid-cols-1 lg:grid-cols-2 lg:gap-8 space-y-8 lg:space-y-0">
            <div className="lg:col-span-1">
              <InputSection
                sourceText={sourceText}
                setSourceText={setSourceText}
                testTranslation={testTranslation}
                setTestTranslation={setTestTranslation}
                referenceTranslation={referenceTranslation}
                setReferenceTranslation={setReferenceTranslation}
                languagePair={languagePair}
                setLanguagePair={setLanguagePair}
                customLanguagePair={customLanguagePair}
                setCustomLanguagePair={setCustomLanguagePair}
                subjectArea={subjectArea}
                setSubjectArea={setSubjectArea}
                customSubjectArea={customSubjectArea}
                setCustomSubjectArea={setCustomSubjectArea}
                subjectAreaSearch={subjectAreaSearch}
                setSubjectAreaSearch={setSubjectAreaSearch}
                idNumber={idNumber}
                setIdNumber={setIdNumber}
                apiKey={apiKey}
                setApiKey={setApiKey}
                onCheckTranslation={handleCheckTranslation}
                isLoading={isLoading}
              />
            </div>
            <div className="lg:col-span-1">
              <ResultsSection
                result={gradingResult}
                isLoading={isLoading}
                error={error}
                idNumber={idNumber}
                onGenerateFeedback={handleGenerateFeedback}
              />
            </div>
          </main>
        </div>
      </div>
      <FeedbackModal
        isOpen={isFeedbackModalOpen}
        onClose={() => setIsFeedbackModalOpen(false)}
        emailContent={feedbackEmail}
       />
    </>
  );
};

export default App;