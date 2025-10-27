import { StudySheet } from '../types';

const STUDY_SHEETS_KEY = 'mathMentor_studySheets';

export const getStudySheets = (): StudySheet[] => {
  try {
    const sheetsJson = localStorage.getItem(STUDY_SHEETS_KEY);
    const sheets = sheetsJson ? JSON.parse(sheetsJson) : [];
    // Sort by most recently updated
    return sheets.sort((a: StudySheet, b: StudySheet) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  } catch (error) {
    console.error('Failed to load study sheets from localStorage', error);
    return [];
  }
};

export const saveStudySheet = (sheetToSave: StudySheet): StudySheet[] => {
  const sheets = getStudySheets();
  const existingIndex = sheets.findIndex(s => s.id === sheetToSave.id);

  if (existingIndex > -1) {
    sheets[existingIndex] = { ...sheetToSave, updatedAt: new Date().toISOString() };
  } else {
    sheets.unshift(sheetToSave); // Add new sheets to the top
  }
  
  try {
    localStorage.setItem(STUDY_SHEETS_KEY, JSON.stringify(sheets));
  } catch (error) {
    console.error('Failed to save study sheets to localStorage', error);
  }
  return sheets;
};

export const deleteStudySheet = (sheetId: string): StudySheet[] => {
  let sheets = getStudySheets();
  sheets = sheets.filter(s => s.id !== sheetId);
  try {
    localStorage.setItem(STUDY_SHEETS_KEY, JSON.stringify(sheets));
  } catch (error) {
    console.error('Failed to save study sheets after deletion', error);
  }
  return sheets;
};
