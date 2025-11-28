import React from 'react';
import { Editor, Element as SlateElement, Transforms } from 'slate';
import { useSlate } from 'slate-react';
import { toggleBlock, CustomEditor, CustomElement } from './utils';

interface HeaderOption {
  value: string;
  text: string;
}

const HeaderDropdown = () => {
  const editor = useSlate() as CustomEditor;

  const options: HeaderOption[] = [
    { value: 'paragraph', text: 'Normal' },
    { value: 'heading-one', text: 'Heading 1' },
    { value: 'heading-two', text: 'Heading 2' },
    { value: 'heading-three', text: 'Heading 3' },
    { value: 'heading-four', text: 'Heading 4' },
    { value: 'heading-five', text: 'Heading 5' },
    { value: 'heading-six', text: 'Heading 6' },
  ];

  const getActiveHeader = (): string => {
    const { selection } = editor;
    if (!selection) return 'paragraph';

    const [match] = Array.from(
      Editor.nodes(editor, {
        at: Editor.unhangRange(editor, selection),
        match: (n) => {
          if (!Editor.isEditor(n) && SlateElement.isElement(n)) {
            const element = n as { type?: string };
            const nodeType = element.type;
            return !!(nodeType && (
              nodeType === 'paragraph' || 
              nodeType.startsWith('heading-') || 
              /^h[1-6]$/.test(nodeType)
            ));
          }
          return false;
        },
      })
    );

    if (match) {
      const [node] = match;
      const element = node as { type?: string };
      const nodeType = element.type;
      
      if (nodeType && /^h[1-6]$/.test(nodeType)) {
        const headingMap: Record<string, string> = {
          'h1': 'heading-one',
          'h2': 'heading-two',
          'h3': 'heading-three',
          'h4': 'heading-four',
          'h5': 'heading-five',
          'h6': 'heading-six',
        };
        return headingMap[nodeType] || 'paragraph';
      }
      
      if (nodeType && (nodeType.startsWith('heading-') || nodeType === 'paragraph')) {
        return nodeType;
      }
    }
    return 'paragraph';
  };

  const changeHeaderData = (e: { target: { value: string } }): void => {
    const value = e.target.value;
    console.log('value', value);
    if (value === 'paragraph') {
      Transforms.setNodes(editor, { type: 'paragraph' } as Partial<CustomElement>);
    } else {
      toggleBlock(editor, value);
    }
  };

  return (
 
      <select
        value={getActiveHeader()}
        onChange={changeHeaderData}
        className="border-0 bg-transparent hover:bg-transparent active:bg-transparent min-w-[100px] cursor-pointer outline-none"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        e.target.focus();
      }}
      >
        {options.map((item, index) => (
          <option key={index} value={item.value}>
            {item.text}
          </option>
        ))}
      </select>
    
  );
};

export default HeaderDropdown;

