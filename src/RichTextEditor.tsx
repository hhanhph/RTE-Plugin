import isHotkey from 'is-hotkey';
import React, { useMemo, useCallback, useState, useRef, useEffect } from 'react';
import {
  Editor,
  Element as SlateElement,
  Transforms,
  createEditor,
  BaseEditor,
  Node,
  NodeEntry,
} from 'slate';
import { withHistory } from 'slate-history';
import {
  Editable,
  Slate,
  withReact,
  ReactEditor,
  RenderElementProps,
  RenderLeafProps,
} from 'slate-react';
import { Toolbar } from './components/Toolbar';
import { ImageElement, VideoElement, AudioElement, CarouselBlock, ImageSlide } from './components/toolbar-components';
import { fetchBlogArticleFromUrl } from './utils/builderApi';
import { CustomEditor, CustomElement } from './components/toolbar-components/utils';

type SlateValue = Node[];

interface RichTextEditorProps {
  value?: SlateValue | string;
  onChange?: (value: SlateValue) => void;
}

const HOTKEYS: Record<string, string> = {
  'mod+b': 'bold',
  'mod+i': 'italic',
  'mod+u': 'underline',
  'mod+`': 'code',
};

const withLinks = (editor: BaseEditor & ReactEditor): BaseEditor & ReactEditor => {
  const { isInline } = editor;

  editor.isInline = (element: Node) => {
    return SlateElement.isElement(element) && (element as CustomElement).type === 'link' ? true : isInline(element);
  };

  return editor;
};

const RichTextEditor: React.FC<RichTextEditorProps> = ({ value, onChange }) => {
  const [fetchedContent, setFetchedContent] = useState<SlateValue | null>(null);
  const editorRef = useRef<CustomEditor | null>(null);
  
  const editor = useMemo(() => {
    const ed = withLinks(withImages(withHistory(withReact(createEditor())))) as CustomEditor;
    editorRef.current = ed;
    return ed;
  }, []);
  
  useEffect(() => {
    const loadContent = async () => {
      const content = await fetchBlogArticleFromUrl();
      if (content && editorRef.current) {
        setFetchedContent(content);
        // Update editor content when fetched data arrives
        const ed = editorRef.current;
        Editor.withoutNormalizing(ed, () => {
          // Remove all existing nodes
          const children = [...ed.children];
          children.forEach((_, index) => {
            Transforms.removeNodes(ed, { at: [0] });
          });
          // Insert fetched content
          if (content.length > 0) {
            Transforms.insertNodes(ed, content, { at: [0] });
          }
        });
      }
    };
    loadContent();
  }, []);
  
  const defaultValue: SlateValue = [
    {
      type: 'paragraph',
      children: [{ text: '' }],
    },
  ];

  const isValidValue = (val: any): val is SlateValue => {
    if (!val) return false;
    if (Array.isArray(val) && val.length > 0) {
      return val.every(node => 
        node && 
        typeof node === 'object' && 
        SlateElement.isElement(node) &&
        'type' in node &&
        Array.isArray(node.children)
      );
    }
    if (typeof val === 'string') {
      try {
        const parsed = JSON.parse(val);
        return Array.isArray(parsed) && parsed.length > 0;
      } catch {
        return false;
      }
    }
    return false;
  };

  const initialValue = useMemo(() => {
    // Priority 1: Check fetched content from API
    if (fetchedContent && isValidValue(fetchedContent)) {
      return fetchedContent;
    }
    
    // Priority 2: Check the value prop (from Builder.io)
    if (value) {
      if (typeof value === 'string') {
        // Try to parse as JSON
        try {
          const parsed = JSON.parse(value);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed as SlateValue;
          }
        } catch {
          // If JSON parsing fails, return default
          return defaultValue;
        }
      } else if (isValidValue(value)) {
        return value;
      }
    }
    
    // Default fallback
    return defaultValue;
  }, [value, fetchedContent]);

  const handleChange = useCallback((newValue: SlateValue) => {
    if (!newValue || !Array.isArray(newValue) || newValue.length === 0) {
      return;
    }
    
    // Check if this is an actual content change (not just selection change)
    const isAstChange = editor.operations.some(
      op => 'set_selection' !== op.type
    );
    
    if (isAstChange) {
      // Always call onChange with the actual value (raw Slate JSON)
      if (onChange && typeof onChange === 'function') {
        onChange(newValue);
      }
    }
  }, [onChange, editor]);

  const renderElement = useCallback((props: RenderElementProps) => <Element {...props} />, []);
  const renderLeaf = useCallback((props: RenderLeafProps) => <Leaf {...props} />, []);

  return (
    <>
      <Slate 
        key={fetchedContent ? JSON.stringify(fetchedContent).slice(0, 50) : 'default'} 
        editor={editor} 
        initialValue={initialValue} 
        onChange={handleChange}
      >
        <Toolbar className="mb-2"/>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="max-h-[600px] overflow-y-auto rich-text-editor">
            <Editable
              className="min-h-[300px] outline-none [&_blockquote]:border-l-4 [&_blockquote]:border-gray-300 [&_blockquote]:pl-4 [&_blockquote]:my-4 [&_blockquote]:text-gray-600 [&_code]:bg-gray-100 [&_code]:px-1 [&_code]:py-0.5 [&_code]:rounded [&_code]:font-mono [&_code]:text-sm [&_h1]:text-3xl [&_h1]:font-bold [&_h1]:my-4 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:my-3 [&_h3]:text-xl [&_h3]:font-bold [&_h3]:my-3 [&_p]:my-2"
              renderElement={renderElement}
              renderLeaf={renderLeaf}
              placeholder="Enter some rich text…"
              spellCheck
              onKeyDown={(event: React.KeyboardEvent) => {
                for (const hotkey in HOTKEYS) {
                  if (isHotkey(hotkey, event)) {
                    event.preventDefault();
                    const mark = HOTKEYS[hotkey];
                    toggleMark(editor, mark);
                  }
                }
              }}
            />
          </div>
        </div>
      </Slate>
    </>
  );
};

