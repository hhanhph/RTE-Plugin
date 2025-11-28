import React from 'react';
import { useSlate } from 'slate-react';
import ColorPicker from '../ColorPicker';
import { TextColor } from '../../icons';
import { CustomEditor } from './utils';

const TextColorButton = () => {
  const editor = useSlate() as CustomEditor;
  return (
    <ColorPicker
      editor={editor}
      format="color"
      defaultColor="#000000"
      allowTransparent={false}
      icon={<TextColor />}
      title="Text Color"
    />
  );
};

export default TextColorButton;

