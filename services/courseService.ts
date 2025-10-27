// FIX: Removed 'StudySheet' from import as it is not defined in types.ts.
import { Course, CourseProgress, SectionProgress, Annotation } from '../types';

const COURSES_KEY = 'mathMentor_savedCourses';
const ALL_PROGRESS_KEY = 'mathMentor_allProgress';
// FIX: Removed unused constant for deprecated Study Sheets feature.
const PROGRESS_MIGRATION_FLAG_KEY = 'mathMentor_progressMigration_v1';
const NOTES_MIGRATION_FLAG_KEY = 'mathMentor_notesMigration_v1';


// --- One-time Migration for old progress structure ---
const migrateProgressData = () => {
  if (localStorage.getItem(PROGRESS_MIGRATION_FLAG_KEY)) return;
  const allProgress: Record<string, CourseProgress> = {};
  const oldKeys: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith('mathMentor_progress_')) oldKeys.push(key);
  }
  if (oldKeys.length === 0) {
    localStorage.setItem(PROGRESS_MIGRATION_FLAG_KEY, 'true');
    return;
  }
  oldKeys.forEach(key => {
    try {
      const courseId = key.replace('mathMentor_progress_', '');
      const progressJson = localStorage.getItem(key);
      if (progressJson) allProgress[courseId] = JSON.parse(progressJson);
    } catch (error) { console.error(`Failed to parse and migrate progress for key ${key}`, error); }
  });
  try {
    localStorage.setItem(ALL_PROGRESS_KEY, JSON.stringify({ courses: allProgress }));
    oldKeys.forEach(key => localStorage.removeItem(key));
    localStorage.setItem(PROGRESS_MIGRATION_FLAG_KEY, 'true');
  } catch (error) { console.error('Failed to save consolidated progress or complete migration', error); }
};

// --- One-time Migration for section.notes -> section.annotations ---
const migrateSectionNotesToAnnotations = () => {
  if (localStorage.getItem(NOTES_MIGRATION_FLAG_KEY)) return;
  
  try {
    const allProgressJson = localStorage.getItem(ALL_PROGRESS_KEY);
    if (!allProgressJson) {
        localStorage.setItem(NOTES_MIGRATION_FLAG_KEY, 'true');
        return;
    }
    
    let allProgressData = JSON.parse(allProgressJson);
    // Handle both {courses: {...}} and the old flat structure
    let progressRecords = allProgressData.courses || allProgressData;
    let needsUpdate = false;

    for (const courseId in progressRecords) {
      const courseProgress = progressRecords[courseId];
      if (courseProgress && courseProgress.chapters) {
        for (const chapterTitle in courseProgress.chapters) {
          const chapter = courseProgress.chapters[chapterTitle];
          for (const sectionTitle in chapter) {
            const sectionProgress = chapter[sectionTitle] as SectionProgress & { notes?: string };
            if (sectionProgress && typeof sectionProgress.notes === 'string' && sectionProgress.notes.trim()) {
              if (!sectionProgress.annotations) sectionProgress.annotations = [];
              // Avoid duplicating if migration was half-done
              if (!sectionProgress.annotations.some(a => a.type === 'section')) {
                  const newNoteAnnotation: Annotation = {
                    id: `section-note-${courseId}-${chapterTitle}-${sectionTitle}`,
                    type: 'section',
                    text: sectionProgress.notes,
                  };
                  sectionProgress.annotations.push(newNoteAnnotation);
                  needsUpdate = true;
              }
              delete sectionProgress.notes;
            }
          }
        }
      }
    }
    
    if (needsUpdate) {
        const dataToSave = allProgressData.courses ? { courses: progressRecords } : progressRecords;
        localStorage.setItem(ALL_PROGRESS_KEY, JSON.stringify(dataToSave));
    }
    localStorage.setItem(NOTES_MIGRATION_FLAG_KEY, 'true');
  } catch (error) {
    console.error("Error during section notes migration:", error);
  }
};


migrateProgressData();
migrateSectionNotesToAnnotations();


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

export const getAllProgress = (): Record<string, CourseProgress> => {
  try {
    const progressJson = localStorage.getItem(ALL_PROGRESS_KEY);
    if (!progressJson) return {};
    const data = JSON.parse(progressJson);
    
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      if (data.courses && typeof data.courses === 'object' && !Array.isArray(data.courses)) {
        return data.courses;
      }
      if (!data.hasOwnProperty('courses')) {
          return data;
      }
    }
    return {};
  } catch (error) {
    console.error('Failed to load all course progress from localStorage', error);
    return {};
  }
};

export const getCourseProgress = (courseId: string): CourseProgress => {
  const allProgress = getAllProgress();
  return allProgress[courseId] || { chapters: {} };
};

export const saveCourseProgress = (courseId: string, progress: CourseProgress): void => {
  try {
    const allProgress = getAllProgress();
    allProgress[courseId] = progress;
    localStorage.setItem(ALL_PROGRESS_KEY, JSON.stringify({ courses: allProgress }));
  } catch (error) {
    console.error(`Failed to save progress for course ${courseId}`, error);
  }
};


// FIX: Removed unused Study Sheet Management section as the 'StudySheet' type is not defined.