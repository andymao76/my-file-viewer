import React, { useState, useEffect } from 'react';
import { parseCsv, parseJson, parseXml, parseXlsx } from './parsers';
import TableViewer from './TableViewer';
import JsonView from '@uiw/react-json-view';

export default function FileViewer({ file }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [view, setView] = useState(null);

  useEffect(() => {
    if (!file) {
      setLoading(false);
      setView(null);
      setError(null);
      return;
    }
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const name = file.name || '';
        const ext = (name.split('.').pop() || '').toLowerCase();
        const text = await file.text();
        const arrayBuffer = await file.arrayBuffer();
        if (ext === 'csv' || ext === 'tsv') {
          const { rows, meta } = await parseCsv(text, { delimiter: ext === 'tsv' ? '\t' : ',' });
          if (cancelled) return;
          setView({ type: 'table', data: rows, meta });
        } else if (ext === 'json' || text.trim().startsWith('{') || text.trim().startsWith('[')) {
          const data = await parseJson(text);
          if (cancelled) return;
          setView({ type: 'json', data });
        } else if (ext === 'xml' || text.trim().startsWith('<')) {
          const data = await parseXml(text);
          if (cancelled) return;
          setView({ type: 'json', data });
        } else if (['xlsx', 'xls', 'xlsb'].includes(ext)) {
          const parsed = await parseXlsx(arrayBuffer);
          if (cancelled) return;
          setView({ type: 'excel', data: parsed });
        } else {
          try {
            const data = JSON.parse(text);
            if (cancelled) return;
            setView({ type: 'json', data });
          } catch (e) {
            throw new Error('Unknown or unsupported file type');
          }
        }
      } catch (err) {
        setError(err.message || String(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [file]);

  if (loading) return <div>Loading…</div>;
  if (error) return (
    <div role="alert" style={{ color: 'red' }}>
      Error: {error}
    </div>
  );
  if (!view) return <div>No preview available</div>;

  if (view.type === 'table') {
    return <TableViewer rows={view.data} meta={view.meta} />;
  }
  if (view.type === 'excel') {
    const { sheets, sheetNames } = view.data;
    const [sheet, setSheet] = useState(sheetNames[0]);
    return (
      <div>
        <div style={{ marginBottom: 8 }}>
          <label>Sheet: </label>
          <select value={sheet} onChange={(e) => setSheet(e.target.value)}>
            {sheetNames.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
        <TableViewer rows={sheets[sheet]} />
      </div>
    );
  }
  if (view.type === 'json') {
    return (
      <JsonView
        value={view.data}
        collapsed={1}
        enableClipboard={true}
        displayDataTypes={false}
        indentWidth={2}
        style={{ fontSize: 13 }}
      />
    );
  }

  return <div>Unsupported preview type</div>;
}
