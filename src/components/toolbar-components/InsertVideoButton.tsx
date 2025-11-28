import React from 'react';
import { useSlateStatic } from 'slate-react';
import { Button } from '../Button';
import { Video } from '../../icons';
import { insertVideo, CustomEditor } from './utils';

const InsertVideoButton = () => {
  const editor = useSlateStatic() as CustomEditor;
  return (
    <Button
      active={false}
      onPointerDown={(event) => event.preventDefault()}
      onClick={(event) => {
        event.preventDefault();
        const url = window.prompt('Enter the URL of the video:');
        if (url) {
          insertVideo(editor, url);
        }
      }}
      title="Insert Video"
      className="!border-0 !bg-transparent hover:!bg-transparent active:!bg-transparent"
    >
      <Video />
    </Button>
  );
};

export default InsertVideoButton;

