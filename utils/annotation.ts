
import { Annotation } from '../types';

/**
 * Traverses a DOM element to find all text nodes that are not inside
 * a MathJax container. This is crucial for accurately calculating character
 * offsets for new annotations, even when they overlap.
 * @param el The root element to search within.
 * @returns An array of valid Text nodes.
 */
const getTextNodes = (el: Node): Text[] => {
  const textNodes: Text[] = [];
  if (!el) return textNodes;

  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, (node) => {
    let parent = node.parentElement;
    while (parent && parent !== el) {
      // Exclude text only within MathJax elements.
      // We no longer exclude our own wrappers to allow for overlapping/adjacent annotations.
      const classAttr = (parent as Element).getAttribute?.('class') || '';
      if (classAttr.includes('MathJax')) {
        return NodeFilter.FILTER_REJECT;
      }
      parent = parent.parentElement;
    }
    return NodeFilter.FILTER_ACCEPT;
  });

  let node;
  while ((node = walk.nextNode())) {
    textNodes.push(node as Text);
  }
  return textNodes;
};

/**
 * Applies a list of annotations (highlights and bookmarks) to the content
 * within a given container element. It cleans up old annotations before applying
 * new ones to ensure a fresh render.
 * @param container The DOM element containing the course content.
 * @param annotations An array of Annotation objects to render.
 */
export const applyAnnotations = (container: HTMLElement, annotations: Annotation[]): void => {
  // 1. Cleanup: Remove any previous annotation wrappers to prevent duplicates.
  // This is simpler and more reliable than trying to patch the DOM.
  container.querySelectorAll('.annotation-wrapper').forEach(el => {
    if (el.parentNode) {
      while (el.firstChild) {
        el.parentNode.insertBefore(el.firstChild, el);
      }
      el.parentNode.removeChild(el);
    }
  });
  // Merge any adjacent text nodes that resulted from the cleanup.
  container.normalize();

  if (!annotations || annotations.length === 0) return;

  // 2. Get a fresh list of all valid text nodes to work with.
  const allTextNodes = getTextNodes(container);
  if (allTextNodes.length === 0) return;

  // 3. Create DOM Range objects for each annotation based on character offsets.
  const rangesToWrap: { range: Range, annotation: Annotation }[] = [];
  for (const annotation of annotations) {
    // FIX: Add a check for the selector property. Section-level notes do not have
    // a selector and should not be rendered inline.
    if (!annotation.selector) {
      continue;
    }

    const { start, end } = annotation.selector;
    if (start >= end) continue; // Ignore invalid annotations

    const range = document.createRange();
    let charCount = 0;
    let foundStart = false;

    for (const node of allTextNodes) {
      const nodeLength = node.nodeValue?.length || 0;
      if (!foundStart && start >= charCount && start < charCount + nodeLength) {
        range.setStart(node, start - charCount);
        foundStart = true;
      }
      if (foundStart && end > charCount && end <= charCount + nodeLength) {
        range.setEnd(node, end - charCount);
        rangesToWrap.push({ range, annotation });
        break; // Found the end, move to the next annotation
      }
      charCount += nodeLength;
    }
  }
  
  // 4. Wrap ranges from last to first. This is CRITICAL. By processing them
  // in reverse order, we avoid messing up the DOM structure and character
  // offsets for subsequent ranges that need to be wrapped.
  rangesToWrap
    .sort((a, b) => b.range.compareBoundaryPoints(Range.START_TO_START, a.range))
    .forEach(({ range, annotation }) => {
      try {
        const wrapper = document.createElement('span');
        wrapper.className = `annotation-wrapper ${annotation.type === 'highlight' ? `highlight-${annotation.color}` : 'highlight-note'}`;
        wrapper.dataset.annotationId = annotation.id;
        
        // This can fail if the range spans across incompatible DOM elements.
        // The try-catch prevents one bad annotation from breaking all others.
        range.surroundContents(wrapper);
      } catch (e) {
        console.warn("Could not apply annotation (likely spans complex elements):", annotation, e);
      }
    });
};
