import { useState } from 'react'
import FileViewer from './components/FileViewer.jsx'
import './App.css'

function App() {
  const [file, setFile] = useState(null)

  const handleFileChange = (e) => {
    const f = e.target.files[0]
    if (f) setFile(f)
  }

  return (
    <>
      <section id="center">
        <div>
          <h1>我的文件查看器</h1>
          <p>选择 CSV / JSON / XML / Excel 文件预览</p>
          <input
            type="file"
            accept=".csv,.tsv,.json,.xml,.xlsx,.xls"
            onChange={handleFileChange}
            style={{ marginTop: 12, fontSize: 16 }}
          />
          {file && <p style={{ marginTop: 8, color: '#666' }}>已选择: {file.name} ({(file.size / 1024).toFixed(1)} KB)</p>}
        </div>
      </section>

      <div className="ticks"></div>

      <section id="preview" style={{ maxWidth: 900, margin: '0 auto', padding: '0 24px' }}>
        <FileViewer file={file} />
      </section>

      <div className="ticks"></div>
      <section id="spacer"></section>
    </>
  )
}

export default App
