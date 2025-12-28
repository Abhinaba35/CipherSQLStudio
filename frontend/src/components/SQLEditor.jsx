import { Editor } from '@monaco-editor/react';

const SQLEditor = ({ value, onChange, height = '400px' }) => {
  const handleEditorChange = (newValue) => {
    onChange(newValue || '');
  };

  return (
    <div className="sql-editor">
      <div className="sql-editor__container" style={{ height }}>
        <Editor
          height="100%"
          defaultLanguage="sql"
          value={value}
          onChange={handleEditorChange}
          theme="vs-dark"
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            wordWrap: 'on',
            automaticLayout: true,
            scrollBeyondLastLine: false,
            tabSize: 2,
            formatOnPaste: true,
            formatOnType: true,
          }}
        />
      </div>
    </div>
  );
};

export default SQLEditor;