const withImages = (editor: BaseEditor & ReactEditor): BaseEditor & ReactEditor => {
  const { isVoid, normalizeNode } = editor;
  
  editor.isVoid = (element: Node) => {
    if (SlateElement.isElement(element)) {
      const el = element as CustomElement;
      return el.type === 'image' || el.type === 'video' || el.type === 'audio' || el.type === 'carousel-block' || el.type === 'image-slide' ? true : isVoid(element);
    }
    return isVoid(element);
  };
  
  // Override normalizeNode to allow image-slide nodes in carousel-block
  editor.normalizeNode = (entry: NodeEntry) => {
    const [node, path] = entry;
    
    // Skip normalization for image-slide nodes (they're void elements)
    if (SlateElement.isElement(node) && (node as CustomElement).type === 'image-slide') {
      // Ensure it has at least one text node child
      if (!node.children || node.children.length === 0) {
        Transforms.setNodes(editor, { children: [{ text: '' }] }, { at: path });
        return;
      }
      // Don't normalize image-slide further - it's a void element
      return;
    }
    
    // Allow carousel-block to have image-slide children - skip normalization completely
    if (SlateElement.isElement(node) && (node as CustomElement).type === 'carousel-block') {
      // Only ensure it has at least one child (text node for void elements)
      if (!node.children || node.children.length === 0) {
        Transforms.setNodes(editor, { children: [{ text: '' }] }, { at: path });
        return;
      }
      // Check if it has image-slide children - if so, preserve them and don't normalize
      const hasImageSlides = node.children.some(child => 
        child && typeof child === 'object' && SlateElement.isElement(child) && (child as CustomElement).type === 'image-slide'
      );
      if (hasImageSlides) {
        // Has image-slide children - don't normalize at all, preserve them
        return;
      }
      // If no image-slides, still don't normalize to avoid issues
      return;
    }
    
    // For other nodes, check if they're children of carousel-block
    // If so, skip normalization to prevent leaf node access errors
    try {
      const parentPath = path.slice(0, -1);
      if (parentPath.length > 0) {
        const [parentNode] = Editor.node(editor, parentPath);
        if (SlateElement.isElement(parentNode) && (parentNode as CustomElement).type === 'carousel-block') {
          // This node is a child of carousel-block, skip normalization
          return;
        }
      }
    } catch {
      // If we can't get parent, continue with normal normalization
    }
    
    // Call default normalization for other nodes
    normalizeNode(entry);
  };
  
  return editor;
};

