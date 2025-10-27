
export interface Symbol {
  name: string;
  latex: string;
  render: string; // For displaying the symbol on a button
}

export interface SymbolCategory {
  name: string;
  symbols: Symbol[];
}

export const LATEX_SYMBOLS: SymbolCategory[] = [
  {
    name: 'Basic',
    symbols: [
      { name: 'fraction', latex: '\\frac{}{}', render: '\\frac{a}{b}' },
      { name: 'sqrt', latex: '\\sqrt{}', render: '\\sqrt{x}' },
      { name: 'nth root', latex: '\\sqrt[]{}', render: '\\sqrt[n]{x}' },
      { name: 'superscript', latex: '^{}', render: 'x^y' },
      { name: 'subscript', latex: '_{}', render: 'x_y' },
      { name: 'infinity', latex: '\\infty', render: '\\infty' },
      { name: 'pi', latex: '\\pi', render: '\\pi' },
      { name: 'plus-minus', latex: '\\pm', render: '\\pm' },
      { name: 'not equal', latex: '\\neq', render: '\\neq' },
      { name: 'less than or equal', latex: '\\leq', render: '\\leq' },
      { name: 'greater than or equal', latex: '\\geq', render: '\\geq' },
      { name: 'times', latex: '\\times', render: '\\times' },
      { name: 'cdot', latex: '\\cdot', render: '\\cdot' },
      { name: 'division', latex: '\\div', render: '\\div' },
      { name: 'ellipsis', latex: '\\dots', render: '\\dots' },
      { name: 'centered dots', latex: '\\cdots', render: '\\cdots' },
      { name: 'vertical dots', latex: '\\vdots', render: '\\vdots' },
      { name: 'diagonal dots', latex: '\\ddots', render: '\\ddots' },
    ],
  },
  {
    name: 'Calculus',
    symbols: [
      { name: 'limit', latex: '\\lim_{x \\to }', render: '\\lim_{x\\to c}' },
      { name: 'derivative', latex: "\\frac{d}{dx}", render: "\\frac{d}{dx}" },
      { name: 'partial derivative', latex: '\\frac{\\partial}{\\partial x}', render: '\\frac{\\partial}{\\partial x}' },
      { name: 'integral', latex: '\\int ', render: '\\int' },
      { name: 'definite integral', latex: '\\int_{a}^{b}', render: '\\int_{a}^{b}' },
      { name: 'double integral', latex: '\\iint', render: '\\iint' },
      { name: 'contour integral', latex: '\\oint', render: '\\oint' },
      { name: 'summation', latex: '\\sum_{i=1}^{n}', render: '\\sum' },
      { name: 'product', latex: '\\prod_{i=1}^{n}', render: '\\prod' },
      { name: 'nabla', latex: '\\nabla', render: '\\nabla' },
    ],
  },
  {
    name: 'Linear Algebra',
    symbols: [
      { name: 'vector', latex: '\\vec{}', render: '\\vec{v}' },
      { name: 'matrix', latex: '\\begin{pmatrix}\n  & \\\\\n  & \n\\end{pmatrix}', render: '\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}' },
      { name: 'determinant', latex: '\\begin{vmatrix}\n  & \\\\\n  & \n\\end{vmatrix}', render: '\\begin{vmatrix} a & b \\\\ c & d \\end{vmatrix}' },
      { name: 'norm', latex: '\\|\\|', render: '\\|v\\|' },
      { name: 'identity matrix', latex: 'I_n', render: 'I_n' },
      { name: 'dot product', latex: '\\cdot', render: 'u \\cdot v' },
      { name: 'cross product', latex: '\\times', render: 'u \\times v' },
      { name: 'transpose', latex: 'A^T', render: 'A^T' },
    ],
  },
   {
    name: 'Operators',
    symbols: [
      { name: 'sin', latex: '\\sin()', render: '\\sin' },
      { name: 'cos', latex: '\\cos()', render: '\\cos' },
      { name: 'tan', latex: '\\tan()', render: '\\tan' },
      { name: 'csc', latex: '\\csc()', render: '\\csc' },
      { name: 'sec', latex: '\\sec()', render: '\\sec' },
      { name: 'cot', latex: '\\cot()', render: '\\cot' },
      { name: 'log', latex: '\\log_{}', render: '\\log' },
      { name: 'natural log', latex: '\\ln()', render: '\\ln' },
      { name: 'exp', latex: 'e^{}', render: 'e^x' },
    ],
  },
  {
    name: 'Arrows & Relations',
    symbols: [
      { name: 'right arrow', latex: '\\rightarrow', render: '\\rightarrow' },
      { name: 'left arrow', latex: '\\leftarrow', render: '\\leftarrow' },
      { name: 'maps to', latex: '\\mapsto', render: '\\mapsto' },
      { name: 'implies', latex: '\\implies', render: '\\implies' },
      { name: 'if and only if', latex: '\\iff', render: '\\iff' },
      { name: 'approximately', latex: '\\approx', render: '\\approx' },
      { name: 'similar', latex: '\\sim', render: '\\sim' },
      { name: 'congruent', latex: '\\cong', render: '\\cong' },
      { name: 'equivalent', latex: '\\equiv', render: '\\equiv' },
      { name: 'proportional to', latex: '\\propto', render: '\\propto' },
    ],
  },
  {
    name: 'Logic & Sets',
    symbols: [
      { name: 'for all', latex: '\\forall', render: '\\forall' },
      { name: 'exists', latex: '\\exists', render: '\\exists' },
      { name: 'in', latex: '\\in', render: '\\in' },
      { name: 'not in', latex: '\\notin', render: '\\notin' },
      { name: 'subset', latex: '\\subset', render: '\\subset' },
      { name: 'superset', latex: '\\supset', render: '\\supset' },
      { name: 'union', latex: '\\cup', render: '\\cup' },
      { name: 'intersection', latex: '\\cap', render: '\\cap' },
      { name: 'and', latex: '\\land', render: '\\land' },
      { name: 'or', latex: '\\lor', render: '\\lor' },
      { name: 'not', latex: '\\neg', render: '\\neg' },
    ],
  },
  {
    name: 'Greek Letters',
    symbols: [
      { name: 'alpha', latex: '\\alpha', render: '\\alpha' },
      { name: 'beta', latex: '\\beta', render: '\\beta' },
      { name: 'gamma', latex: '\\gamma', render: '\\gamma' },
      { name: 'delta', latex: '\\delta', render: '\\delta' },
      { name: 'epsilon', latex: '\\epsilon', render: '\\epsilon' },
      { name: 'zeta', latex: '\\zeta', render: '\\zeta' },
      { name: 'eta', latex: '\\eta', render: '\\eta' },
      { name: 'theta', latex: '\\theta', render: '\\theta' },
      { name: 'lambda', latex: '\\lambda', render: '\\lambda' },
      { name: 'mu', latex: '\\mu', render: '\\mu' },
      { name: 'rho', latex: '\\rho', render: '\\rho' },
      { name: 'sigma', latex: '\\sigma', render: '\\sigma' },
      { name: 'phi', latex: '\\phi', render: '\\phi' },
      { name: 'psi', latex: '\\psi', render: '\\psi' },
      { name: 'omega', latex: '\\omega', render: '\\omega' },
      { name: 'Gamma', latex: '\\Gamma', render: '\\Gamma' },
      { name: 'Delta', latex: '\\Delta', render: '\\Delta' },
      { name: 'Theta', latex: '\\Theta', render: '\\Theta' },
      { name: 'Sigma', latex: '\\Sigma', render: '\\Sigma' },
      { name: 'Omega', latex: '\\Omega', render: '\\Omega' },
    ],
  },
];
