import React from 'react';
import { useSlateStatic } from 'slate-react';
import { Button } from '../Button';
import { Audio } from '../../icons';
import { insertAudio, CustomEditor } from './utils';

const InsertAudioButton = () => {
  const editor = useSlateStatic() as CustomEditor;
  return (
    <Button
      active={false}
      onPointerDown={(event) => event.preventDefault()}
      onClick={(event) => {
        event.preventDefault();
        const url = window.prompt('Enter the URL of the audio:');
        if (url) {
          insertAudio(editor, url);
        }
      }}
      title="Insert Audio"
      className="!border-0 !bg-transparent hover:!bg-transparent active:!bg-transparent"
    >
      <Audio />
    </Button>
  );
};

export default InsertAudioButton;

