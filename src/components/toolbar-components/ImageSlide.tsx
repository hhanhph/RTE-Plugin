import React from 'react';
import { Button } from '../Button';
import { Icon } from '../Icon';

interface ImageSlideProps {
  element: {
    url: string;
    alt?: string;
    photoCredit?: string;
  };
  onRemove: () => void;
  attributes: any;
  children: any;
  key?: string;
}

export const ImageSlide = ({ element, onRemove, attributes, children }: ImageSlideProps) => {
  const [imageError, setImageError] = React.useState(false);

  return (
    <div {...attributes} className="relative group flex-shrink-0">
      {children}
      <div className="relative w-48 h-32 bg-gray-100 rounded border border-gray-300 overflow-hidden">
        {!imageError ? (
          <img
            src={element.url}
            alt={element.alt || ''}
            className="w-full h-full object-cover"
            onError={() => {
              setImageError(true);
            }}
            onLoad={() => {
              setImageError(false);
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs text-center p-2">
            <div>
              <p>Image not found</p>
              <p className="text-[10px] mt-1 break-all">{element.url}</p>
            </div>
          </div>
        )}
        <Button
          active
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onRemove();
          }}
          className="absolute top-1 right-1 !bg-red-600 hover:!bg-red-700 text-white opacity-80 hover:opacity-100 transition-opacity z-10"
          style={{ padding: '2px 6px', minWidth: 'auto', minHeight: 'auto' }}
          title="Remove image"
        >
          <Icon className="text-xs">✕</Icon>
        </Button>
      </div>
      {element.photoCredit && (
        <div className="text-xs text-gray-600 mt-1 italic">
          {element.photoCredit}
        </div>
      )}
      {element.alt && !element.photoCredit && (
        <div className="text-xs text-gray-600 mt-1 truncate" title={element.alt}>
          Image alt text: {element.alt}
        </div>
      )}
    </div>
  );
};

