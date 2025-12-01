import React, { useState } from 'react';
import { useSlateStatic } from 'slate-react';
import { Button } from '../Button';
import { Image } from '../../icons';
import { insertImage, CustomEditor } from './utils';
import { InsertImageModal } from './InsertImageModal';

const InsertImageButton = () => {
  const editor = useSlateStatic() as CustomEditor;
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleAddImage = (url: string, alt: string, credit: string) => {
    insertImage(editor, url, alt, credit);
    setIsModalOpen(false);
  };
  console.log('isModalOpen', isModalOpen);

  return (
    <>
      <Button
        active={false}
        onPointerDown={(event) => event.preventDefault()}
        onClick={(event) => {
          event.preventDefault();
          setIsModalOpen(true);
        }}
        title="Insert Image"
        className="!border-0 !bg-transparent hover:!bg-transparent active:!bg-transparent"
      >
        <Image />
      </Button>
      {isModalOpen && (
        <InsertImageModal
          onClose={() => setIsModalOpen(false)}
          onAdd={handleAddImage}
        />
      )}
    </>
  );
};

export default InsertImageButton;