const toggleMark = (editor: CustomEditor, format: string, value: any = true): void => {
  const marks = Editor.marks(editor);
  const isActive = marks ? (value === true ? marks[format] === true : marks[format] === value) : false;

  if (isActive) {
    Editor.removeMark(editor, format);
  } else {
    Editor.addMark(editor, format, value);
  }
};

const Element: React.FC<RenderElementProps> = ({ attributes, children, element }) => {
  const style: React.CSSProperties = {};
  const customElement = element as CustomElement;
  if (isAlignElement(customElement)) {
    style.textAlign = customElement.align as React.CSSProperties['textAlign'];
  }
  
  switch (customElement.type) {
    case 'block-quote':
      return (
        <blockquote style={style} {...attributes}>
          {children}
        </blockquote>
      );
    case 'bulleted-list':
      return (
        <ul style={style} {...attributes}>
          {children}
        </ul>
      );
    case 'heading-one':
      return (
        <h1 style={style} {...attributes}>
          {children}
        </h1>
      );
    case 'heading-two':
      return (
        <h2 style={style} {...attributes}>
          {children}
        </h2>
      );
    case 'heading-three':
      return (
        <h3 style={style} {...attributes}>
          {children}
        </h3>
      );
    case 'heading-four':
      return (
        <h4 style={style} {...attributes}>
          {children}
        </h4>
      );
    case 'heading-five':
      return (
        <h5 style={style} {...attributes}>
          {children}
        </h5>
      );
    case 'heading-six':
      return (
        <h6 style={style} {...attributes}>
          {children}
        </h6>
      );
    case 'list-item':
      return (
        <li style={style} {...attributes}>
          {children}
        </li>
      );
    case 'numbered-list':
      return (
        <ol style={style} {...attributes}>
          {children}
        </ol>
      );
    case 'image':
      return <ImageElement attributes={attributes} element={customElement as any}>{children}</ImageElement>;
    case 'video':
      return <VideoElement attributes={attributes} element={customElement as any}>{children}</VideoElement>;
    case 'audio':
      return <AudioElement attributes={attributes} element={customElement as any}>{children}</AudioElement>;
    case 'carousel-block':
      return <CarouselBlock attributes={attributes} element={customElement}>{children}</CarouselBlock>;
    case 'link':
      return (
        <a 
          href={customElement.url} 
          {...attributes} 
          className="underline"
          style={{ color: '#2563eb' }}
        >
          {children}
        </a>
      );
    default:
      return (
        <p style={style} {...attributes}>
          {children}
        </p>
      );
  }
};

const Leaf: React.FC<RenderLeafProps> = ({ attributes, children, leaf }) => {
  if (leaf.bold) {
    children = <strong>{children}</strong>;
  }

  if (leaf.code) {
    children = <code>{children}</code>;
  }

  if (leaf.italic) {
    children = <em>{children}</em>;
  }

  if (leaf.underline) {
    children = <u>{children}</u>;
  }

  if (leaf.strikethrough) {
    children = <s>{children}</s>;
  }

  if (leaf.subscript) {
    children = <sub>{children}</sub>;
  }

  if (leaf.superscript) {
    children = <sup>{children}</sup>;
  }

  const style: React.CSSProperties = {};
  if (leaf.color) {
    style.color = leaf.color;
  }
  if (leaf.backgroundColor) {
    style.backgroundColor = leaf.backgroundColor;
  }

  return <span {...attributes} style={style}>{children}</span>;
};

const isAlignElement = (element: CustomElement): element is CustomElement & { align: string } => {
  return 'align' in element && typeof element.align === 'string';
};

export default RichTextEditor;

