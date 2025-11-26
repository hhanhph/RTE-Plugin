import React from 'react';
import { Builder } from '@builder.io/react';
import RichTextEditor from './RichTextEditor';
import './styles.css';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('RichTextEditor error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '10px', border: '1px solid red', color: 'red' }}>
          <p>Error: {this.state.error?.message || 'Unknown error'}</p>
          <pre>{this.state.error?.stack}</pre>
        </div>
      );
    }

    return this.props.children;
  }
}

function RichTextEditorWrapper(props) {
  try {
    return (
      <ErrorBoundary>
        <RichTextEditor
          value={props.value}
          onChange={props.onChange}
        />
      </ErrorBoundary>
    );
  } catch (error) {
    console.error('Wrapper error:', error);
    return (
      <div style={{ padding: '10px', color: 'red' }}>
        Wrapper Error: {error.message}
      </div>
    );
  }
}

Builder.registerEditor({
  name: 'RichTextEditor',
  component: RichTextEditorWrapper,
  friendlyName: 'Rich Text Editor',
  helperText: 'A rich text editor with formatting options and image carousel support',
});