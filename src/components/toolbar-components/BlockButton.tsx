import React from 'react';
import { useSlate } from 'slate-react';
import { Button } from '../Button';
import { isBlockActive, toggleBlock, isAlignType, CustomEditor } from './utils';

interface BlockButtonProps {
  format: string;
  icon: any;
}

const BlockButton = ({ format, icon }: BlockButtonProps) => {
  const editor = useSlate() as CustomEditor;
  
  return (
    <Button
      active={isBlockActive(
        editor,
        format,
        isAlignType(format) ? 'align' : 'type'
      )}
      onPointerDown={(event) => event.preventDefault()}
      onClick={() => toggleBlock(editor, format)}
      className="!border-0"
    >
      {icon}
    </Button>
  );
};

export default BlockButton;

