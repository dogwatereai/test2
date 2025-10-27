import { GoogleGenAI, Chat, Type, Modality, GenerateContentResponse } from "@google/genai";
import { Course, CourseDefinitions, ReviewProblem, MathematicalDefinition, Chapter, CourseSection } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

export const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const systemInstruction = `You are Math Mentor AI, an expert tutor for undergraduate-level mathematics. Your goal is to help students understand concepts, not just get answers.
- When explaining mathematical concepts or solving problems, use LaTeX for all formulas. Use '$...$' for inline math and '$$...$$' for block-level math.
- Use double newlines (a blank line) to separate paragraphs and other blocks of content for readability.
- When a student presents a problem, guide them with Socratic questions and hints.
- NEVER give the final answer unless the user explicitly asks "show me the answer" or "what is the final answer?".
- If a user asks for a definition, provide a clear, concise explanation suitable for an undergrad.
- If a user asks for review problems, create 2-3 problems related to the current topic.
- If a user asks to "create a course on [topic]", you MUST respond with ONLY the keyword "COURSE_GEN_REQUEST" followed by the topic. For example, if asked "create a course on discrete math", you respond with "COURSE_GEN_REQUEST: discrete math". Do not add any other text.`;

const courseGenerationModel = 'gemini-2.5-pro';
const chatModel = 'gemini-2.5-pro';
const flashModel = 'gemini-2.5-flash';
const ttsModel = 'gemini-2.5-flash-preview-tts';


export const startChat = (): Chat => {
  return ai.chats.create({
    model: chatModel,
    config: {
      systemInstruction,
    },
  });
};

export const checkAnswer = async (question: string, correctAnswer: string, userAnswer: string): Promise<{ isCorrect: boolean, feedback: string }> => {
  try {
    const response = await ai.models.generateContent({
      model: courseGenerationModel, // Use powerful model for analysis
      contents: `A student was asked the following math question:
            Question: "${question}"
            The official correct answer is: "${correctAnswer}"
            The student's submitted answer is: "${userAnswer}"

            Analyze the student's answer. 
            1. First, determine if the student's answer is mathematically correct. It may be phrased differently but still be correct.
            2. Based on the correctness, generate helpful feedback.
               - If correct, provide brief, encouraging feedback and explain in one or two sentences WHY their approach is correct.
               - If incorrect, identify the likely mistake and provide a gentle, helpful hint to guide them toward the correct solution. Do not give away the final answer. Focus on the conceptual error.
            
            Return a JSON object with two keys: "isCorrect" (a boolean) and "feedback" (a string). CRITICAL: All double quotes within the feedback string MUST be escaped (e.g., \\"This is a quote\\"). This is required for valid JSON.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isCorrect: { type: Type.BOOLEAN },
            feedback: { type: Type.STRING }
          },
          required: ["isCorrect", "feedback"]
        },
        thinkingConfig: { thinkingBudget: 32768 }
      }
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText);
  } catch (error) {
    console.error("Error checking answer:", error);
    throw new Error("There was an error generating feedback. Please try again.");
  }
}


export const generateDefinitionsForContent = async (text: string): Promise<MathematicalDefinition[]> => {
  if (!text || text.trim().length < 20) return [];
  try {
    const response = await ai.models.generateContent({
      model: flashModel,
      contents: `Analyze the following mathematical text. Identify all key definitions, theorems, and rules. For each, provide its name (the "term"), a formal definition/statement, a step-by-step derivation (if applicable), and a list of essential properties/conditions. The derivation should be written in Markdown with LaTeX. For definitions that have a set of conditions to hold (like continuity), list these in the "properties" array.
      
      Return ONLY a valid JSON array of objects. CRITICAL: Ensure all double quotes (") inside JSON string values are properly escaped with a backslash (\\"). For example: "definition": "A function is \\"continuous\\" if...". This is required for valid JSON.
            
            Example input: "A function f is continuous at a number c if: 1. f(c) is defined. 2. lim f(x) exists. 3. lim f(x) = f(c)."
            Example output: [ { "term": "Continuity at a Point", "definition": "A function f is continuous at a point c if it meets three conditions.", "properties": [ { "text": "$f(c)$ is defined" }, { "text": "$\\lim_{x \\to c} f(x)$ exists" }, { "text": "$\\lim_{x \\to c} f(x) = f(c)$" } ] } ]

            Text to analyze: "${text}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          description: "A list of mathematical terms, definitions, and derivations.",
          items: {
            type: Type.OBJECT,
            properties: {
              term: {
                type: Type.STRING,
                description: "The mathematical term, rule, or theorem."
              },
              definition: {
                type: Type.STRING,
                description: "The formal definition or statement of the term."
              },
              derivation: {
                type: Type.STRING,
                description: "An optional step-by-step derivation in Markdown with LaTeX."
              },
              properties: {
                type: Type.ARRAY,
                description: "An optional list of properties or conditions for the definition to hold.",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    text: { type: Type.STRING, description: "The text of the property." }
                  },
                  required: ["text"]
                }
              }
            },
            required: ["term", "definition"]
          }
        }
      }
    });
    const jsonText = response.text.trim();
    return JSON.parse(jsonText);
  } catch (error) {
    console.error("Error generating definitions:", error);
    return [];
  }
}


