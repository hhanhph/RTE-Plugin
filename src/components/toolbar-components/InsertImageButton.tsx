import React from 'react';
import { useSlateStatic } from 'slate-react';
import { Button } from '../Button';
import { Image } from '../../icons';
import { insertImage, CustomEditor } from './utils';

const InsertImageButton = () => {
  const editor = useSlateStatic() as CustomEditor;
  return (
    <Button
      active={false}
      onPointerDown={(event) => event.preventDefault()}
      onClick={(event) => {
        event.preventDefault();
        const url = window.prompt('Enter the URL of the image:');
        if (url) {
          insertImage(editor, url);
        }
      }}
      title="Insert Image"
      className="!border-0 !bg-transparent hover:!bg-transparent active:!bg-transparent"
    >
      <Image />
    </Button>
  );
};

export default InsertImageButton;

