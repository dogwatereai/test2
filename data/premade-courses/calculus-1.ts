
import { Course } from '../../types';

export const CALCULUS_I_COURSE: Course = {
    id: 'premade-calculus-1',
    title: 'Calculus I: A Comprehensive Introduction',
    chapters: [
        {
            title: 'Limits and Continuity',
            sections: [
                {
                    title: 'Introduction to Limits',
                    content: 'The concept of a limit is the fundamental building block of calculus. It allows us to describe how a function behaves as its input approaches a particular value. Formally, we say that the limit of $f(x)$ as $x$ approaches $c$ is $L$, written as:\n\n$$\\lim_{x \\to c} f(x) = L$$\n\nThis means that the value of $f(x)$ can be made arbitrarily close to $L$ by choosing $x$ sufficiently close to $c$. It\'s important to note that the function does not have to be defined at $x=c$ for the limit to exist.',
                    reviewProblems: [
                        { question: 'Evaluate the limit: $$\\lim_{x \\to 2} (3x^2 - 5x + 1)$$', answer: 'Since this is a polynomial function, we can use direct substitution: $3(2)^2 - 5(2) + 1 = 3(4) - 10 + 1 = 12 - 10 + 1 = 3$' },
                        { question: 'What does it mean for a limit to not exist?', answer: 'A limit does not exist if the function approaches different values from the left and the right, if the function grows without bound (approaches $\\infty$ or $-\\infty$), or if the function oscillates infinitely.' }
                    ]
                },
                {
                    title: 'Limit Laws',
                    content: `To evaluate limits more complex than simple substitution, we use a set of rules known as Limit Laws. Let 'c' be a constant and suppose the limits $\\lim_{x \\to a} f(x)$ and $\\lim_{x \\to a} g(x)$ exist. Then:

**Sum Law:**
$\\lim_{x \\to a} [f(x) + g(x)] = \\lim_{x \\to a} f(x) + \\lim_{x \\to a} g(x)$

**Difference Law:**
$\\lim_{x \\to a} [f(x) - g(x)] = \\lim_{x \\to a} f(x) - \\lim_{x \\to a} g(x)$

**Constant Multiple Law:**
$\\lim_{x \\to a} [c \\cdot f(x)] = c \\cdot \\lim_{x \\to a} f(x)$

**Product Law:**
$\\lim_{x \\to a} [f(x) \\cdot g(x)] = (\\lim_{x \\to a} f(x)) \\cdot (\\lim_{x \\to a} g(x))$

**Quotient Law:**
$\\lim_{x \\to a} \\frac{f(x)}{g(x)} = \\frac{\\lim_{x \\to a} f(x)}{\\lim_{x \\to a} g(x)}$, if $\\lim_{x \\to a} g(x) \\neq 0$.`,
                    reviewProblems: [
                        { question: 'Evaluate $$\\lim_{x \\to 1} \\frac{x^2 - 1}{x - 1}$$', answer: 'Direct substitution gives $0/0$, which is an indeterminate form. We must simplify first. Factoring the numerator gives: $$\\lim_{x \\to 1} \\frac{(x - 1)(x + 1)}{x - 1} = \\lim_{x \\to 1} (x + 1) = 1 + 1 = 2$$' },
                        { question: 'Given $\\lim_{x \\to 3} f(x) = 4$ and $\\lim_{x \\to 3} g(x) = -2$, find $\\lim_{x \\to 3} [2f(x) - xg(x)]$.', answer: 'Using the limit laws: $2(\\lim_{x \\to 3} f(x)) - (\\lim_{x \\to 3} x) \\cdot (\\lim_{x \\to 3} g(x)) = 2(4) - (3)(-2) = 8 + 6 = 14$' }
                    ]
                },
                {
                    title: 'Continuity',
                    content: 'A function $f$ is continuous at a number $c$ if three conditions are met:\n1. $f(c)$ is defined ($c$ is in the domain of $f$).\n2. $\\lim_{x \\to c} f(x)$ exists.\n3. $\\lim_{x \\to c} f(x) = f(c)$.\n\nIntuitively, a function is continuous if you can draw its graph without lifting your pen from the paper. Polynomials, rational functions (on their domains), root functions, and trigonometric functions are all continuous on their respective domains.',
                    reviewProblems: [
                        { question: 'Where is the function $f(x) = \\frac{x+2}{x^2 - 9}$ discontinuous?', answer: 'The function is a rational function, so it is continuous everywhere except where the denominator is zero. $x^2 - 9 = 0$ when $x = 3$ and $x = -3$. So, $f(x)$ is discontinuous at $x = 3$ and $x = -3$.' },
                        { question: 'Find the value of $c$ that makes the function $f(x)$ continuous at $x=1$, where $f(x)$ is a piecewise function defined as:\n- $f(x) = cx^2 + 2x$, if $x < 1$\n- $f(x) = x^3 - cx$, if $x \\ge 1$', answer: 'For continuity at $x=1$, the left-hand limit must equal the right-hand limit. $\\lim_{x \\to 1^-} (cx^2+2x)$ must equal $\\lim_{x \\to 1^+} (x^3-cx)$.\n$c(1)^2 + 2(1) = (1)^3 - c(1)$\n$c + 2 = 1 - c$\n$2c = -1$, so $c = -1/2$.' }
                    ]
                }
            ]
        },
        {
            title: 'Derivatives',
            sections: [
                {
                    title: 'The Derivative as a Function',
                    content: 'The derivative of a function $f(x)$, denoted $f\'(x)$, represents the instantaneous rate of change of the function with respect to its variable. Geometrically, it gives the slope of the tangent line to the graph of $f(x)$ at any point. The formal definition of the derivative is given by the limit:\n\n$$f\'(x) = \\lim_{h \\to 0} \\frac{f(x+h) - f(x)}{h}$$\n\nThis is called the limit definition of the derivative.',
                    reviewProblems: [
                        { question: 'Use the limit definition to find the derivative of $f(x) = x^2$.', answer: '$$f\'(x) = \\lim_{h \\to 0} \\frac{(x+h)^2 - x^2}{h} = \\lim_{h \\to 0} \\frac{x^2+2xh+h^2 - x^2}{h} = \\lim_{h \\to 0} \\frac{2xh+h^2}{h} = \\lim_{h \\to 0} (2x+h) = 2x$$' },
                        { question: 'What is the difference between average rate of change and instantaneous rate of change?', answer: 'The average rate of change is the change in a function over an interval (the slope of the secant line), while the instantaneous rate of change is the rate of change at a single point (the slope of the tangent line, given by the derivative).' }
                    ]
                },
                {
                    title: 'Basic Differentiation Rules',
                    content: `Calculating derivatives from the limit definition can be tedious. We use a set of rules to simplify the process.

**1. Constant Rule:** If $f(x)=c$ (a constant), then $f'(x)=0$.

**2. Power Rule:** If $f(x)=x^n$ for any real number $n$, then $f'(x)=nx^{n-1}$.
<details>
<summary>Click to see derivation (for integer n)</summary>
We use the binomial theorem to expand $(x+h)^n$:
$$(x+h)^n = x^n + nx^{n-1}h + \\frac{n(n-1)}{2}x^{n-2}h^2 + \\dots + h^n$$
Using the limit definition of the derivative:
$$f'(x) = \\lim_{h \\to 0} \\frac{(x+h)^n - x^n}{h}$$
$$= \\lim_{h \\to 0} \\frac{(x^n + nx^{n-1}h + \\frac{n(n-1)}{2}x^{n-2}h^2 + \\dots + h^n) - x^n}{h}$$
$$= \\lim_{h \\to 0} \\frac{nx^{n-1}h + \\frac{n(n-1)}{2}x^{n-2}h^2 + \\dots + h^n}{h}$$
Factor out $h$ from the numerator:
$$= \\lim_{h \\to 0} (nx^{n-1} + \\frac{n(n-1)}{2}x^{n-2}h + \\dots + h^{n-1})$$
As $h \\to 0$, all terms except the first one go to zero.
$$f'(x) = nx^{n-1}$$
</details>

### Examples
- If $f(x) = x^5$, then $f'(x) = 5x^{5-1} = 5x^4$.
- If $g(x) = \\sqrt{x} = x^{1/2}$, then $g'(x) = \\frac{1}{2}x^{1/2 - 1} = \\frac{1}{2}x^{-1/2} = \\frac{1}{2\\sqrt{x}}$.

**3. Constant Multiple Rule:** $\\frac{d}{dx}(c \\cdot f(x)) = c \\cdot f'(x)$.

**4. Sum/Difference Rule:** $\\frac{d}{dx}(f(x) \\pm g(x)) = f'(x) \\pm g'(x)$.

**5. Derivatives of sin and cos:** $\\frac{d}{dx}(\\sin(x)) = \\cos(x)$ and $\\frac{d}{dx}(\\cos(x)) = -\\sin(x)$.`,
                    reviewProblems: [
                        { question: 'Find the derivative of $f(x) = 5x^4 - 2x^3 + 7x - 9$.', answer: 'Using the power rule, sum rule, and constant rule: $f\'(x) = 5(4x^3) - 2(3x^2) + 7(1) - 0 = 20x^3 - 6x^2 + 7$' },
                        { question: 'Find the equation of the tangent line to the curve $y = 3\\sin(x) + 2$ at $x=0$.', answer: 'The derivative is $y\' = 3\\cos(x)$. The slope at $x=0$ is $m = 3\\cos(0) = 3(1) = 3$. The y-value at $x=0$ is $y = 3\\sin(0)+2 = 2$. The point is $(0,2)$. Using point-slope form, the equation is $y - 2 = 3(x - 0)$, or $y = 3x + 2$.' }
                    ]
                }
            ]
        }
    ],
    practiceTest: [
        { question: 'Evaluate the limit: $$\\lim_{x \\to 4} \\frac{x^2 - 3x - 4}{x - 4}$$', answer: 'Factor the numerator: $$\\lim_{x \\to 4} \\frac{(x-4)(x+1)}{x-4} = \\lim_{x \\to 4} (x+1) = 5$$' },
        { question: 'Is the function $f(x) = \\frac{|x|}{x}$ continuous at $x=0$? Explain.', answer: 'No. The limit from the left is $\\lim_{x \\to 0^-} \\frac{-x}{x} = -1$. The limit from the right is $\\lim_{x \\to 0^+} \\frac{x}{x} = 1$. Since the left and right limits are not equal, the limit does not exist at $x=0$, so the function cannot be continuous there.' },
        { question: 'Use the limit definition to find the derivative of $f(x) = \\sqrt{x}$.', answer: '$f\'(x) = \\lim_{h \\to 0} \\frac{\\sqrt{x+h} - \\sqrt{x}}{h}$. Multiply by the conjugate: $\\dots \\times \\frac{\\sqrt{x+h} + \\sqrt{x}}{\\sqrt{x+h} + \\sqrt{x}}$ which simplifies to $\\lim_{h \\to 0} \\frac{h}{h (\\sqrt{x+h} + \\sqrt{x})}$. This becomes $\\lim_{h \\to 0} \\frac{1}{\\sqrt{x+h} + \\sqrt{x}}$, which evaluates to $\\frac{1}{2\\sqrt{x}}$.' },
        { question: 'Find the derivative of $y = 2x^5 - \\cos(x) + \\frac{3}{x^2}$.', answer: 'First, rewrite as $y = 2x^5 - \\cos(x) + 3x^{-2}$. Then, differentiate: $y\' = 10x^4 - (-\\sin(x)) - 6x^{-3} = 10x^4 + \\sin(x) - \\frac{6}{x^3}$' },
        { question: 'At what point(s) does the graph of $f(x) = x^3 - 3x$ have a horizontal tangent line?', answer: 'A horizontal tangent line occurs when the derivative is zero. $f\'(x) = 3x^2 - 3$. Set $f\'(x) = 0$, which gives $3x^2 - 3 = 0$, so $3(x^2 - 1) = 0$. This occurs at $x=1$ and $x=-1$. The points are $(1, -2)$ and $(-1, 2)$.' }
    ]
};
