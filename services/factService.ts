
import { SavedFact } from '../types';

const SAVED_FACTS_KEY = 'mathMentor_savedFacts';

export const getSavedFacts = (): SavedFact[] => {
  try {
    const factsJson = localStorage.getItem(SAVED_FACTS_KEY);
    return factsJson ? JSON.parse(factsJson) : [];
  } catch (error) {
    console.error('Failed to load saved facts from localStorage', error);
    return [];
  }
};

export const saveFact = (fact: SavedFact): SavedFact[] => {
  const facts = getSavedFacts();
  const existingIndex = facts.findIndex(f => f.id === fact.id);

  if (existingIndex > -1) {
    // This case is unlikely if IDs are unique timestamps, but good for safety
    facts[existingIndex] = fact;
  } else {
    facts.push(fact);
  }
  
  try {
    localStorage.setItem(SAVED_FACTS_KEY, JSON.stringify(facts));
  } catch (error) {
    console.error('Failed to save facts to localStorage', error);
  }
  return facts;
};

export const deleteFact = (factId: string): SavedFact[] => {
  let facts = getSavedFacts();
  facts = facts.filter(f => f.id !== factId);
  try {
    localStorage.setItem(SAVED_FACTS_KEY, JSON.stringify(facts));
  } catch (error) {
    console.error('Failed to save facts after deletion', error);
  }
  return facts;
};
