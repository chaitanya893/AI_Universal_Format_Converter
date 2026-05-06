import React, { useState } from 'react';
import axios from 'axios';
import { 
  Upload, FileDown, Loader2, CheckCircle2, 
  AlertCircle, Download, Settings2, Sliders 
} from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function ParameterConverter({ title, endpoint, accept, description, type }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [downloadData, setDownloadData] = useState(null);
  const [status, setStatus] = useState('idle');
  
  // Dynamic parameters
  const [pageRange, setPageRange] = useState('1');
  const [width, setWidth] = useState(1920);
  const [height, setHeight] = useState(1080);
  const [quality, setQuality] = useState(80);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setDownloadData(null);
    setStatus('idle');
  };

  const handleConvert = async () => {
    if (!file) {
      toast.error("Please select a file first 📄");
      return;
    }
    
    if (type === 'split' && (!pageRange || pageRange.trim() === "")) {
      toast.error("Please enter a valid page range (e.g., 1-3) 🔢");
      return;
    }

    setLoading(true);
    setStatus('loading');
    setDownloadData(null);

    const formData = new FormData();
    formData.append('file', file);
    
    if (type === 'split') formData.append('page_range', pageRange);
    if (type === 'resize') {
      formData.append('width', width);
      formData.append('height', height);
    }
    if (type === 'compress') formData.append('quality', quality);

    const token = localStorage.getItem('token');
    const headers = { 'Content-Type': 'multipart/form-data' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    try {
      const res = await axios.post(`http://localhost:8000/convert/${endpoint}`, formData, { headers });
      
      if (res.data && res.data.status === "success") {
        setDownloadData({
           fileId: res.data.data.file_id,
           filename: res.data.data.filename
        });
        setStatus('success');
        toast.success("Process Complete!");
      }
    } catch (error) {
      setStatus('error');
      toast.error(error.response?.data?.detail || "Something went wrong ❌");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!downloadData) return;
    try {
      const res = await axios.get(`http://localhost:8000/convert/download/${downloadData.fileId}`, {
         responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', downloadData.filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success("Download started! ✅");
    } catch (error) {
      toast.error("Download failed ❌");
    }
  };

  return (
    <div className="glass glass-hover p-8 rounded-[2.5rem] flex flex-col h-full border-indigo-500/20 transition-all duration-300">
      <div className="flex items-center gap-4 mb-6">
        <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-400 ring-1 ring-indigo-500/20">
          <Settings2 size={24} />
        </div>
        <h3 className="text-xl font-bold text-white tracking-tight">{title}</h3>
      </div>
      
      <p className="text-sm text-gray-400 mb-8 flex-grow leading-relaxed">{description}</p>

      {/* Parameter Controls */}
      <div className="mb-8 space-y-5 p-6 rounded-[1.5rem] bg-white/5 border border-white/5 shadow-inner">
        <div className="flex items-center gap-2 mb-2 text-indigo-400 text-xs font-black uppercase tracking-widest">
          <Sliders size={14} /> Custom Options
        </div>
        
        {type === 'split' && (
          <div className="space-y-2">
            <label className="text-[11px] text-gray-400 font-bold uppercase tracking-tight">Page Range (e.g. 1, 3-5)</label>
            <input 
              type="text" 
              value={pageRange} 
              onChange={(e) => setPageRange(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm text-white focus:border-indigo-500/50 outline-none transition-all"
            />
          </div>
        )}

        {type === 'resize' && (
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[11px] text-gray-400 font-bold uppercase tracking-tight">Width (px)</label>
              <input 
                type="number" 
                value={width} 
                onChange={(e) => setWidth(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm text-white outline-none focus:border-indigo-500/50"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[11px] text-gray-400 font-bold uppercase tracking-tight">Height (px)</label>
              <input 
                type="number" 
                value={height} 
                onChange={(e) => setHeight(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-sm text-white outline-none focus:border-indigo-500/50"
              />
            </div>
          </div>
        )}

        {type === 'compress' && (
          <div className="space-y-3">
            <div className="flex justify-between">
              <label className="text-[11px] text-gray-400 font-bold uppercase tracking-tight">Quality: {quality}%</label>
            </div>
            <input 
              type="range" 
              min="1" max="100" 
              value={quality} 
              onChange={(e) => setQuality(e.target.value)}
              className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
          </div>
        )}
      </div>

      <div 
        className={`relative group cursor-pointer mb-6 border-2 border-dashed rounded-[2rem] transition-all duration-500 p-8 text-center
          ${file ? 'border-indigo-500/50 bg-indigo-500/10 shadow-lg shadow-indigo-900/10' : 'border-white/10 hover:border-indigo-500/30 bg-white/5 hover:bg-white/10'}`}
        onClick={() => !loading && document.getElementById(`paramfile-${endpoint}`).click()}
      >
        <input 
          id={`paramfile-${endpoint}`}
          type="file" 
          accept={accept} 
          className="hidden" 
          onChange={handleFileChange}
          disabled={loading}
        />
        
        <div className="flex flex-col items-center">
          <Upload className={`mb-2 ${file ? 'text-indigo-400' : 'text-gray-400'}`} size={32} />
          <span className={`text-sm font-bold ${file ? 'text-indigo-300' : 'text-gray-400'}`}>
            {file ? file.name : "Select File"}
          </span>
        </div>
      </div>
      
      {!downloadData ? (
        <button 
          className="w-full py-3 px-4 rounded-xl font-bold transition-all duration-300 flex items-center justify-center gap-2
            bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white
            disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={!file || loading}
          onClick={handleConvert}
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin" size={20} />
              <span>Processing...</span>
            </>
          ) : (
            <>
              <FileDown size={20} />
              <span>Apply & Convert</span>
            </>
          )}
        </button>
      ) : (
        <button 
          className="w-full py-3 px-4 rounded-xl font-bold flex items-center justify-center gap-2
            bg-emerald-600 hover:bg-emerald-500 text-white transition-colors duration-300"
          onClick={handleDownload}
        >
          <Download size={20} />
          <span>Download result ✅</span>
        </button>
      )}
    </div>
  );
}
