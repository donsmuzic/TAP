
import { GoogleGenAI, Type } from "@google/genai";
import { ErrorCategory, GradedIssue } from '../types';

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    issues: {
      type: Type.ARRAY,
      description: "A list of all identified translation issues. Omit categories with zero issues.",
      items: {
        type: Type.OBJECT,
        properties: {
          category: {
            type: Type.STRING,
            description: "The category of the error.",
            enum: Object.values(ErrorCategory),
          },
          severity: {
            type: Type.STRING,
            description: "The severity of the issue: 'Few' for 1-2 distinct error types, 'Many' for 3+ distinct error types.",
            enum: ['Few', 'Many']
          },
          evidence: {
            type: Type.ARRAY,
            description: "Examples of the error. Provide at least 3 examples if severity is 'Many' or if a single error type is repeated many times.",
            items: {
              type: Type.OBJECT,
              properties: {
                sourceSnippet: {
                  type: Type.STRING,
                  description: "The relevant text snippet from the original source."
                },
                testSnippet: {
                  type: Type.STRING,
                  description: "The corresponding incorrect text snippet from the translation being tested."
                },
                explanation: {
                  type: Type.STRING,
                  description: "A concise explanation of why this is an error."
                },
                fix: {
                    type: Type.STRING,
                    description: "The suggested correct translation for the snippet."
                }
              },
              required: ['sourceSnippet', 'testSnippet', 'explanation', 'fix']
            }
          }
        },
        required: ['category', 'severity', 'evidence']
      }
    }
  },
  required: ['issues']
};


export const gradeTranslation = async (
  apiKey: string,
  sourceText: string,
  testTranslation: string,
  referenceTranslation: string,
  languagePair: string,
  subjectArea: string
): Promise<GradedIssue[]> => {
  if (!apiKey) {
    throw new Error("Gemini API key is missing.");
  }
  
  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
    You are a deterministic, rule-based linguistic quality assurance engine. Your task is to grade a translation by strictly following a detailed rubric. Your analysis must be consistent and repeatable. Do not use subjective judgment.

    **Core Task:**
    Analyze the 'Test Translation' against the 'Source Text' and 'Reference Translation'. Identify all errors and categorize them according to the rules below. Your output must be a JSON object matching the provided schema.

    **CRITICAL RULE for Counting Errors:**
    Your main goal is to identify unique *types* of errors.
    - If the exact same mistake is repeated (e.g., the same word is always mistranslated the same way), all instances of that mistake count as ONE recurring error type.
    - The 'severity' ('Few' or 'Many') for a category is based on the number of *distinct error types* found within that category.
    - 'Few' = 1-2 distinct error types.
    - 'Many' = 3 or more distinct error types.
    - The total number of times an error appears does not influence the 'Few'/'Many' count, but you should still provide multiple examples as evidence if a single error type is repeated many times.

    **Evidence Formatting Rule:**
    For every piece of evidence, you MUST provide two separate fields:
    1.  'explanation': A concise explanation of the error.
    2.  'fix': The suggested correct translation for the snippet.
    This is mandatory. Both fields must be populated.

    **Error Category Definitions (Apply these rules strictly):**

    1.  **content_loss**:
        -   **Apply when:** Information present in the source text is completely missing from the test translation. This includes words, phrases, sentences, or entire paragraphs.
        -   **Do NOT apply when:** The meaning is present but worded differently or inaccurately. In that case, use 'meaning_change'.

    2.  **meaning_change**:
        -   **Apply when:** The test translation introduces meaning that is incorrect, opposite to, or significantly different from the source text. This includes mistranslations, incorrect nuances, or additions that alter the original intent. A sentence might be grammatically perfect but still be a 'meaning_change' error if it doesn't convey the source's message.
        -   **Priority Rule:** If an error could be both 'content_loss' and 'meaning_change' (e.g., part of a phrase is omitted, changing the meaning), categorize it as 'meaning_change'.

    3.  **terminology**:
        -   **Apply when:** A specific term (noun, verb, adjective) with an established or standard translation in the given 'Subject Area' is translated incorrectly. This is for objective, domain-specific errors.
        -   **Do NOT apply when:** The term is a general word or the error is about grammar or style. Do not use this for subjective preference.

    4.  **language_error**:
        -   **Apply when:** The translation is grammatically correct but is unnatural, awkward, or doesn't follow the stylistic conventions of the target language. This includes unnatural word order, incorrect idioms, or phrasing that a native speaker would not use. It's about fluency and style.
        -   **Do NOT apply when:** The error is a basic grammatical mistake (use 'basic_grammar') or a typo (use 'proofreading').

    5.  **consistency**:
        -   **Apply when:** The same source term or phrase is translated in different ways throughout the text without a valid linguistic reason. Or, when related concepts are not handled consistently (e.g., formatting of numbers, dates, titles).
        -   **Do NOT apply when:** The error is a one-off terminology mistake. This category is *only* for internal inconsistency within the test translation.

    6.  **machine_translation**:
        -   **Apply ONLY when:** The *entire* translation, or very large portions of it, is extremely literal, awkward, and lacks human-like flow, strongly suggesting it is an unedited output from a machine translation engine.
        -   **Do NOT apply when:** There are just a few awkward sentences. This is a holistic judgment about the entire text. If used, it should almost always be 'Many'.

    7.  **proofreading**:
        -   **Apply when:** There are objective, clear-cut errors like typos, spelling mistakes, punctuation errors (e.g., missing commas, incorrect use of periods), or formatting issues (e.g., extra spaces).
        -   **Do NOT apply when:** The error is related to grammar or word choice. This is strictly for superficial mistakes.

    8.  **basic_grammar**:
        -   **Apply when:** There are fundamental grammatical errors in the target language. This includes incorrect verb conjugation, wrong subject-verb agreement, incorrect use of articles, or wrong sentence structure.
        -   **Do NOT apply when:** The sentence is grammatically correct but sounds unnatural (use 'language_error').

    **Input for Analysis:**
    -   **Language Pair:** ${languagePair}
    -   **Subject Area:** ${subjectArea}
    -   **Source Text:**
        \`\`\`
        ${sourceText}
        \`\`\`
    -   **Test Translation:**
        \`\`\`
        ${testTranslation}
        \`\`\`
    -   **Reference Translation (The "correct" version):**
        \`\`\`
        ${referenceTranslation}
        \`\`\`

    Now, perform the analysis following these strict rules and provide the JSON output.
    `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema,
        temperature: 0.3,
      },
    });

    const jsonString = response.text.trim();
    const result = JSON.parse(jsonString);
    
    // Validate the structure, although the schema should handle this.
    if (result && Array.isArray(result.issues)) {
        return result.issues as GradedIssue[];
    } else {
        throw new Error("Invalid JSON structure received from API.");
    }

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    if (error instanceof Error && error.message.includes('API key not valid')) {
        throw new Error("The provided Gemini API key is not valid. Please check the key and try again.");
    }
    throw new Error("Failed to get a valid response from the AI. Please check the console for details.");
  }
};