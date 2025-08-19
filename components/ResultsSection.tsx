
import React from 'react';
import { GradingResult } from '../types';
import ScoreDisplay from './ScoreDisplay';
import IssueCard from './IssueCard';
import { DEDUCTION_MAP, ERROR_CATEGORY_LABELS } from '../constants';

interface ResultsSectionProps {
  result: GradingResult | null;
  isLoading: boolean;
  error: string | null;
  idNumber: string;
  onGenerateFeedback: () => void;
}

const LoadingSkeleton: React.FC = () => (
    <div className="space-y-6 animate-pulse">
      <div className="bg-slate-200 h-24 rounded-lg"></div>
      <div className="bg-slate-200 h-48 rounded-lg"></div>
      <div className="bg-slate-200 h-48 rounded-lg"></div>
    </div>
);


const ResultsSection: React.FC<ResultsSectionProps> = ({ result, isLoading, error, idNumber, onGenerateFeedback }) => {
  const handleExport = () => {
    if (!result) return;

    const { score, pass, issues } = result;
    let content = `Translation Test Grade Report\n`;
    content += `==============================\n\n`;
    content += `Test ID: ${idNumber || 'N/A'}\n`;
    content += `Final Score: ${score}/100\n`;
    content += `Result: ${pass ? 'PASS' : 'FAIL'}\n\n`;
    content += `Issues Found (${issues.length}):\n`;
    content += `------------------\n\n`;

    if (issues.length === 0) {
      content += 'No issues were found.\n';
    } else {
      issues.forEach((issue, index) => {
        const deduction = DEDUCTION_MAP[issue.category][issue.severity];
        content += `${index + 1}. Category: ${ERROR_CATEGORY_LABELS[issue.category]}\n`;
        content += `   Severity: ${issue.severity}\n`;
        content += `   Deduction: -${deduction} points\n`;
        content += `   Evidence:\n`;
        issue.evidence.forEach((ev, evIndex) => {
          content += `   - Example ${evIndex + 1}:\n`;
          content += `     Source: "${ev.sourceSnippet}"\n`;
          content += `     Test: "${ev.testSnippet}"\n`;
          content += `     Explanation: ${ev.explanation}\n`;
          content += `     Fix: ${ev.fix}\n\n`;
        });
      });
    }

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `translation-report-${idNumber || 'export'}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  
  if (isLoading) {
    return <LoadingSkeleton />;
  }

  if (error) {
    return (
      <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md" role="alert">
        <p className="font-bold">Error</p>
        <p>{error}</p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="flex items-center justify-center h-full bg-slate-50 rounded-xl shadow-lg p-6 text-center">
        <div className="text-slate-500">
          <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
          </svg>
          <h3 className="mt-2 text-lg font-medium">Results will appear here</h3>
          <p className="mt-1 text-sm">Fill in the details on the left and click "Check Translation" to begin the analysis.</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div className="flex-grow">
          <ScoreDisplay score={result.score} pass={result.pass} />
        </div>
        <div className="ml-4 flex flex-col space-y-2">
            <button 
              onClick={handleExport}
              className="inline-flex items-center justify-center px-4 py-2 border border-slate-300 text-sm font-medium rounded-md shadow-sm text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
              aria-label="Export Results"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Export
            </button>
            <button 
              onClick={onGenerateFeedback}
              className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
              aria-label="Generate Feedback Email"
            >
               <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
              </svg>
              Feedback
            </button>
        </div>
      </div>
      {result.issues.length > 0 ? (
        result.issues.map((issue) => (
          <IssueCard key={issue.category} issue={issue} />
        ))
      ) : (
        <div className="bg-green-50 text-green-700 p-6 rounded-lg shadow-md text-center">
          <h3 className="text-xl font-bold">Excellent Translation!</h3>
          <p>No issues were found by the AI analysis.</p>
        </div>
      )}
    </div>
  );
};

export default ResultsSection;