
import React from 'react';

interface ScoreDisplayProps {
  score: number;
  pass: boolean;
}

const ScoreDisplay: React.FC<ScoreDisplayProps> = ({ score, pass }) => {
  const scoreColor = pass ? 'text-green-600' : 'text-red-600';
  const badgeColor = pass ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
  const badgeText = pass ? 'PASS' : 'FAIL';

  return (
    <div className="bg-white p-6 rounded-lg shadow-md flex items-center justify-between">
      <div>
        <h3 className="text-sm font-medium text-slate-500">Final Score</h3>
        <p className={`text-5xl font-bold ${scoreColor}`}>{score}<span className="text-3xl text-slate-400">/100</span></p>
      </div>
      <div className={`px-4 py-2 text-lg font-bold rounded-full ${badgeColor}`}>
        {badgeText}
      </div>
    </div>
  );
};

export default ScoreDisplay;
