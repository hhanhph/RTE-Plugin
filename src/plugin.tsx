import React from 'react';
import { Builder } from '@builder.io/react';
import RichTextEditor from './RichTextEditor';
import './styles.css';

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    console.error('RichTextEditor error:', error, errorInfo);
  }

  render(): React.ReactNode {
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

interface RichTextEditorWrapperProps {
  value?: any;
  onChange?: (value: any) => void;
}

function RichTextEditorWrapper(props: RichTextEditorWrapperProps): React.ReactElement {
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
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return (
      <div style={{ padding: '10px', color: 'red' }}>
        Wrapper Error: {errorMessage}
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

