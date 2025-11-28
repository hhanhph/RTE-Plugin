import React from 'react';
import { useSlate } from 'slate-react';
import { Button } from '../Button';
import { Link } from '../../icons';
import { isLinkActive, unwrapLink, wrapLink, CustomEditor } from './utils';

const LinkButton = () => {
  const editor = useSlate() as CustomEditor;
  const isActive = isLinkActive(editor);

  const handleClick = () => {
    if (isActive) {
      unwrapLink(editor);
    } else {
      const url = window.prompt('Enter the URL of the link:');
      if (!url) return;
      wrapLink(editor, url);
    }
  };

  return (
    <Button
      active={isActive}
      onPointerDown={(event) => event.preventDefault()}
      onClick={handleClick}
      className="!border-0"
      title="Insert Link"
    >
      <Link />
    </Button>
  );
};

export default LinkButton;

