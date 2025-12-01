import React from 'react';
import { useSlate } from 'slate-react';
import { Button } from '../Button';
import { clearFormat, CustomEditor } from './utils';
import { ClearFormat as ClearFormatIcon } from '../../icons';

const ClearFormatButton = () => {
  const editor = useSlate() as CustomEditor;
  
  return (
    <Button
      active={false}
      onPointerDown={(event) => event.preventDefault()}
      onClick={() => clearFormat(editor)}
      className="!border-0"
      title="Clear Formatting"
    >
      <ClearFormatIcon />
    </Button>
  );
};

export default ClearFormatButton;