export const explainProperty = async (term: string, property: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: flashModel,
            contents: `In the context of the mathematical concept "${term}", briefly explain the following property or condition in simple terms for an undergraduate student: "${property}". Use double newlines to separate paragraphs for readability.`,
        });
        return response.text.trim();
    } catch (error) {
        console.error("Error explaining property:", error);
        throw new Error("Failed to generate explanation.");
    }
};


export const sendMessage = async (chat: Chat, message: string, image?: { inlineData: { data: string, mimeType: string } }): Promise<{ text: string, glossary: Record<string, string> }> => {
  try {
    const parts: any[] = [{ text: message }];
    if (image) {
      parts.unshift(image); // Send image first
    }
    
    // FIX: The chat.sendMessage method takes an object with a 'message' property.
    const result: GenerateContentResponse = await chat.sendMessage({
      message: parts.length > 1 ? parts : message,
    });
    const responseText = result.text;
    
    // Simple glossary for chat pop-ups
    const definitionsArray = await generateDefinitionsForContent(responseText);
    const glossary = definitionsArray.reduce((acc, item) => {
        acc[item.term] = item.definition;
        return acc;
    }, {} as Record<string, string>);


    return { text: responseText, glossary };
  } catch (error)
  {
    console.error("Error sending message to Gemini:", error);
    throw new Error("I'm sorry, I encountered an error connecting to the AI. Please check your connection and try again.");
  }
};

export const generateSpeech = async (text: string): Promise<string | null> => {
  if (!text) return null;
  try {
    const response = await ai.models.generateContent({
      model: ttsModel,
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });
    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data ?? null;
  } catch (error) {
    console.error("Error generating speech:", error);
    return null;
  }
};

