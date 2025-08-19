import React from 'react';
import TextArea from './TextArea';
import Select from './Select';
import Button from './Button';
import { LANGUAGE_PAIRS, SUBJECT_AREAS } from '../constants';

interface InputSectionProps {
  sourceText: string;
  setSourceText: (value: string) => void;
  testTranslation: string;
  setTestTranslation: (value: string) => void;
  referenceTranslation: string;
  setReferenceTranslation: (value: string) => void;
  languagePair: string;
  setLanguagePair: (value: string) => void;
  customLanguagePair: string;
  setCustomLanguagePair: (value: string) => void;
  subjectArea: string;
  setSubjectArea: (value: string) => void;
  customSubjectArea: string;
  setCustomSubjectArea: (value: string) => void;
  subjectAreaSearch: string;
  setSubjectAreaSearch: (value: string) => void;
  idNumber: string;
  setIdNumber: (value: string) => void;
  apiKey: string;
  setApiKey: (value: string) => void;
  onCheckTranslation: () => void;
  isLoading: boolean;
}

const InputSection: React.FC<InputSectionProps> = ({
  sourceText, setSourceText,
  testTranslation, setTestTranslation,
  referenceTranslation, setReferenceTranslation,
  languagePair, setLanguagePair,
  customLanguagePair, setCustomLanguagePair,
  subjectArea, setSubjectArea,
  customSubjectArea, setCustomSubjectArea,
  subjectAreaSearch, setSubjectAreaSearch,
  idNumber, setIdNumber,
  apiKey, setApiKey,
  onCheckTranslation, isLoading,
}) => {
  const isCustomLpEmpty = languagePair === 'Other...' && !customLanguagePair;
  const isCustomSaEmpty = subjectArea === 'Other...' && !customSubjectArea;
  const isButtonDisabled = !sourceText || !testTranslation || !referenceTranslation || isCustomLpEmpty || isCustomSaEmpty || !apiKey;

  const filteredSubjectAreas = SUBJECT_AREAS.filter(area =>
    area.toLowerCase().includes(subjectAreaSearch.toLowerCase())
  );

  return (
    <div className="bg-slate-50 p-6 rounded-xl shadow-lg space-y-6 h-full flex flex-col">
        <h2 className="text-2xl font-bold text-slate-800 border-b border-slate-200 pb-2">Translation Inputs</h2>
        
        <div>
          <label htmlFor="api-key" className="block text-sm font-medium text-slate-700 mb-1">
            Gemini API Key
          </label>
          <input
            type="password"
            id="api-key"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="Enter your Gemini API key"
            className="block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition duration-150 ease-in-out"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="id-number" className="block text-sm font-medium text-slate-700 mb-1">
                ID Number
              </label>
              <input
                type="text"
                id="id-number"
                value={idNumber}
                onChange={(e) => setIdNumber(e.target.value)}
                placeholder="e.g., Test-001"
                className="block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition duration-150 ease-in-out"
              />
            </div>
            <div className="space-y-2">
                <Select id="language-pair" label="Language Pair" value={languagePair} onChange={(e) => setLanguagePair(e.target.value)} options={LANGUAGE_PAIRS} />
                {languagePair === 'Other...' && (
                    <input
                        type="text"
                        value={customLanguagePair}
                        onChange={(e) => setCustomLanguagePair(e.target.value)}
                        placeholder="e.g., Hindi to English"
                        className="block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition duration-150 ease-in-out"
                        aria-label="Custom Language Pair"
                    />
                )}
            </div>
            <div className="md:col-span-2 grid grid-cols-1 gap-4">
                <div className="space-y-2">
                     <div>
                        <label htmlFor="subject-area-search" className="block text-sm font-medium text-slate-700 mb-1">
                            Search Subject Area
                        </label>
                        <input
                            type="search"
                            id="subject-area-search"
                            value={subjectAreaSearch}
                            onChange={(e) => setSubjectAreaSearch(e.target.value)}
                            placeholder="Filter subject areas..."
                            className="block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition duration-150 ease-in-out"
                        />
                    </div>
                    <Select id="subject-area" label="Subject Area" value={subjectArea} onChange={(e) => setSubjectArea(e.target.value)} options={filteredSubjectAreas} />
                     {subjectArea === 'Other...' && (
                        <input
                            type="text"
                            value={customSubjectArea}
                            onChange={(e) => setCustomSubjectArea(e.target.value)}
                            placeholder="Enter custom subject area"
                            className="block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition duration-150 ease-in-out"
                            aria-label="Custom Subject Area"
                        />
                    )}
                </div>
            </div>
        </div>
        <div className="flex-grow space-y-4">
            <TextArea id="source-text" label="Source Text (Original)" value={sourceText} onChange={(e) => setSourceText(e.target.value)} placeholder="Enter the original text here..." />
            <TextArea id="test-translation" label="Test Translation (To be graded)" value={testTranslation} onChange={(e) => setTestTranslation(e.target.value)} placeholder="Enter the translation you want to evaluate..." />
            <TextArea id="reference-translation" label="Reference Translation (Correct version)" value={referenceTranslation} onChange={(e) => setReferenceTranslation(e.target.value)} placeholder="Enter the ideal, correct translation..." />
        </div>
        <div className="mt-auto pt-4">
            <Button onClick={onCheckTranslation} disabled={isButtonDisabled} isLoading={isLoading}>
                Check Translation
            </Button>
        </div>
    </div>
  );
};

export default InputSection;