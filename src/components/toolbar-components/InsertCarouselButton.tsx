import React from 'react';
import { useSlateStatic } from 'slate-react';
import { Button } from '../Button';
import { Carousel } from '../../icons';
import { insertCarousel, CustomEditor } from './utils';

const InsertCarouselButton = () => {
  const editor = useSlateStatic() as CustomEditor;
  return (
    <Button
      active={false}
      onPointerDown={(event) => event.preventDefault()}
      onClick={(event) => {
        event.preventDefault();
        insertCarousel(editor);
      }}
      title="Insert Carousel"
      className="!border-0 !bg-transparent hover:!bg-transparent active:!bg-transparent"
    >
      <Carousel />
    </Button>
  );
};

export default InsertCarouselButton;

