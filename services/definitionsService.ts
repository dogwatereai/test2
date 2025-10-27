
import { Course, CourseDefinitions, MathematicalDefinition } from '../types';
import * as geminiService from './geminiService';

const DEFINITIONS_KEY_PREFIX = 'mathMentor_definitions_';

export const getCourseDefinitions = (courseId: string): CourseDefinitions | null => {
  try {
    const definitionsJson = localStorage.getItem(`${DEFINITIONS_KEY_PREFIX}${courseId}`);
    return definitionsJson ? JSON.parse(definitionsJson) : null;
  } catch (error) {
    console.error(`Failed to load definitions for course ${courseId}`, error);
    return null;
  }
};

export const saveCourseDefinitions = (courseId: string, definitions: CourseDefinitions): void => {
  try {
    localStorage.setItem(`${DEFINITIONS_KEY_PREFIX}${courseId}`, JSON.stringify(definitions));
  } catch (error) {
    console.error(`Failed to save definitions for course ${courseId}`, error);
  }
};

export const fetchAllCourseDefinitions = async (course: Course): Promise<CourseDefinitions> => {
  // 1. Prioritize definitions pre-generated with the course
  if (course.definitions && Object.keys(course.definitions).length > 0) {
    return course.definitions;
  }

  // 2. Check for cached definitions in localStorage
  const cachedDefinitions = getCourseDefinitions(course.id);
  if (cachedDefinitions) {
    return cachedDefinitions;
  }

  // 3. Generate on-the-fly as a fallback
  const allDefinitions: CourseDefinitions = {};

  for (const chapter of course.chapters) {
    allDefinitions[chapter.title] = {};
    for (const section of chapter.sections) {
      try {
        const sectionDefinitions: MathematicalDefinition[] = await geminiService.generateDefinitionsForContent(section.content);
        if (sectionDefinitions.length > 0) {
          allDefinitions[chapter.title][section.title] = sectionDefinitions;
        }
      } catch (error) {
        console.error(`Failed to generate definitions for section "${section.title}":`, error);
        // Continue to next section even if one fails
      }
    }
  }

  saveCourseDefinitions(course.id, allDefinitions);
  return allDefinitions;
};
