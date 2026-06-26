import React from 'react';
import { List } from 'react-window';

function Row({ index, style, data }) {
  const row = data.rows[index];
  return (
    <div style={{ ...style, display: 'flex', borderBottom: '1px solid #eee' }}>
      {data.columns.map((col, i) => (
        <div
          key={i}
          style={{
            minWidth: 140,
            padding: '6px 8px',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {row[col] === null || row[col] === undefined ? '' : String(row[col])}
        </div>
      ))}
    </div>
  );
}

export default function TableViewer({ rows = [], meta }) {
  const columns = meta?.fields ?? (rows[0] ? Object.keys(rows[0]) : []);
  const rowHeight = 36;
  const header = (
    <div style={{ display: 'flex', borderBottom: '2px solid #ccc', fontWeight: 600, background: '#fafafa' }}>
      {columns.map((col, i) => (
        <div key={i} style={{ minWidth: 140, padding: '8px' }}>
          {col}
        </div>
      ))}
    </div>
  );
  return (
    <div style={{ border: '1px solid #ddd', borderRadius: 4 }}>
      {header}
      <List height={480} itemCount={rows.length} itemSize={rowHeight} width="100%" itemData={{ rows, columns }}>
        {Row}
      </List>
    </div>
  );
}
