
import React from 'react';
import { GradedIssue } from '../types';
import { DEDUCTION_MAP, ERROR_CATEGORY_LABELS } from '../constants';

interface IssueCardProps {
  issue: GradedIssue;
}

const IssueCard: React.FC<IssueCardProps> = ({ issue }) => {
  const deduction = DEDUCTION_MAP[issue.category][issue.severity];
  
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
        <div>
            <h4 className="text-lg font-bold text-slate-800">{ERROR_CATEGORY_LABELS[issue.category]}</h4>
            <p className="text-sm text-slate-500">Severity: <span className="font-semibold">{issue.severity}</span></p>
        </div>
        <div className="text-red-500 font-bold text-xl">
            -{deduction}
        </div>
      </div>
      <div className="p-4 space-y-4">
        <h5 className="text-sm font-semibold text-slate-600">Evidence:</h5>
        {issue.evidence.map((ev, index) => (
          <div key={index} className="border border-slate-200 rounded-md p-3 bg-slate-50/50">
            <p className="text-xs text-slate-500 mb-2 italic">Example {index + 1}</p>
            <blockquote className="border-l-4 border-slate-300 pl-4">
              <p className="text-sm text-slate-700"><strong>Source:</strong> "{ev.sourceSnippet}"</p>
              <p className="text-sm text-red-700"><strong>Test:</strong> "{ev.testSnippet}"</p>
            </blockquote>
            <div className="mt-2 text-sm text-slate-800 bg-amber-100/50 p-2 rounded-md">
              <p><span className="font-semibold">Explanation:</span> {ev.explanation}</p>
              {ev.fix && <p className="mt-1"><span className="font-bold">Fix:</span> {ev.fix}</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default IssueCard;