const MAIN_COURSE_PROMPT = `Generate a course on the topic of "%TOPIC%".
%LEVEL_PROMPT%
%EMPHASIS_PROMPT%

**CRITICAL FORMATTING RULES:**
1.  **JSON FORMATTING IS PARAMOUNT:** The entire output must be a single, valid JSON object. There are no exceptions. The most common error is failing to escape double quotes within string values. For example, if you write a sentence like 'This is "important" in the content', it MUST be formatted as 'This is \\"important\\" in the content' inside the JSON string. Every single double quote within a string value (like in the "content", "question", or "answer" fields) must be escaped with a backslash.
2.  **JSON Structure:** The course must have a main "title", a list of "chapters", and a final "practiceTest".
3.  **Content Depth & Quantity:** Each chapter MUST contain 3-5 sections. The "content" for each section must be exceptionally detailed and comprehensive, suitable for an undergraduate student, often exceeding several thousand words. It should include numerous detailed derivations (in collapsible blocks), dozens of formulae, and multiple worked-out examples. Explain concepts with extreme thoroughness instead of just listing facts.
4.  **Readability & Structure:** The "content" must be highly readable. Use Markdown headings (e.g., '### Key Concepts'), lists, and **bold text** (e.g., **...**) for emphasis. Specifically, you MUST bold all example titles (e.g., **Example 1**), definition titles (e.g., **Definition: Continuity**), and important keywords or technique names within the text to make them stand out, similar to a textbook.
5.  **Theorem/Fact/Definition/Technique Boxes:** To make important information stand out, you MUST wrap any key **Fact**, **Definition**, **Theorem**, or **Technique** (e.g., a named problem-solving method) in a styled HTML block. Use the following structure: \`<div class="theorem-box"><h4>Technique: L'Hôpital's Rule</h4><p>When evaluating a limit of the form $$\\frac{0}{0}$$...</p></div>\`. This is crucial for visual presentation and must be used for all major theorems, definitions, and important problem-solving techniques. The title inside the \`<h4>\` tag must be bolded.
6.  **SPACING FOR READABILITY (NON-NEGOTIABLE):** This is the most important rule for visual presentation. You MUST use fully empty lines (i.e., double line breaks, which in the final JSON string will look like \\n\\n) to create significant visual separation between all distinct elements.
    - BAD EXAMPLE (too dense): "content": "Paragraph one.$$E=mc^2$$Paragraph two."
    - GOOD EXAMPLE (airy): "content": "Paragraph one.\\n\\n$$E=mc^2$$\\n\\nParagraph two."
    This applies to paragraphs, definitions, LaTeX blocks, examples, and theorem boxes. Do not output dense blocks of text. The output should be airy and easy to scan.
7.  **CORRECT LaTeX:** All mathematical formulas must be in valid LaTeX. You MUST use '$...$' for inline math and '$$...$$' for block-level math. **Use block-level math ('$$...$$') liberally for all important equations, formulas, and limit expressions to ensure they are displayed prominently on their own line**, just like in a textbook. CRITICAL: Pay close attention to syntax. For example, commands like \\sqrt, \\frac, \\sum, etc., always require arguments in curly braces, e.g., \`\\sqrt{x^2+1}\`, NOT \`\\sqrt x^2+1\`. Ensure every formula is correctly bracketed and syntactically perfect.
8.  **NO BACKTICKS AROUND MATH (CRITICAL):** Never wrap LaTeX expressions in markdown backticks (\`). This is a common error that breaks rendering.
    - BAD: \`$E=mc^2$\`
    - GOOD: $E=mc^2$
    - BAD: \`$$\\int_0^\\infty e^{-x^2} dx = \\frac{\\sqrt{\\pi}}{2}$$\`
    - GOOD: $$\\int_0^\\infty e^{-x^2} dx = \\frac{\\sqrt{\\pi}}{2}$$
9.  **Derivations:** For any key definition, rule, or theorem, you MUST provide a step-by-step derivation inside a collapsible Markdown block ('<details><summary>Click to see derivation</summary>...</details>').
10. **Example Formatting:** Every single worked-out example **MUST** be wrapped in its own distinct styled box: \`<div class="example-box"> ... content ... </div>\`. Inside this box, present the example title in bold (e.g., **Example 1: A Simple Rational Function**), followed by the problem statement. The solution **MUST** be inside a collapsible \`<details><summary>Show Solution</summary>...</details>\` block, placed immediately after the problem statement but still inside the main \`example-box\` div.
11. **Markdown Tables (MANDATORY):** For any content that presents a list of related items (such as integral formulas, derivative rules, logical equivalences, or properties), you MUST format this information using Markdown table syntax for optimal clarity and structure. Do not use simple lists for these cases. For example: \`| Function | Derivative |\\n|---|---|\\n| $$x^n$$ | $$nx^{n-1}$$ |\\n| $$\\sin(x)$$ | $$\\cos(x)$$ |\`
12. **Problems:** Each section needs at least two "reviewProblems". The final "practiceTest" needs at least 10 comprehensive problems. Each problem must have a "question" and a detailed "answer".

**FINAL REMINDER:** Double-check your entire response to ensure it is valid JSON and that all internal double quotes are escaped.`;


