import React from 'react';
import { Transforms } from 'slate';
import { ReactEditor, useSlateStatic, useSelected, useFocused } from 'slate-react';
import { Button } from '../Button';
import { Icon } from '../Icon';

interface VideoElementProps {
  attributes: any;
  children: any;
  element: {
    url: string;
    width?: string;
    height?: string;
  };
}

export const VideoElement = ({ attributes, children, element }: VideoElementProps) => {
  const editor = useSlateStatic();
  const path = ReactEditor.findPath(editor, element);
  const selected = useSelected();
  const focused = useFocused();
  const { url, width, height } = element;

  return (
    <div
      {...attributes}
      className="element-video"
      style={{
        display: 'flex',
        justifyContent: 'center',
        boxShadow: selected && focused ? '0 0 0 3px #B4D5FF' : 'none',
      }}
    >
      <div contentEditable={false} style={{ width: width || '100%', height: height || 'auto' }}>
        <div className="video-wrapper w-full">
          <iframe
            src={url}
            frameBorder="0"
            title={url}
            className="w-full"
            style={{ minHeight: height || '400px' }}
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

