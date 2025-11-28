import React from 'react';
import { useSlate } from 'slate-react';
import { Button } from '../Button';
import { isMarkActive, toggleMark, CustomEditor } from './utils';

interface MarkButtonProps {
  format: string;
  icon: any;
}

const MarkButton = ({ format, icon }: MarkButtonProps) => {
  const editor = useSlate() as CustomEditor;
  return (
    <Button
      active={isMarkActive(editor, format)}
      onPointerDown={(event) => event.preventDefault()}
      onClick={() => toggleMark(editor, format)}
      className="!border-0"
    >
      {icon}
    </Button>
  );
};

export default MarkButton;

