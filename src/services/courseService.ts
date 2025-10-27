
import { Course, CourseProgress } from '../types';

const COURSES_KEY = 'mathMentor_savedCourses';
const ALL_PROGRESS_KEY = 'mathMentor_allProgress'; // New consolidated key
const MIGRATION_FLAG_KEY = 'mathMentor_progressMigration_v1';

// --- One-time Migration Logic ---
// This runs once when the module is first imported.
const migrateProgressData = () => {
  if (localStorage.getItem(MIGRATION_FLAG_KEY)) {
    return; // Migration has already been completed.
  }

  const allProgress: Record<string, CourseProgress> = {};
  const oldKeys: string[] = [];

  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    // Find old progress keys, e.g., 'mathMentor_progress_premade-calculus-1'
    if (key && key.startsWith('mathMentor_progress_')) {
      oldKeys.push(key);
    }
  }

  if (oldKeys.length === 0) {
    // No old data to migrate, just set the flag.
    localStorage.setItem(MIGRATION_FLAG_KEY, 'true');
    return;
  }

  console.log('Migrating old course progress data...');
  
  oldKeys.forEach(key => {
    try {
      const courseId = key.replace('mathMentor_progress_', '');
      const progressJson = localStorage.getItem(key);
      if (progressJson) {
        allProgress[courseId] = JSON.parse(progressJson);
      }
    } catch (error) {
      console.error(`Failed to parse and migrate progress for key ${key}`, error);
    }
  });

  try {
    // Save the new consolidated object
    localStorage.setItem(ALL_PROGRESS_KEY, JSON.stringify({ courses: allProgress }));
    // Remove all the old keys
    oldKeys.forEach(key => localStorage.removeItem(key));
    // Set flag to prevent running this again
    localStorage.setItem(MIGRATION_FLAG_KEY, 'true');
    console.log(`Migration successful. Consolidated ${oldKeys.length} progress entries.`);
  } catch (error) {
    console.error('Failed to save consolidated progress or complete migration', error);
  }
};

migrateProgressData();


// --- Course Management ---
export const getCourses = (): Course[] => {
  try {
    const coursesJson = localStorage.getItem(COURSES_KEY);
    return coursesJson ? JSON.parse(coursesJson) : [];
  } catch (error) {
    console.error('Failed to load courses from localStorage', error);
    return [];
  }
};

export const saveCourse = (newCourse: Course): Course[] => {
  const courses = getCourses();
  const existingCourseIndex = courses.findIndex(c => c.id === newCourse.id);

  if (existingCourseIndex > -1) {
    courses[existingCourseIndex] = newCourse;
  } else {
    courses.push(newCourse);
  }

  try {
    localStorage.setItem(COURSES_KEY, JSON.stringify(courses));
  } catch (error) {
    console.error('Failed to save courses to localStorage', error);
  }
  return courses;
};

// --- Progress Management ---

// New function to get all progress at once
export const getAllProgress = (): Record<string, CourseProgress> => {
  try {
    const progressJson = localStorage.getItem(ALL_PROGRESS_KEY);
    if (!progressJson) return {};
    const data = JSON.parse(progressJson);
    
    // FIX: Handle both the new structure {courses: ...} and the old flat structure from a buggy migration
    // to prevent data loss.
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      // If data.courses is a valid object, it's the new format.
      if (data.courses && typeof data.courses === 'object' && !Array.isArray(data.courses)) {
        return data.courses;
      }
      // If `courses` is not a valid object or doesn't exist, check if `data` itself is the progress object.
      if (!data.hasOwnProperty('courses')) {
          return data; // Old, flat format from buggy migration.
      }
    }
    return {};
  } catch (error) {
    console.error('Failed to load all course progress from localStorage', error);
    return {};
  }
};

// Updated to read from the consolidated object
export const getCourseProgress = (courseId: string): CourseProgress => {
  const allProgress = getAllProgress();
  return allProgress[courseId] || { chapters: {} };
};

// Updated to write to the consolidated object
export const saveCourseProgress = (courseId: string, progress: CourseProgress): void => {
  try {
    const allProgress = getAllProgress();
    allProgress[courseId] = progress;
    localStorage.setItem(ALL_PROGRESS_KEY, JSON.stringify({ courses: allProgress }));
  } catch (error) {
    console.error(`Failed to save progress for course ${courseId}`, error);
  }
};
