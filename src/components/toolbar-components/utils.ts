import {
  Editor,
  Element as SlateElement,
  Transforms,
  BaseEditor,
  BaseElement,
  Range,
} from 'slate';
import { ReactEditor } from 'slate-react';

export type CustomEditor = BaseEditor & ReactEditor;

export interface CustomElement extends BaseElement {
  type: string;
  align?: string;
  url?: string;
  alt?: string;
  photoCredit?: string;
  width?: string;
  height?: string;
}

export const LIST_TYPES = ['numbered-list', 'bulleted-list'] as const;
export const TEXT_ALIGN_TYPES = ['left', 'center', 'right', 'justify'] as const;

export type ListType = typeof LIST_TYPES[number];
export type TextAlignType = typeof TEXT_ALIGN_TYPES[number];
export type BlockFormat = string;

export const isAlignType = (format: string): format is TextAlignType => {
  return TEXT_ALIGN_TYPES.includes(format as TextAlignType);
};

export const isListType = (format: string): format is ListType => {
  return LIST_TYPES.includes(format as ListType);
};

export const isAlignElement = (element: SlateElement): element is CustomElement => {
  return 'align' in element;
};

export const isBlockActive = (
  editor: CustomEditor,
  format: string,
  blockType: 'type' | 'align' = 'type'
): boolean => {
  const { selection } = editor;
  if (!selection) return false;

  const [match] = Array.from(
    Editor.nodes(editor, {
      at: Editor.unhangRange(editor, selection),
      match: (n) => {
        if (!Editor.isEditor(n) && SlateElement.isElement(n)) {
          const element = n as CustomElement;
          if (blockType === 'align' && isAlignElement(n)) {
            return element.align === format;
          }
          return element.type === format;
        }
        return false;
      },
    })
  );

  return !!match;
};

export const isMarkActive = (
  editor: CustomEditor,
  format: string,
  value: any = true
): boolean => {
  const marks = Editor.marks(editor);
  if (!marks) return false;
  if (value === true) {
    return marks[format] === true;
  }
  return marks[format] === value;
};

export const toggleBlock = (editor: CustomEditor, format: string): void => {
  const isActive = isBlockActive(
    editor,
    format,
    isAlignType(format) ? 'align' : 'type'
  );
  const isList = isListType(format);

  Transforms.unwrapNodes(editor, {
    match: (n) =>
      !Editor.isEditor(n) &&
      SlateElement.isElement(n) &&
      isListType((n as CustomElement).type) &&
      !isAlignType(format),
    split: true,
  });
  
  let newProperties: Partial<CustomElement>;
  if (isAlignType(format)) {
    newProperties = {
      align: isActive ? undefined : format,
    } as Partial<CustomElement>;
  } else {
    const typeMap: Record<string, string> = {
      'heading-one': 'h1',
      'heading-two': 'h2',
      'heading-three': 'h3',
      'heading-four': 'h4',
      'heading-five': 'h5',
      'heading-six': 'h6',
    };
    newProperties = {
      type: isActive ? 'paragraph' : isList ? 'list-item' : (typeMap[format] || format),
    } as Partial<CustomElement>;
  }
  Transforms.setNodes(editor, newProperties);

  if (!isActive && isList) {
    const block = { type: format, children: [] };
    Transforms.wrapNodes(editor, block);
  }
};

export const toggleMark = (
  editor: CustomEditor,
  format: string,
  value: any = true
): void => {
  const isActive = isMarkActive(editor, format, value);

  if (isActive) {
    Editor.removeMark(editor, format);
  } else {
    Editor.addMark(editor, format, value);
  }
};

export const insertImage = (editor: CustomEditor, url: string, alt: string = '', photoCredit: string = ''): void => {
  const text = { text: '' };
  const image: CustomElement = { 
    type: 'image', 
    url, 
    alt: alt.trim() || undefined,
    photoCredit: photoCredit.trim() || undefined,
    children: [text] 
  };
  Transforms.insertNodes(editor, image);
};

export const insertVideo = (editor: CustomEditor, url: string): void => {
  const text = { text: '' };
  const video: CustomElement = { type: 'video', url, children: [text] };
  Transforms.insertNodes(editor, video);
  Transforms.insertNodes(editor, {
    type: 'paragraph',
    children: [{ text: '' }],
  } as CustomElement);
};

export const insertAudio = (editor: CustomEditor, url: string): void => {
  const text = { text: '' };
  const audio: CustomElement = { type: 'audio', url, children: [text] };
  Transforms.insertNodes(editor, audio);
  Transforms.insertNodes(editor, {
    type: 'paragraph',
    children: [{ text: '' }],
  } as CustomElement);
};

