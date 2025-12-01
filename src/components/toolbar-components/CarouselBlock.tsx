import React from 'react';
import { Editor, Transforms, Element as SlateElement } from 'slate';
import { ReactEditor, useSlateStatic, useSelected, useFocused } from 'slate-react';
import { Button } from '../Button';
import { Icon } from '../Icon';
import { ImageSlide } from './ImageSlide';
import { ImageModal } from './ImageModal';

interface CarouselBlockProps {
  attributes: any;
  children: any;
  element: any;
}

export const CarouselBlock = ({ attributes, children, element }: CarouselBlockProps) => {
  if (!element || typeof element !== 'object') {
    return <div {...attributes}>{children}</div>;
  }

  const editor = useSlateStatic() as ReactEditor;
  let path;
  try {
    path = ReactEditor.findPath(editor, element as any);
  } catch (error) {
    console.error('Error finding path for carousel:', error);
    return <div {...attributes}>{children}</div>;
  }

  if (!Array.isArray(path)) {
    return <div {...attributes}>{children}</div>;
  }

  const selected = useSelected();
  const focused = useFocused();
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [updateKey, setUpdateKey] = React.useState(0);

  // Get slides from current element, filtering out text nodes
  // Read current element directly from editor inside useMemo to always get latest state
  const slides = React.useMemo(() => {
    let currentElement;
    try {
      [currentElement] = Editor.node(editor, path);
    } catch {
      currentElement = element;
    }
    
    const el = currentElement || element;
    if (!el || !el.children || !Array.isArray(el.children)) {
      return [];
    }
    // Filter out text nodes (nodes without 'type' property) and only keep image-slide elements
    const filtered = el.children.filter(child => 
      child && 
      typeof child === 'object' && 
      child.type === 'image-slide' && // Must be image-slide type
      !child.text && // Exclude text nodes (they have 'text' property but no 'type')
      child.url // Ensure it has a URL
    );
    return filtered;
  }, [editor, path, element, updateKey]);

 
  const handleAddImage = (url, alt = '', photoCredit = '') => {
    if (!url || !url.trim()) return;
    
    const newSlide = {
      type: 'image-slide',
      url: url.trim(),
      alt: alt.trim() || undefined,
      photoCredit: photoCredit.trim() || undefined,
      children: [{ text: '' }],
    };
    
    try {
      // Read the current node to prepare the update
      let [currentNode] = Editor.node(editor, path);
      const node = currentNode as any;
      
      let finalSlides = [];
      
      if (!node || !Array.isArray(node.children)) {
        // If no children, just add the new slide
        finalSlides = [newSlide];
      } else {
        // Get current slides (excluding text nodes) - filter properly
        const currentSlides = node.children
          .filter(child => 
            child && 
            typeof child === 'object' && 
            child.type === 'image-slide' &&
            !child.text && // Exclude text nodes
            child.url // Ensure it has a URL
          )
          .map(slide => ({
            type: 'image-slide',
            url: slide.url,
            alt: slide.alt || undefined,
            photoCredit: slide.photoCredit || undefined,
            children: slide.children || [{ text: '' }]
          }));
        
        // Remove duplicates by URL - keep only unique URLs
        const seenUrls = new Set();
        const uniqueSlides = currentSlides.filter(slide => {
          if (seenUrls.has(slide.url)) {
            return false; // Duplicate URL, skip it
          }
          seenUrls.add(slide.url);
          return true;
        });
        
        // Check if the new slide URL already exists
        if (seenUrls.has(newSlide.url)) {
          setIsModalOpen(false);
          return;
        }
        
        // Add the new slide to the unique slides
        finalSlides = [...uniqueSlides, newSlide];
      }
      
       // Use withoutNormalizing to update children
       Editor.withoutNormalizing(editor, () => {
         // Read current node to find insertion point
         [currentNode] = Editor.node(editor, path);
         
         // Find the last image-slide or insert at the beginning
         let insertIndex = 0;
         if (node && node.children && node.children.length > 0) {
           // Find the index after the last image-slide (compatible approach)
           let lastSlideIndex = -1;
           for (let i = node.children.length - 1; i >= 0; i--) {
             const child = node.children[i];
             if (child && typeof child === 'object' && child.type === 'image-slide') {
               lastSlideIndex = i;
               break;
             }
           }
           if (lastSlideIndex >= 0) {
             insertIndex = lastSlideIndex + 1;
           }
         }
         
         // Insert the new slide at the appropriate position
         Transforms.insertNodes(editor, newSlide, { at: [...path, insertIndex] });
         
         // Always ensure there's a text node at the end for void elements
         [currentNode] = Editor.node(editor, path);
         const nodeForText = currentNode as any;
         const hasTextNode = nodeForText?.children?.some((child: any) => 
           child && typeof child === 'object' && child.text !== undefined && !child.type
         );
         if (!hasTextNode) {
           Transforms.insertNodes(editor, [{ text: '' }], { at: [...path, (nodeForText?.children?.length || 0)] });
         }
        
        // Verify the update IMMEDIATELY within withoutNormalizing
        [currentNode] = Editor.node(editor, path);
      });
      
      // Read the node after update to verify (after normalization might have run)
      const [updatedNode] = Editor.node(editor, path);
      const updatedNodeAny = updatedNode as any;
      const imageSlides = updatedNodeAny?.children?.filter((c: any) => c && c.type === 'image-slide') || [];
     
      // If normalization removed the image-slide nodes, restore them
      if (imageSlides.length === 0 && finalSlides.length > 0) {
        Editor.withoutNormalizing(editor, () => {
          const restoreChildren = [...finalSlides, { text: '' }];
          Transforms.setNodes(editor, { children: restoreChildren }, { at: path });
        });
        setUpdateKey(prev => prev + 1);
      } else {
        // Force a re-render to show the updated slides
        setUpdateKey(prev => prev + 1);
      }
      
      setIsModalOpen(false);
      
    } catch (error) {
      console.error('Error adding image to carousel:', error);
    }
  };

  const handleRemoveImage = (index: number) => {
    try {
      // Get the current node from the editor to ensure we have the latest state
      const [currentNode] = Editor.node(editor, path);
      const node = currentNode as any;
      
      if (!node || !Array.isArray(node.children)) {
        return;
      }
      
      // Find all image-slide nodes
      const imageSlides: any[] = [];
      node.children.forEach((child: any) => {
        if (
          child && 
          typeof child === 'object' && 
          child.type === 'image-slide' &&
          !child.text &&
          child.url
        ) {
          imageSlides.push(child);
        }
      });
      
      if (index < 0 || index >= imageSlides.length) return;
      
      // Get the image-slide element we want to remove
      const slideToRemove = imageSlides[index];
      
      // Find the actual path of this element in the editor (like ImageElement does)
      let slidePath: number[];
      try {
        slidePath = ReactEditor.findPath(editor, slideToRemove as any);
      } catch (error) {
        // Fallback: try to find it by iterating
        const [currentNodeForPath] = Editor.node(editor, path);
        const nodeForPath = currentNodeForPath as any;
        if (nodeForPath && Array.isArray(nodeForPath.children)) {
          const childIndex = nodeForPath.children.findIndex(
            child => child === slideToRemove || 
            (child && typeof child === 'object' && child.url === slideToRemove.url && child.type === 'image-slide')
          );
          if (childIndex >= 0) {
            slidePath = [...path, childIndex];
          } else {
            console.error('Could not find slide in children');
            return;
          }
        } else {
          return;
        }
      }
      
      // Get the actual index of the slide in the children array
      const actualChildIndex = node.children.findIndex(
        (child: any) => child === slideToRemove || 
        (child && typeof child === 'object' && child.url === slideToRemove.url && child.type === 'image-slide')
      );
      
      if (actualChildIndex < 0) {
        console.error('Could not find slide in children array');
        return;
      }
      
      // Create new children array without the removed slide
      const newChildren = node.children.filter((_: any, i: number) => i !== actualChildIndex);
      
      // Ensure at least one text node exists
      const hasTextNode = newChildren.some(child => 
        child && typeof child === 'object' && child.text !== undefined && !child.type
      );
      if (!hasTextNode && newChildren.length === 0) {
        newChildren.push({ text: '' });
      }
      
      // Remove the entire carousel-block and reinsert it with updated children
      Editor.withoutNormalizing(editor, () => {
        // Create updated carousel-block node
        const updatedCarouselBlock = {
          ...currentNode,
          children: newChildren,
        };
        
        // Remove the old carousel-block
        Transforms.removeNodes(editor, { at: path });
        
        // Reinsert with updated children
        Transforms.insertNodes(editor, updatedCarouselBlock, { at: path });
      });
      
      // Force a re-render to show the updated slides
      setUpdateKey(prev => prev + 1);
    } catch (error) {
      console.error('Error removing image from carousel:', error);
    }
  };

  const handleRemoveCarousel = () => {
    if (window.confirm('Remove carousel?')) {
      try {
        Transforms.removeNodes(editor, { at: path });
      } catch (error) {
        console.error('Error removing carousel:', error);
      }
    }
  };

  return (
    <div {...attributes} contentEditable={false}>
      {children}
      <div
        className="my-4 p-4 border border-gray-300 rounded-lg bg-gray-50 relative min-h-[300px]"
        style={{
          boxShadow: selected && focused ? '0 0 0 3px #B4D5FF' : 'none',
        }}
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-gray-700">Image Carousel</h3>
          <Button
            active
            onClick={handleRemoveCarousel}
            className="!border-0 !bg-transparent hover:!bg-red-100 active:!bg-red-200 text-red-600"
          >
            <Icon>✕</Icon>
          </Button>
        </div>

        {!Array.isArray(slides) || slides.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p className="mb-2">No images in carousel</p>
            <Button
              onClick={() => setIsModalOpen(true)}
              className="!border border-gray-300 !bg-white hover:!bg-gray-100"
            >
              <Icon>+ Add Image</Icon>
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex gap-3 overflow-x-auto overflow-y-hidden">
              {Array.isArray(slides) && slides.map((slide, index) => {
                if (!slide || typeof slide !== 'object' || !slide.url) return null;
                return (
                  <ImageSlide
                    key={`slide-${index}-${slide.url}`}
                    element={slide}
                    attributes={{}}
                    onRemove={() => handleRemoveImage(index)}
                  >
                    <span />
                  </ImageSlide>
                );
              })}
            </div>
            <Button
              onClick={() => setIsModalOpen(true)}
              className="!border border-gray-300 !bg-white hover:!bg-gray-100 w-full"
            >
              <Icon>+ Add Image</Icon>
            </Button>
          </div>
        )}

       {isModalOpen && (
          <div className="absolute inset-0 bg-opacity-50 flex items-center justify-center z-50 rounded-lg">
            <ImageModal
              onClose={() => setIsModalOpen(false)}
              onAdd={handleAddImage}
            />
          </div>
        )}
      </div>
    </div>
  );
};

