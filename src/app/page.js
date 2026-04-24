"use client";

import { useState, useEffect } from "react";
import "./globals.css";

// made by ANISH SETHI

function TreeViewer({ nodeName, childrenObj, isRoot = false }) {
  const [expanded, setExpanded] = useState(true);
  const childrenKeys = Object.keys(childrenObj || {});
  
  return (
    <div className={`tree-node-wrapper ${isRoot ? 'animate-fade-in' : ''}`}>
      <div 
        className="node-label" 
        onClick={() => childrenKeys.length > 0 && setExpanded(!expanded)}
        style={{ cursor: childrenKeys.length > 0 ? 'pointer' : 'default' }}
      >
        {nodeName}
        {childrenKeys.length > 0 && (
          <span style={{ fontSize: '0.7em', color: 'var(--text-secondary)' }}>
            {expanded ? '▼' : '▶'}
          </span>
        )}
      </div>
      
      {expanded && childrenKeys.length > 0 && (
        <div className="children-container">
          {childrenKeys.map(childKey => (
            <TreeViewer 
              key={childKey} 
              nodeName={childKey} 
              childrenObj={childrenObj[childKey]} 
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function Home() {
  const [inputText, setInputText] = useState("A->B\nA->C\nB->D\nC->E\nE->F\nX->Y\nY->Z\nZ->X");
  const [loading, setLoading] = useState(false);
  const [responseData, setResponseData] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [apiOnline, setApiOnline] = useState(null);
  const [processingTime, setProcessingTime] = useState(0);

  useEffect(() => {
    fetch("/bfhl")
      .then(res => res.ok ? setApiOnline(true) : setApiOnline(false))
      .catch(() => setApiOnline(false));
  }, []);

  const showToast = (message, type = "error") => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const loadSampleJSON = () => {
    setInputText('[\n  "A->B", "A->C", "B->D", "C->E", "E->F",\n  "X->Y", "Y->Z", "Z->X",\n  "P->Q", "Q->R",\n  "G->H", "G->H", "G->I",\n  "hello", "1->2", "A->"\n]');
  };

  const loadSampleText = () => {
    setInputText("A->B\nA->C\nB->D\nC->E\nE->F\nX->Y\nY->Z\nZ->X\nP->Q\nQ->R\nG->H\nG->H\nG->I\nhello\n1->2\nA->");
  };

  const copyOut = () => {
    if(!responseData) return;
    navigator.clipboard.writeText(JSON.stringify(responseData, null, 2));
    showToast("Output copied to clipboard!", "success");
  };

  const handleSubmit = async () => {
    setLoading(true);
    setResponseData(null);
    
    let parsedData = [];
    const txt = inputText.trim();
    
    try {
      if (txt.startsWith("[") || txt.startsWith("{")) {
        let temp = JSON.parse(txt);
        if(temp.data) parsedData = temp.data;
        else if (Array.isArray(temp)) parsedData = temp;
        else throw new Error("Could not find array");
      } else {
        parsedData = txt.split("\n").map(l => l.trim()).filter(l => l.length > 0);
      }
    } catch (e) {
      showToast("Invalid Input: Please enter simple lines or a valid JSON array.");
      setLoading(false);
      return;
    }

    try {
      const t0 = performance.now();
      const response = await fetch("/bfhl", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: parsedData })
      });
      
      const data = await response.json();
      const t1 = performance.now();
      setProcessingTime(Math.round(t1 - t0));
      
      if (!response.ok) {
        throw new Error(data.message || `API Error: ${response.status}`);
      }
      
      setResponseData(data);
      showToast("Successfully processed nodes!", "success");
    } catch (err) {
      showToast(err.message || "Server Error: Could not reach the API.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <header className="header animate-fade-in">
        <div className="api-status">
          <span className={`status-dot ${apiOnline === true ? 'online' : apiOnline === false ? 'offline' : ''}`}></span>
          {apiOnline === true ? 'API Online' : apiOnline === false ? 'API Offline' : 'Checking API...'}
        </div>
        <h1>Node Hierarchy Processor</h1>
        <p>Bajaj Finserv Health Ltd - SRM Full Stack Challenge</p>
      </header>

      <main>
        <section className="input-section glass-panel animate-fade-in">
          <div className="input-controls">
            <p style={{ color: 'var(--text-secondary)' }}>
              Enter inputs line-by-line OR as a JSON array:
            </p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="helper-btn" onClick={loadSampleText}>Load List Example</button>
              <button className="helper-btn" onClick={loadSampleJSON}>Load JSON Example</button>
            </div>
          </div>
          
          <textarea 
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={loading}
            placeholder="A->B&#10;B->C&#10;..."
          />
          
          <button 
            className="submit-btn" 
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? <div style={{display:'flex', gap:'10px', alignItems:'center'}}><div className="loader" /> Processing...</div> : "Process Nodes"}
          </button>
        </section>

        {responseData && (
          <section className="response-section glass-panel animate-fade-in">
            <div className="resp-header">
              <div style={{display: 'flex', alignItems: 'center', gap: '15px'}}>
                <h2>Process Results</h2>
                {processingTime > 0 && (
                  <span className="perf-badge">Processed in {processingTime}ms</span>
                )}
              </div>
              <button className="copy-btn" onClick={copyOut}>
                📋 Copy Output
              </button>
            </div>
            
            {responseData.summary && (
              <div className="summary-grid">
                <div className="glass-panel summary-card">
                  <h3>Total Trees</h3>
                  <div className="value">{responseData.summary.total_trees}</div>
                </div>
                <div className="glass-panel summary-card">
                  <h3>Total Cycles</h3>
                  <div className="value">{responseData.summary.total_cycles}</div>
                </div>
                <div className="glass-panel summary-card highlight">
                  <h3>Largest Tree Root</h3>
                  <div className="value">{responseData.summary.largest_tree_root || "None"}</div>
                </div>
              </div>
            )}
            
            {(responseData.invalid_entries?.length > 0 || responseData.duplicate_edges?.length > 0) && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginBottom: '20px' }}>
                {responseData.invalid_entries?.length > 0 && (
                  <div>
                    <h3 style={{ fontSize: '1rem', marginBottom: '10px', color: 'var(--text-secondary)' }}>Invalid Entries</h3>
                    <div className="tags-container">
                      {responseData.invalid_entries.map((entry, idx) => (
                        <span key={idx} className="tag">{entry}</span>
                      ))}
                    </div>
                  </div>
                )}
                
                {responseData.duplicate_edges?.length > 0 && (
                  <div>
                    <h3 style={{ fontSize: '1rem', marginBottom: '10px', color: 'var(--text-secondary)' }}>Duplicate Edges</h3>
                    <div className="tags-container">
                      {responseData.duplicate_edges.map((entry, idx) => (
                        <span key={idx} className="tag warning">{entry}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <h3 style={{ fontSize: '1.4rem', marginTop: '10px' }}>Hierarchies</h3>
            <div className="trees-container">
              {responseData.hierarchies?.map((hierarchy, index) => (
                <div key={index} className={`glass-panel ${hierarchy.has_cycle ? 'cycle-card' : 'root-card'}`}>
                  {hierarchy.has_cycle ? (
                    <div>
                      <h4 style={{ color: 'var(--error-color)', marginBottom: '10px' }}>
                        Cyclic Group
                      </h4>
                      <div className="node-label" style={{ borderColor: 'var(--error-color)' }}>
                        Root (Lexicographically Smallest)
                      </div>
                      <div className="cycle-path">
                        {hierarchy.cycle_path ? hierarchy.cycle_path.join(" → ") : "Unknown Path"}
                      </div>
                    </div>
                  ) : (
                    <div>
                      <h4 style={{ color: 'var(--accent-color)', marginBottom: '15px', display:'flex', justifyContent:'space-between' }}>
                        Valid Tree Structure
                      </h4>
                      <div style={{marginLeft: '-20px'}}>
                        <TreeViewer 
                          isRoot={true}
                          nodeName={hierarchy.root} 
                          childrenObj={hierarchy.tree[hierarchy.root]} 
                        />
                      </div>
                    </div>
                  )}
                  
                  <div className="meta-info">
                    {hierarchy.depth !== undefined && (
                      <span>Depth: <span className="meta-badge">{hierarchy.depth}</span></span>
                    )}
                    {hierarchy.has_cycle && (
                      <span style={{ color: 'var(--error-color)' }}>Cycle Detected</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
            
            <div className="user-info">
              <div className="user-info-item">
                <span className="user-info-label">User ID</span>
                <span className="user-info-value">{responseData.user_id}</span>
              </div>
              <div className="user-info-item">
                <span className="user-info-label">Email</span>
                <span className="user-info-value">{responseData.email_id}</span>
              </div>
              <div className="user-info-item">
                <span className="user-info-label">College Roll Number</span>
                <span className="user-info-value">{responseData.college_roll_number}</span>
              </div>
            </div>

          </section>
        )}
      </main>

      <div className="toast-container">
        {toasts.map(toast => (
          <div key={toast.id} className={`toast ${toast.type}`}>
            {toast.type === 'error' ? '⚠️' : '✅'} {toast.message}
          </div>
        ))}
      </div>
    </div>
  );
}