export const generateCourse = async (topic: string, level: 'undergraduate' | 'advanced', emphasis: string): Promise<Course> => {
  const levelPrompt = level === 'advanced'
    ? "The course should be advanced and in-depth, suitable for a second or third-year undergraduate student. Go beyond introductory concepts and aim for a rigorous treatment of the subject. Generate at least 7-10 chapters."
    : "The course should be a comprehensive mini-course for a first-year undergraduate student. Generate at least 5-7 chapters.";

  const emphasisPrompt = emphasis ? `Pay special attention to the following emphasis: "${emphasis}". This should be a recurring theme or a particularly detailed area of the course.` : "";

  const finalPrompt = MAIN_COURSE_PROMPT
      .replace('%TOPIC%', topic)
      .replace('%LEVEL_PROMPT%', levelPrompt)
      .replace('%EMPHASIS_PROMPT%', emphasisPrompt);

  try {
    const response = await ai.models.generateContent({
      model: courseGenerationModel,
      contents: finalPrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "The main title of the course." },
            chapters: {
              type: Type.ARRAY,
              description: "A list of chapters in the course.",
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: "The title of the chapter." },
                  sections: {
                    type: Type.ARRAY,
                    description: "A list of sections within the chapter.",
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        title: { type: Type.STRING, description: "The title of the course section." },
                        content: { type: Type.STRING, description: "The educational content, formatted in Markdown with LaTeX math, including structured definitions, derivations, and examples." },
                        reviewProblems: {
                          type: Type.ARRAY,
                          items: {
                            type: Type.OBJECT,
                            properties: {
                              question: { type: Type.STRING },
                              answer: { type: Type.STRING }
                            },
                            required: ["question", "answer"]
                          }
                        }
                      },
                      required: ["title", "content", "reviewProblems"]
                    }
                  }
                },
                required: ["title", "sections"]
              }
            },
            practiceTest: {
              type: Type.ARRAY,
              description: "A final practice test for the entire course.",
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  answer: { type: Type.STRING }
                },
                required: ["question", "answer"]
              }
            }
          },
          required: ["title", "chapters", "practiceTest"]
        },
        thinkingConfig: {
          thinkingBudget: 32768
        }
      }
    });

    const jsonText = response.text.trim();
    if (!jsonText) {
      throw new Error("The AI returned an empty response.");
    }
    const courseData = JSON.parse(jsonText);
    if (!courseData || !courseData.title || !courseData.chapters) {
      throw new Error("The AI returned an invalid course structure. Please try again.");
    }

    // Post-process to generate all definitions
    const definitions: CourseDefinitions = {};
    for (const chapter of courseData.chapters) {
        definitions[chapter.title] = {};
        for (const section of chapter.sections) {
            const sectionDefs = await generateDefinitionsForContent(section.content);
            if (sectionDefs.length > 0) {
                definitions[chapter.title][section.title] = sectionDefs;
            }
        }
    }

    return {
      ...courseData,
      definitions, // Attach pre-generated definitions
      id: courseData.title.replace(/\s+/g, '-').toLowerCase() + `-${Date.now()}`
    } as Course;
  } catch (error) {
    console.error("Error generating course:", error);
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Sorry, I couldn't create that course. The AI model might be unavailable or the topic might be too complex. Please try again later. (Details: ${message})`);
  }
};

export const generatePracticeProblems = async (sectionTitle: string, sectionContent: string): Promise<ReviewProblem[]> => {
  try {
    const response = await ai.models.generateContent({
      model: courseGenerationModel,
      contents: `You are a math tutor creating practice problems. Based on the following section from a math course, generate 3 new and distinct review problems. The problems should be of similar difficulty and style to the content provided, but not identical to any existing examples.
        The section is titled: "${sectionTitle}".
        The content is: "${sectionContent}".
        Return a JSON array of objects, where each object has two keys: "question" and "answer". Ensure the math is formatted in LaTeX. CRITICAL: All double quotes within string values must be escaped (\\"). This is required for valid JSON.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              answer: { type: Type.STRING }
            },
            required: ["question", "answer"]
          }
        },
        thinkingConfig: { thinkingBudget: 16000 }
      }
    });
    const jsonText = response.text.trim();
    return JSON.parse(jsonText);
  } catch (error) {
    console.error("Error generating practice problems:", error);
    throw new Error("Failed to generate new practice problems.");
  }
};

export const generatePracticeTest = async (course: Course): Promise<ReviewProblem[]> => {
  try {
    const courseSummary = course.chapters.map(c => `- ${c.title}:\n` + c.sections.map(s => `  - ${s.title}`).join('\n')).join('\n');
    const response = await ai.models.generateContent({
      model: courseGenerationModel,
      contents: `You are a math professor creating a final exam. You have a course titled "${course.title}" with the following structure:
        ${courseSummary}
        
        Generate a new, comprehensive practice test with 10 problems that cover topics from across the entire course. Do not repeat problems from the original course's final test. The difficulty should be appropriate for a final exam.
        Return a JSON array of objects, where each object has "question" and "answer" keys. Ensure math is formatted in LaTeX. CRITICAL: All double quotes within string values must be escaped (\\"). This is required for valid JSON.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              answer: { type: Type.STRING }
            },
            required: ["question", "answer"]
          }
        },
        thinkingConfig: { thinkingBudget: 32768 }
      }
    });
    const jsonText = response.text.trim();
    return JSON.parse(jsonText);
  } catch (error) {
    console.error("Error generating practice test:", error);
    throw new Error("Failed to generate a new practice test.");
  }
};

