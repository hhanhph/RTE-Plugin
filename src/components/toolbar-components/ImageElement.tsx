import React from 'react';
import { Transforms } from 'slate';
import { ReactEditor, useSlateStatic, useSelected, useFocused } from 'slate-react';
import { Button } from '../Button';
import { Icon } from '../Icon';

interface ImageElementProps {
  attributes: any;
  children: any;
  element: {
    url: string;
    alt?: string;
    photoCredit?: string;
  };
}

export const ImageElement = ({ attributes, children, element }: ImageElementProps) => {
  const editor = useSlateStatic() as ReactEditor;
  const path = ReactEditor.findPath(editor, element as any);
  const selected = useSelected();
  const focused = useFocused();

  return (
    <div {...attributes}>
      {children}
      <div contentEditable={false} className="relative">
        <img
          src={element.url}
          alt={element.alt || ''}
          className="block max-w-full max-h-80"
          style={{
            boxShadow: selected && focused ? '0 0 0 3px #B4D5FF' : 'none',
          }}
        />
        {element.photoCredit && (
          <div className="text-xs text-gray-600 mt-1 italic">
            {element.photoCredit}
          </div>
        )}
        <Button
          active
          onClick={() => Transforms.removeNodes(editor, { at: path })}
          className="absolute top-2 left-2 bg-white"
          style={{
            display: selected && focused ? 'inline' : 'none',
          }}
        >
          <Icon>✕</Icon>
        </Button>
      </div>
    </div>
  );
};

