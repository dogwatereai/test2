
export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai' | 'system';
  glossary?: Record<string, string>; // For clickable definitions
  imageUrl?: string; // For user-uploaded images
}

export interface ReviewProblem {
  question: string;
  answer: string;
}

export interface CourseSection {
  title: string;
  content: string; // Markdown content
  reviewProblems: ReviewProblem[];
  // optional user fields:
  notes?: string | any[];        // either a string or an array of note objects
  annotations?: Annotation[];    // optional annotations stored directly on the section
}

export interface Chapter {
  title: string;
  sections: CourseSection[];
}

export interface Course {
  id: string; // Unique identifier, can be derived from title
  title: string;
  chapters: Chapter[];
  practiceTest: ReviewProblem[];
  definitions?: CourseDefinitions; // Pre-generated definitions
}

// For localStorage

export interface ReviewAnswer {
  userAnswer: string;
  status: 'correct' | 'incorrect' | null;
  feedback: string;
}

export interface Annotation {
  id: string;
  type: 'highlight' | 'bookmark' | 'section';
  text: string; // Selected text for highlight/bookmark, or the note content for a section note.
  selector?: { // Optional, not present for section notes
    start: number;
    end: number;
  };
  color?: 'yellow' | 'green' | 'blue' | 'pink'; // For highlights
  note?: string; // For bookmark notes
}


export interface SectionProgress {
  completed: boolean;
  reviewAnswers?: Record<number, ReviewAnswer>; // problem index -> answer details
  annotations?: Annotation[];
}

// New nested structure for course progress
export interface CourseProgress {
  chapters: Record<string, Record<string, SectionProgress>>; // chapterTitle -> sectionTitle -> Progress
  practiceTest?: SectionProgress;
}


export interface MathematicalDefinitionProperty {
  text: string;
  explanation?: string; // For storing fetched explanations
}

export interface MathematicalDefinition {
  term: string;
  definition: string;
  derivation?: string;
  properties?: MathematicalDefinitionProperty[];
}

// Chapter Title -> Section Title -> Definitions Array
export type CourseDefinitions = Record<string, Record<string, MathematicalDefinition[]>>;

export interface Flashcard {
  term: string;
  definition: string;
}

export interface StudySheet {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface SavedFact {
  id: string;
  content: string; // The raw HTML content of the theorem-box
  source: {
    courseTitle: string;
    chapterTitle: string;
    sectionTitle: string;
  };
}