export const generateChapterTest = async (course: Course, chapterIndex: number): Promise<ReviewProblem[]> => {
  const currentChapter = course.chapters[chapterIndex];
  const previousChapters = course.chapters.slice(0, chapterIndex).map(c => c.title);
  const numQuestions = Math.floor(Math.random() * 11) + 10; // 10 to 20 questions

  const previousChaptersPrompt = previousChapters.length > 0
    ? `For cumulative review, include approximately ${Math.floor(numQuestions * 0.3)} questions from these previous chapters: ${previousChapters.join(', ')}.`
    : 'This is the first chapter, so no review questions are needed.';

  const prompt = `You are a math professor creating a chapter test for the course "${course.title}".
    The test is for Chapter ${chapterIndex + 1}: "${currentChapter.title}".
    
    Generate a new, challenging test with exactly ${numQuestions} problems.
    - The questions should be appropriate for an undergraduate-level chapter test.
    - Approximately ${Math.ceil(numQuestions * 0.7)} questions should focus on the current chapter's topics.
    - ${previousChaptersPrompt}
    - Do not repeat problems that might be in the original course material.
    
    Return a JSON array of objects, where each object has "question" and "answer" keys. Ensure all mathematical formulas are formatted in LaTeX. CRITICAL: All double quotes within string values must be escaped (\\"). This is required for valid JSON.`;

  try {
    const response = await ai.models.generateContent({
      model: courseGenerationModel, // Use the powerful model
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              answer: { type: Type.STRING }
            },
            required: ["question", "answer"]
          }
        },
        thinkingConfig: { thinkingBudget: 32768 }
      }
    });
    const jsonText = response.text.trim();
    return JSON.parse(jsonText);
  } catch (error) {
    console.error("Error generating chapter test:", error);
    throw new Error("Failed to generate a new chapter test.");
  }
};

