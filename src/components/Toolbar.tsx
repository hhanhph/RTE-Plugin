import React from 'react';
import { AlignLeft, AlignCenter, AlignRight, AlignJustify, ListBullet, ListNumber, Bold, Italic, Underline, Strikethrough, BlockQuote, Superscript, Subscript } from '../icons';
import HeaderDropdown from './toolbar-components/HeaderDropdown';
import MarkButton from './toolbar-components/MarkButton';
import BlockButton from './toolbar-components/BlockButton';
import TextColorButton from './toolbar-components/TextColorButton';
import BackgroundColorButton from './toolbar-components/BackgroundColorButton';
import LinkButton from './toolbar-components/LinkButton';
import ClearFormatButton from './toolbar-components/ClearFormatButton';
import InsertImageButton from './toolbar-components/InsertImageButton';
import InsertVideoButton from './toolbar-components/InsertVideoButton';
import InsertAudioButton from './toolbar-components/InsertAudioButton';
import InsertCarouselButton from './toolbar-components/InsertCarouselButton';

export const Toolbar = ({ className = '' }) => {
  return (
    <div className={`border rounded-lg border-gray-200 ${className}`}>
      <div className="flex flex-wrap items-center gap-0.5">
        <div className="flex items-center border-r border-gray-300 pl-4 pr-2">
          <HeaderDropdown />
        </div>
        
        <div className="flex items-center border-r border-gray-300">
          <MarkButton format="bold" icon={<Bold />} />
          <MarkButton format="italic" icon={<Italic />} />
          <MarkButton format="underline" icon={<Underline />} />
          <MarkButton format="strikethrough" icon={<Strikethrough />} />
          <MarkButton format="superscript" icon={<Superscript />} />
          <MarkButton format="subscript" icon={<Subscript />} />
          <TextColorButton />
          <BackgroundColorButton />
          <ClearFormatButton />
        </div>
        
        <div className="flex items-center border-r border-gray-300">
          <BlockButton format="block-quote" icon={<BlockQuote />} />
          <BlockButton format="numbered-list" icon={<ListNumber />} />
          <BlockButton format="bulleted-list" icon={<ListBullet />} />
        </div>
        
        <div className="flex items-center">
          <BlockButton format="left" icon={<AlignLeft />} />
          <BlockButton format="center" icon={<AlignCenter />} />
          <BlockButton format="right" icon={<AlignRight />} />
          <BlockButton format="justify" icon={<AlignJustify />} />
        </div>
        
        
        <div className="flex items-center gap-0.5">
          <LinkButton />
          <InsertImageButton />
          <InsertVideoButton />
          <InsertAudioButton />
          <InsertCarouselButton />
        </div>
      </div>
    </div>
  );
};
