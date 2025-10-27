
export interface TopicCategory {
  category: string;
  topics: string[];
}

export const MATH_TOPICS: TopicCategory[] = [
  {
    category: 'Core Undergraduate',
    topics: [
      'Linear Algebra',
      'Calculus I: Limits & Derivatives',
      'Calculus II: Integrals & Series',
      'Calculus III: Multivariable',
      'Discrete Mathematics',
      'Differential Equations',
      'Probability & Statistics',
    ],
  },
  {
    category: 'Advanced Topics',
    topics: [
      'Abstract Algebra',
      'Real Analysis',
      'Complex Analysis',
      'Number Theory',
      'Graph Theory',
      'Topology',
      'Numerical Analysis',
    ]
  }
];