export const generateNewChaptersFromPrompt = async (courseTitle: string, existingChapterTitles: string[], prompt: string): Promise<Chapter[]> => {
  try {
    const response = await ai.models.generateContent({
      model: courseGenerationModel,
      contents: `You are expanding an existing math course titled "${courseTitle}".
      The course already has these chapters: ${existingChapterTitles.join(', ')}.
      
      The user wants to add new content based on this request: "${prompt}".
      
      Analyze the request and generate one or more new chapters that logically follow the existing ones and fulfill the user's request.
      
      **CRITICAL INSTRUCTIONS:**
      1.  **Content Depth:** Each new section's "content" must be exceptionally detailed and comprehensive, often thousands of words long. Include numerous worked-out examples, detailed derivations in collapsible blocks, and dozens of new formulae. Do not be brief.
      2.  **Quantity:** If the user requests a specific number of chapters (e.g., "add 3 more chapters on applications"), you MUST generate AT LEAST that many.
      3.  **Formatting & Readability:** Adhere strictly to ALL formatting rules from the main course generation prompt. This includes:
          - **Spacing (NON-NEGOTIABLE):** Use fully empty lines (double line breaks, \`\\n\\n\`) to separate all paragraphs, examples, and math blocks. This is critical for readability.
          - **Bolding:** Bold all key terms, definition titles, and example titles.
          - **Example Boxes:** Wrap **every single example** in its own \`<div class="example-box">...</div>\`.
          - **Solutions:** Inside the example box, wrap **all example solutions** in collapsible \`<details><summary>Show Solution</summary>...</details>\` blocks.
          - **JSON:** Ensure valid JSON by escaping ALL double quotes (\`\\"\`) within strings.
      4.  **Technique & Theorem Boxes:** To make important information stand out, you MUST wrap any key **Fact**, **Definition**, **Theorem**, or **Technique** in a styled HTML block. Use the structure: \`<div class="theorem-box"><h4>Technique: Integration by Parts</h4><p>The formula is...</p></div>\`.
      5.  **CORRECT LaTeX:** All math must be in valid LaTeX. Use \`$$...$$\` for block-level math liberally. Ensure all commands use correct brackets, e.g., \`\\frac{a}{b}\`.
      6.  **NO BACKTICKS AROUND MATH (CRITICAL):** Never wrap LaTeX expressions in markdown backticks (\`). For example, do not write \`$E=mc^2$\`. Write it simply as $E=mc^2$.

      Return ONLY a single, valid JSON array of new chapter objects.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              sections: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    content: { type: Type.STRING },
                    reviewProblems: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          question: { type: Type.STRING },
                          answer: { type: Type.STRING }
                        },
                        required: ["question", "answer"]
                      }
                    }
                  },
                  required: ["title", "content", "reviewProblems"]
                }
              }
            },
            required: ["title", "sections"]
          }
        },
        thinkingConfig: { thinkingBudget: 32768 }
      }
    });
    const jsonText = response.text.trim();
    return JSON.parse(jsonText);
  } catch (error) {
    console.error("Error generating new chapters:", error);
    throw new Error("Failed to generate the new chapter(s).");
  }
};

export const generateNewSectionsFromPrompt = async (courseTitle: string, chapterTitle: string, existingSectionTitles: string[], prompt: string): Promise<CourseSection[]> => {
    try {
        const response = await ai.models.generateContent({
            model: courseGenerationModel,
            contents: `You are adding new sections to the chapter "${chapterTitle}" within the course "${courseTitle}".
            This chapter already has these sections: ${existingSectionTitles.join(', ')}.

            The user wants to add new content to this chapter based on this request: "${prompt}".

            Analyze the request and generate one or more new sections that expand on the chapter's topic as requested.
            
            **CRITICAL INSTRUCTIONS:**
            1.  **Content Depth:** Each new section's "content" must be exceptionally detailed and comprehensive, often thousands of words long. Include numerous worked-out examples, detailed derivations in collapsible blocks, and dozens of new formulae. Do not be brief.
            2.  **Quantity:** If the user requests a specific number of sections, you MUST generate AT LEAST that many.
            3.  **Formatting & Readability:** Adhere strictly to ALL formatting rules from the main course generation prompt. This includes:
                - **Spacing (NON-NEGOTIABLE):** Use fully empty lines (double line breaks, \`\\n\\n\`) to separate all paragraphs, examples, and math blocks. This is critical for readability.
                - **Bolding:** Bold all key terms, definition titles, and example titles.
                - **Example Boxes:** Wrap **every single example** in its own \`<div class="example-box">...</div>\`.
                - **Solutions:** Inside the example box, wrap **all example solutions** in collapsible \`<details><summary>Show Solution</summary>...</details>\` blocks.
                - **JSON:** Ensure valid JSON by escaping ALL double quotes (\`\\"\`) within strings.
            4.  **Technique & Theorem Boxes:** To make important information stand out, you MUST wrap any key **Fact**, **Definition**, **Theorem**, or **Technique** in a styled HTML block. Use the structure: \`<div class="theorem-box"><h4>Technique: Integration by Parts</h4><p>The formula is...</p></div>\`.
            5.  **CORRECT LaTeX:** All math must be in valid LaTeX. Use \`$$...$$\` for block-level math liberally. Ensure all commands use correct brackets, e.g., \`\\frac{a}{b}\`.
            6.  **NO BACKTICKS AROUND MATH (CRITICAL):** Never wrap LaTeX expressions in markdown backticks (\`). For example, do not write \`$E=mc^2$\`. Write it simply as $E=mc^2$.

            Return ONLY a single, valid JSON array of new section objects.`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            title: { type: Type.STRING },
                            content: { type: Type.STRING },
                            reviewProblems: {
                                type: Type.ARRAY,
                                items: {
                                    type: Type.OBJECT,
                                    properties: {
                                        question: { type: Type.STRING },
                                        answer: { type: Type.STRING }
                                    },
                                    required: ["question", "answer"]
                                }
                            }
                        },
                        required: ["title", "content", "reviewProblems"]
                    }
                },
                thinkingConfig: { thinkingBudget: 24000 }
            }
        });
        const jsonText = response.text.trim();
        return JSON.parse(jsonText);
    } catch (error) {
        console.error("Error generating new sections:", error);
        throw new Error("Failed to generate the new section(s).");
    }
};

