import React from 'react';
import { Transforms } from 'slate';
import { ReactEditor, useSlateStatic, useSelected, useFocused } from 'slate-react';
import { Button } from '../Button';
import { Icon } from '../Icon';

interface AudioElementProps {
  attributes: any;
  children: any;
  element: {
    url: string;
  };
}

export const AudioElement = ({ attributes, children, element }: AudioElementProps) => {
  const editor = useSlateStatic();
  const path = ReactEditor.findPath(editor, element);
  const selected = useSelected();
  const focused = useFocused();
  const { url } = element;

  return (
    <div
      {...attributes}
      className="element-audio"
      style={{
        display: 'flex',
        justifyContent: 'center',
        boxShadow: selected && focused ? '0 0 0 3px #B4D5FF' : 'none',
      }}
    >
      <div contentEditable={false} style={{ width: '100%' }}>
        <div className="audio-wrapper w-full">
          <audio
            src={url}
            controls
            className="w-full"
            style={{ display: 'block' }}
          />
        </div>
        <Button
          active
          onClick={() => Transforms.removeNodes(editor, { at: path })}
          className="absolute top-2 left-2 bg-white"
          style={{
            display: selected && focused ? 'inline' : 'none',
            position: 'absolute',
          }}
        >
          <Icon>✕</Icon>
        </Button>
      </div>
      {children}
    </div>
  );
};

