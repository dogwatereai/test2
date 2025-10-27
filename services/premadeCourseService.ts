
import { Course } from '../types';
import { CALCULUS_I_COURSE } from '../data/premade-courses/calculus-1';

const premadeCourses: Course[] = [
  CALCULUS_I_COURSE,
  // Future premade courses can be added here
];

export const getPremadeCourses = (): Course[] => {
  return premadeCourses;
};