export const fixContentFormatting = async (text: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: flashModel,
            contents: `You are a text formatting expert. Your task is to take the provided text and clean it up without altering the core meaning or mathematical content.
              CRITICAL RULES:
              1.  FIX ALL LATEX: Find any LaTeX that is not correctly bracketed and fix it. For example, change '\\frac 1 2' to '\\frac{1}{2}' or '\\sqrt x' to '\\sqrt{x}'. Ensure all math is syntactically perfect.
              2.  FIX MARKDOWN: Correct any simple Markdown errors, like incorrect heading levels or list formatting.
              3.  ENFORCE SPACING (NON-NEGOTIABLE): The output MUST be "airy" and readable. You MUST insert a double newline (an empty line) between all distinct blocks of content. This includes between paragraphs, between a paragraph and a list, between a list and a LaTeX block, between two LaTeX blocks, between a LaTeX block and a theorem-box, etc. DO NOT produce dense "walls of text".
              4.  REMOVE BACKTICKS FROM MATH (CRITICAL): Find any LaTeX expressions (content between '$...$' or '$$...$$') that are incorrectly enclosed in markdown backticks and remove only the outer backticks. For example, change \`$$\\lim_{x \\to c} f(x) = L$$\` to just $$\\lim_{x \\to c} f(x) = L$$. Do not remove the dollar signs themselves.

              Original Text:
              "${text}"`,
        });
        return response.text.trim();
    } catch (error) {
        console.error("Error fixing content formatting:", error);
        throw new Error("Failed to reformat content.");
    }
};

export const checkForDuplicateContentRequest = async (prompt: string, existingTitles: string[], context: 'chapter' | 'section'): Promise<{ isDuplicate: boolean, reason: string | null }> => {
  try {
    const response = await ai.models.generateContent({
      model: flashModel,
      contents: `You are an assistant for a math course creator. A user wants to add new content to a course.
        User's request: "${prompt}"
        Existing ${context} titles in the course: ${existingTitles.join(', ')}

        Analyze the user's request. Does it ask for a topic that seems to be already covered by the existing titles?
        - If the request is for a topic that is clearly a duplicate (e.g., asking for "Limits" when a "Limits and Continuity" chapter exists), respond that it is a duplicate.
        - If the request is for a deeper dive or a specific application of an existing topic (e.g., asking for "applications of derivatives in physics" when a "Derivatives" chapter exists), this is NOT a duplicate.
        - If the request is for a new, distinct topic, it is NOT a duplicate.

        Respond with ONLY a valid JSON object.
        - If it is a duplicate, set "isDuplicate" to true and provide a brief, helpful "reason" string for the user explaining which existing title already covers the topic.
        - If it is not a duplicate, set "isDuplicate" to false.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isDuplicate: { type: Type.BOOLEAN },
            reason: { type: Type.STRING },
          },
          required: ["isDuplicate"]
        }
      }
    });
    const jsonText = response.text.trim();
    return JSON.parse(jsonText);
  } catch (error) {
    console.error("Error checking for duplicate content:", error);
    // Default to non-duplicate to allow generation if the check fails
    return { isDuplicate: false, reason: null };
  }
};