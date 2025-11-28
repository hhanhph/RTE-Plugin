import React from 'react';
import { useSlate } from 'slate-react';
import ColorPicker from '../ColorPicker';
import { TextBackgroundColor } from '../../icons';
import { CustomEditor } from './utils';

const BackgroundColorButton = () => {
  const editor = useSlate() as CustomEditor;
  return (
    <ColorPicker
      editor={editor}
      format="backgroundColor"
      defaultColor="#FFFFFF"
      allowTransparent={true}
      icon={<TextBackgroundColor />}
      title="Background Color"
    />
  );
};

export default BackgroundColorButton;