export const insertCarousel = (editor: CustomEditor): void => {
  const text = { text: '' };
  const carouselBlock: CustomElement = {
    type: 'carousel-block',
    children: [text],
  };
  try {
    Transforms.insertNodes(editor, carouselBlock);
    Transforms.insertNodes(editor, {
      type: 'paragraph',
      children: [{ text: '' }],
    } as CustomElement);
  } catch (error) {
    console.error('Error inserting carousel:', error);
  }
};

export const isLinkActive = (editor: CustomEditor): boolean => {
  const [link] = Array.from(
    Editor.nodes(editor, {
      match: (n) =>
        !Editor.isEditor(n) &&
        SlateElement.isElement(n) &&
        (n as CustomElement).type === 'link',
    })
  );
  return !!link;
};

export const unwrapLink = (editor: CustomEditor): void => {
  Transforms.unwrapNodes(editor, {
    match: (n) =>
      !Editor.isEditor(n) &&
      SlateElement.isElement(n) &&
      (n as CustomElement).type === 'link',
  });
};

export const wrapLink = (editor: CustomEditor, url: string): void => {
  if (isLinkActive(editor)) {
    unwrapLink(editor);
  }

  const { selection } = editor;
  if (!selection) return;

  const isCollapsed = Range.isCollapsed(selection);
  
  if (isCollapsed) {
    // If no text is selected, don't create a link
    return;
  }

  // Wrap the selected text in a link
  const link: CustomElement = {
    type: 'link',
    url,
    children: [],
  };

  Transforms.wrapNodes(editor, link, { split: true });
  Transforms.collapse(editor, { edge: 'end' });
};

export const getLinkData = (editor: CustomEditor): { url: string; text: string } | null => {
  const [linkNode] = Array.from(
    Editor.nodes(editor, {
      match: (n) =>
        !Editor.isEditor(n) &&
        SlateElement.isElement(n) &&
        (n as CustomElement).type === 'link',
    })
  );

  if (linkNode) {
    const [node] = linkNode;
    const element = node as CustomElement;
    const text = Editor.string(editor, linkNode[1]);
    return {
      url: element.url || '',
      text: text || '',
    };
  }

  return null;
};

export const clearFormat = (editor: CustomEditor): void => {
  const { selection } = editor;
  if (!selection) return;

  // List of all mark formats to clear
  const markFormats = [
    'bold',
    'italic',
    'underline',
    'strikethrough',
    'superscript',
    'subscript',
    'color',
    'backgroundColor',
    'code',
  ];

  // Remove all marks from the selection
  markFormats.forEach(format => {
    Editor.removeMark(editor, format);
  });

  // Get all nodes in the selection
  const nodes = Array.from(
    Editor.nodes(editor, {
      at: selection,
      match: (n) => !Editor.isEditor(n) && SlateElement.isElement(n),
    })
  );

  // Clear block formats for each node
  nodes.forEach(([node, path]) => {
    const element = node as CustomElement;
    
    // Reset heading types to paragraph
    if (element.type && (
      element.type.startsWith('heading-') ||
      /^h[1-6]$/.test(element.type)
    )) {
      Transforms.setNodes(editor, { type: 'paragraph' } as Partial<CustomElement>, { at: path });
    }
    
    // Remove alignment
    if (element.align) {
      Transforms.setNodes(editor, { align: undefined } as Partial<CustomElement>, { at: path });
    }
    
    // Unwrap block-quote
    if (element.type === 'block-quote') {
      Transforms.unwrapNodes(editor, {
        match: (n) =>
          !Editor.isEditor(n) &&
          SlateElement.isElement(n) &&
          (n as CustomElement).type === 'block-quote',
        at: path,
      });
    }
    
    // Unwrap lists
    if (element.type === 'numbered-list' || element.type === 'bulleted-list') {
      Transforms.unwrapNodes(editor, {
        match: (n) =>
          !Editor.isEditor(n) &&
          SlateElement.isElement(n) &&
          (isListType((n as CustomElement).type)),
        at: path,
      });
    }
    
    // Convert list items to paragraphs
    if (element.type === 'list-item') {
      Transforms.setNodes(editor, { type: 'paragraph' } as Partial<CustomElement>, { at: path });
      // Unwrap from list if still wrapped
      Transforms.unwrapNodes(editor, {
        match: (n) =>
          !Editor.isEditor(n) &&
          SlateElement.isElement(n) &&
          (isListType((n as CustomElement).type)),
        at: path,
      });
    }
  });
};

