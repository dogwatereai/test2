
import { useState, useEffect, useCallback, RefObject } from 'react';

// Reusable text node traversal logic
const getTextNodes = (el: Node): Text[] => {
    const textNodes: Text[] = [];
    if (!el) return textNodes;
    
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, (node) => {
      let parent = node.parentElement;
      while (parent && parent !== el) {
        // Only reject text nodes inside MathJax containers.
        // We now INCLUDE text from existing annotations to get correct offsets.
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


export const useTextSelection = (containerRef: RefObject<HTMLElement>) => {
  const [selection, setSelection] = useState<Selection | null>(null);
  const [toolbarPosition, setToolbarPosition] = useState<{ top: number; left: number } | null>(null);

  const clearSelection = useCallback(() => {
    setToolbarPosition(null);
    setSelection(null);
    window.getSelection()?.removeAllRanges();
  }, []);

  const handleSelection = useCallback(() => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || !containerRef.current?.contains(sel.anchorNode)) {
      setToolbarPosition(null); // Keep this to hide toolbar
      return;
    }

    setSelection(sel);
    const range = sel.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    setToolbarPosition({
      top: rect.top + window.scrollY - 45,
      left: rect.left + window.scrollX + rect.width / 2,
    });
  }, [containerRef]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Use document to capture mouseup everywhere, then check if selection is inside container
    document.addEventListener('mouseup', handleSelection);
    return () => {
      document.removeEventListener('mouseup', handleSelection);
    };
  }, [containerRef, handleSelection]);


  const getSelectionOffsets = useCallback(() => {
    const sel = window.getSelection();
    const container = containerRef.current;
    if (!sel || sel.rangeCount === 0 || !container) return null;

    const range = sel.getRangeAt(0);
    // Crucial check: ensure the selection range is actually within our managed container
    if (!container.contains(range.startContainer) || !container.contains(range.endContainer)) {
      return null;
    }

    const allTextNodes = getTextNodes(container);
    let start = -1;
    let end = -1;
    let accumulatedLength = 0;

    for (const node of allTextNodes) {
      // Check if the start of the selection is in the current text node
      if (start === -1 && node === range.startContainer) {
        start = accumulatedLength + range.startOffset;
      }
      // Check if the end of the selection is in the current text node
      if (end === -1 && node === range.endContainer) {
        end = accumulatedLength + range.endOffset;
      }
      // If we've found both, we can stop iterating
      if (start !== -1 && end !== -1) {
        break;
      }
      accumulatedLength += node.nodeValue?.length || 0;
    }

    // Final validation to ensure we got a valid, non-zero-length range
    if (start === -1 || end === -1 || start >= end) {
      console.warn("Failed to calculate valid selection offsets.", { start, end });
      return null;
    }

    return { start, end, text: range.toString().trim() };
  }, [containerRef]);

  return { selection, toolbarPosition, getSelectionOffsets, clearSelection };
};
