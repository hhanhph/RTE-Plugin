import isHotkey from 'is-hotkey';
import React, { useMemo, useCallback } from 'react';
import {
  Editor,
  Element as SlateElement,
  Transforms,
  createEditor,
} from 'slate';
import { withHistory } from 'slate-history';
import {
  Editable,
  ReactEditor,
  Slate,
  useSlate,
  useSlateStatic,
  useSelected,
  useFocused,
  withReact,
} from 'slate-react';
import { Button, Icon, Toolbar } from './components';
import { deserializeFromHtml } from './slateHtml';

const HOTKEYS = {
  'mod+b': 'bold',
  'mod+i': 'italic',
  'mod+u': 'underline',
  'mod+`': 'code',
};

const LIST_TYPES = ['numbered-list', 'bulleted-list'];
const TEXT_ALIGN_TYPES = ['left', 'center', 'right', 'justify'];

const RichTextEditor = ({ value, onChange }) => {
  const editor = useMemo(() => {
    return withImages(withHistory(withReact(createEditor())));
  }, []);
  
  const defaultValue = [
    {
      type: 'paragraph',
      children: [{ text: '' }],
    },
  ];

  const isValidValue = (val) => {
    if (!val) return false;
    if (Array.isArray(val) && val.length > 0) {
      return val.every(node => 
        node && 
        typeof node === 'object' && 
        node.type && 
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
    if (!value) return defaultValue;
    
    if (typeof value === 'string') {
      try {
        const parsed = JSON.parse(value);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch {
        try {
          const deserialized = deserializeFromHtml(value);
          return deserialized.length > 0 ? deserialized : defaultValue;
        } catch (error) {
          console.error('Error deserializing HTML:', error);
          return defaultValue;
        }
      }
    }
    
    if (isValidValue(value)) {
      return value;
    }
    
    return defaultValue;
  }, [value]);

  const handleChange = useCallback((newValue) => {
    if (!newValue || !Array.isArray(newValue) || newValue.length === 0) {
      return;
    }
    if (onChange && typeof onChange === 'function') {
      onChange(newValue);
    }
  }, [onChange]);

  const renderElement = useCallback((props) => <Element {...props} />, []);
  const renderLeaf = useCallback((props) => <Leaf {...props} />, []);

  return (
    <div className="bg-gray-100 p-4 rounded-lg">
      <Slate editor={editor} initialValue={initialValue} onChange={handleChange}>
        <div className="bg-white rounded-lg shadow-sm mb-2 p-3">
          <Toolbar className="border-b border-gray-200">
            <div className="flex flex-wrap items-center gap-2">
          
              
              <div className="flex items-center gap-1 pr-2 mr-2">
                <MarkButton format="bold" icon="B" />
                <MarkButton format="italic" icon="I" />
                <MarkButton format="underline" icon="U" />
                <MarkButton format="strikethrough" icon="S" />
              </div>
              
              <div className="flex items-center gap-1 pr-2 mr-2">
                <MarkButton format="subscript" icon="X₁" />
                <MarkButton format="superscript" icon="X¹" />
              </div>
              
              <div className="flex items-center gap-1 pr-2 mr-2">
                <BlockButton format="heading-one" icon="H1" />
                <BlockButton format="heading-two" icon="H2" />
                <BlockButton format="heading-three" icon="H3" />
                <BlockButton format="block-quote" icon="❝" />
              </div>
              
              <div className="flex items-center gap-1 pr-2 mr-2">
                <BlockButton format="numbered-list" icon="1." />
                <BlockButton format="bulleted-list" icon="•" />
              </div>
              
              <div className="flex items-center gap-1 pr-2 mr-2">
                <BlockButton format="left" icon="◄" />
                <BlockButton format="center" icon="⬌" />
                <BlockButton format="right" icon="►" />
                <BlockButton format="justify" icon="⬌⬌" />
              </div>
              
              <div className="flex items-center gap-1">
                <InsertImageButton />
                <InsertVideoButton />
              </div>
            </div>
          </Toolbar>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <Editable
            className="min-h-[300px] outline-none [&_blockquote]:border-l-4 [&_blockquote]:border-gray-300 [&_blockquote]:pl-4 [&_blockquote]:my-4 [&_blockquote]:text-gray-600 [&_code]:bg-gray-100 [&_code]:px-1 [&_code]:py-0.5 [&_code]:rounded [&_code]:font-mono [&_code]:text-sm [&_ul]:pl-6 [&_ol]:pl-6 [&_ul]:my-2 [&_ol]:my-2 [&_li]:my-1 [&_h1]:text-3xl [&_h1]:font-bold [&_h1]:my-4 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:my-3 [&_h3]:text-xl [&_h3]:font-bold [&_h3]:my-3 [&_p]:my-2"
            renderElement={renderElement}
            renderLeaf={renderLeaf}
            placeholder="Enter some rich text…"
            spellCheck
            onKeyDown={(event) => {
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
      </Slate>
    </div>
  );
};

const withImages = (editor) => {
  const { isVoid } = editor;
  editor.isVoid = (element) => {
    return element.type === 'image' || element.type === 'video' ? true : isVoid(element);
  };
  return editor;
};

const insertImage = (editor, url) => {
  const text = { text: '' };
  const image = { type: 'image', url, children: [text] };
  Transforms.insertNodes(editor, image);
  Transforms.insertNodes(editor, {
    type: 'paragraph',
    children: [{ text: '' }],
  });
};

const insertVideo = (editor, url) => {
  const text = { text: '' };
  const video = { type: 'video', url, children: [text] };
  Transforms.insertNodes(editor, video);
  Transforms.insertNodes(editor, {
    type: 'paragraph',
    children: [{ text: '' }],
  });
};

const toggleBlock = (editor, format) => {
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
      isListType(n.type) &&
      !isAlignType(format),
    split: true,
  });
  
  let newProperties;
  if (isAlignType(format)) {
    newProperties = {
      align: isActive ? undefined : format,
    };
  } else {
    const typeMap = {
      'heading-one': 'h1',
      'heading-two': 'h2',
      'heading-three': 'h3',
    };
    newProperties = {
      type: isActive ? 'paragraph' : isList ? 'list-item' : (typeMap[format] || format),
    };
  }
  Transforms.setNodes(editor, newProperties);

  if (!isActive && isList) {
    const block = { type: format, children: [] };
    Transforms.wrapNodes(editor, block);
  }
};

const toggleMark = (editor, format) => {
  const isActive = isMarkActive(editor, format);

  if (isActive) {
    Editor.removeMark(editor, format);
  } else {
    Editor.addMark(editor, format, true);
  }
};

const isBlockActive = (editor, format, blockType = 'type') => {
  const { selection } = editor;
  if (!selection) return false;

  const [match] = Array.from(
    Editor.nodes(editor, {
      at: Editor.unhangRange(editor, selection),
      match: (n) => {
        if (!Editor.isEditor(n) && SlateElement.isElement(n)) {
          if (blockType === 'align' && isAlignElement(n)) {
            return n.align === format;
          }
          return n.type === format;
        }
        return false;
      },
    })
  );

  return !!match;
};

const isMarkActive = (editor, format) => {
  const marks = Editor.marks(editor);
  return marks ? marks[format] === true : false;
};

const Element = ({ attributes, children, element }) => {
  const style = {};
  if (isAlignElement(element)) {
    style.textAlign = element.align;
  }
  
  switch (element.type) {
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
        return <ImageElement attributes={attributes} element={element}>{children}</ImageElement>;
      case 'video':
        return <VideoElement attributes={attributes} element={element}>{children}</VideoElement>;
      case 'link':
        return (
          <a href={element.url} {...attributes} className="text-blue-600 underline">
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

const Leaf = ({ attributes, children, leaf }) => {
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

  return <span {...attributes}>{children}</span>;
};

const BlockButton = ({ format, icon }) => {
  const editor = useSlate();
  return (
    <Button
      active={isBlockActive(
        editor,
        format,
        isAlignType(format) ? 'align' : 'type'
      )}
      onPointerDown={(event) => event.preventDefault()}
      onClick={() => toggleBlock(editor, format)}
      className="!border-0 !bg-transparent hover:!bg-transparent active:!bg-transparent"
    >
      <Icon>{icon}</Icon>
    </Button>
  );
};

const MarkButton = ({ format, icon }) => {
  const editor = useSlate();
  return (
    <Button
      active={isMarkActive(editor, format)}
      onPointerDown={(event) => event.preventDefault()}
      onClick={() => toggleMark(editor, format)}
      className="!border-0 !bg-transparent hover:!bg-transparent active:!bg-transparent"
    >
      <Icon>{icon}</Icon>
    </Button>
  );
};

const isAlignType = (format) => {
  return TEXT_ALIGN_TYPES.includes(format);
};

const isListType = (format) => {
  return LIST_TYPES.includes(format);
};

const isAlignElement = (element) => {
  return 'align' in element;
};

const ImageElement = ({ attributes, children, element }) => {
  const editor = useSlateStatic();
  const path = ReactEditor.findPath(editor, element);
  const selected = useSelected();
  const focused = useFocused();

  return (
    <div {...attributes}>
      {children}
      <div contentEditable={false} className="relative">
        <img
          src={element.url}
          alt={element.alt || ''}
          className="block max-w-full max-h-80"
          style={{
            boxShadow: selected && focused ? '0 0 0 3px #B4D5FF' : 'none',
          }}
        />
        <Button
          active
          onClick={() => Transforms.removeNodes(editor, { at: path })}
          className="absolute top-2 left-2 bg-white"
          style={{
            display: selected && focused ? 'inline' : 'none',
          }}
        >
          <Icon>✕</Icon>
        </Button>
      </div>
    </div>
  );
};

const InsertImageButton = () => {
  const editor = useSlateStatic();
  return (
    <Button
      onMouseDown={(event) => {
        event.preventDefault();
        const url = window.prompt('Enter the URL of the image:');
        if (url) {
          insertImage(editor, url);
        }
      }}
      title="Insert Image"
      className="!border-0 !bg-transparent hover:!bg-transparent active:!bg-transparent"
    >
      <Icon>🖼️</Icon>
    </Button>
  );
};

const VideoElement = ({ attributes, children, element }) => {
  const editor = useSlateStatic();
  const path = ReactEditor.findPath(editor, element);
  const selected = useSelected();
  const focused = useFocused();
  const { url, width, height } = element;

  return (
    <div
      {...attributes}
      className="element-video"
      style={{
        display: 'flex',
        justifyContent: 'center',
        boxShadow: selected && focused ? '0 0 0 3px #B4D5FF' : 'none',
      }}
    >
      <div contentEditable={false} style={{ width: width || '100%', height: height || 'auto' }}>
        <div className="video-wrapper w-full">
          <iframe
            src={url}
            frameBorder="0"
            title={url}
            className="w-full"
            style={{ minHeight: height || '400px' }}
          />
        </div>
        <Button
          active
          onClick={() => Transforms.removeNodes(editor, { at: path })}
          className="absolute top-2 left-2 bg-white"
          style={{
            display: selected && focused ? 'inline' : 'none',
            position: 'absolute',
          }}
        >
          <Icon>✕</Icon>
        </Button>
      </div>
      {children}
    </div>
  );
};

const InsertVideoButton = () => {
  const editor = useSlateStatic();
  return (
    <Button
      onMouseDown={(event) => {
        event.preventDefault();
        const url = window.prompt('Enter the URL of the video:');
        if (url) {
          insertVideo(editor, url);
        }
      }}
      title="Insert Video"
      className="!border-0 !bg-transparent hover:!bg-transparent active:!bg-transparent"
    >
      <Icon>🎥</Icon>
    </Button>
  );
};

export default RichTextEditor;
