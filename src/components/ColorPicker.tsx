import React, { useState, useRef, useEffect } from 'react';
import { Editor, Range } from 'slate';

export const COLORS = ["#000000","#e60000",
  "#ff9900",
  "#ffff00",
  "#008a00",
  "#0066cc",
  "#9933ff",
  "#ffffff",
  "#facccc",
  "#ffebcc",
  "#ffffcc",
  "#cce8cc",
  "#cce0f5",
  "#ebd6ff",
  "#bbbbbb",
  "#f06666",
  "#ffc266",
  "#ffff66",
  "#66b966",
]

const ColorPicker = ({ 
  editor, 
  icon,
  format, 
  defaultColor = '#000000', 
  allowTransparent = false,
  title 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [textInputValue, setTextInputValue] = useState('');
  const dropdownRef = useRef(null);
  const marks = Editor.marks(editor);
  const currentColor = marks?.[format] || (allowTransparent ? 'transparent' : defaultColor);

  useEffect(() => {
    if (currentColor !== 'transparent' && currentColor) {
      setTextInputValue(currentColor);
    } else {
      setTextInputValue('');
    }
  }, [currentColor]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleColorSelect = (color) => {
    if (allowTransparent && color === 'transparent') {
      Editor.removeMark(editor, format);
    } else if (!allowTransparent && (color === defaultColor || !color)) {
      Editor.removeMark(editor, format);
    } else {
      Editor.addMark(editor, format, color);
    }
    
    setIsOpen(false);
  };

  const displayColor = currentColor === 'transparent' ? '#FFFFFF' : currentColor;
  const hasColor = marks?.[format] && currentColor !== 'transparent';

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onMouseDown={(event) => {
          event.preventDefault();
          setIsOpen(!isOpen);
        }}
        className="flex items-center justify-center p-1.5 hover:bg-gray-100 rounded transition-colors border-0 bg-transparent"
        title={title}
        style={{
          backgroundColor: isOpen ? '#E5E7EB' : 'transparent',
        }}
      >
        <div className="flex items-center gap-1">
          <div style={{ color: hasColor && currentColor !== 'transparent' ? currentColor : '#374151' }}>
            {icon}
          </div>
          <div
            className="w-4 h-4 border border-gray-400 rounded"
            style={{
              backgroundColor: displayColor,
              borderColor: currentColor === 'transparent' ? '#D1D5DB' : '#9CA3AF',
            }}
          />
        </div>
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-1 bg-white border border-gray-300 rounded shadow-lg z-50 p-4 min-w-[280px]">
          <div className="grid grid-cols-10 gap-1.5 mb-4">
            {COLORS.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => handleColorSelect(color)}
                className={`rounded border border-gray-300 hover:scale-110 transition-transform ${
                  currentColor === color ? 'ring-2 ring-blue-500 ring-offset-1' : ''
                }`}
                style={{ 
                  backgroundColor: color,
                  width: '28px',
                  height: '28px',
                  minWidth: '28px',
                  minHeight: '28px'
                }}
                title={color}
              />
            ))}
          </div>
          
          {allowTransparent && (
            <div className="mb-4 pb-3 border-b border-gray-200">
              <button
                type="button"
                onClick={() => handleColorSelect('transparent')}
                className={`w-full px-3 py-2 text-sm text-left rounded hover:bg-gray-100 flex items-center gap-2 ${
                  currentColor === 'transparent' ? 'bg-gray-200 font-semibold' : ''
                }`}
              >
                <div className="w-5 h-5 border-2 border-gray-400 rounded flex items-center justify-center">
                  <span className="text-xs">×</span>
                </div>
                <span>No Color</span>
              </button>
            </div>
          )}

          <div className="flex items-center gap-3">
            <input
              type="color"
              value={displayColor}
              readOnly
              className="flex-1 h-10 cursor-default rounded border border-gray-300 pointer-events-none"
            />
            <input
              type="text"
              value={textInputValue}
              onChange={(e) => {
                const value = e.target.value;
                setTextInputValue(value);
                if (value && /^#[0-9A-Fa-f]{6}$/.test(value)) {
                  handleColorSelect(value);
                }
              }}
              onBlur={(e) => {
                const value = e.target.value;
                if (value && /^#[0-9A-Fa-f]{6}$/.test(value)) {
                  handleColorSelect(value);
                } else if (!value) {
                  setTextInputValue(currentColor === 'transparent' ? '' : currentColor);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  const value = e.target.value;
                  if (value && /^#[0-9A-Fa-f]{6}$/.test(value)) {
                    handleColorSelect(value);
                  }
                  e.target.blur();
                }
              }}
              placeholder="#000000"
              className="w-24 px-3 py-2 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              pattern="^#[0-9A-Fa-f]{6}$"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ColorPicker;

