
import React, { useEffect, useRef } from 'react';

type SectionType = 'text' | 'definitions' | 'two-column';

interface AddSectionMenuProps {
  onSelect: (type: SectionType) => void;
  onClose: () => void;
}

const AddSectionMenu: React.FC<AddSectionMenuProps> = ({ onSelect, onClose }) => {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [onClose]);

  const options: { label: string; type: SectionType }[] = [
    { label: 'Text Block', type: 'text' },
    { label: 'Key Definitions', type: 'definitions' },
    { label: 'Two-Column Layout', type: 'two-column' },
  ];

  return (
    <div
      ref={menuRef}
      className="absolute bottom-full mb-2 w-48 bg-white dark:bg-slate-800 rounded-md shadow-lg border border-slate-200 dark:border-slate-700 z-10"
    >
      <ul className="p-1">
        {options.map((option) => (
          <li key={option.type}>
            <button
              onClick={() => onSelect(option.type)}
              className="w-full text-left px-3 py-1.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-md"
            >
              {option.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default AddSectionMenu;
