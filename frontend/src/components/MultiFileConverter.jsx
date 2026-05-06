import React, { useState } from 'react';
import axios from 'axios';
import { 
  Upload, FileDown, Loader2, CheckCircle2, 
  AlertCircle, Download, FileText, X, Plus
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';

export default function MultiFileConverter({ title, endpoint, accept, description }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [downloadData, setDownloadData] = useState(null);
  const [status, setStatus] = useState('idle');
  const { user } = useAuth();

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    if (selectedFiles.length > 0) {
      setFiles(prev => [...prev, ...selectedFiles]);
      setDownloadData(null);
      setStatus('idle');
    }
  };

  const removeFile = (index) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleConvert = async () => {
    if (files.length < 2) {
      toast.error("Please select at least 2 PDF files to merge 📄📄");
      return;
    }
    setLoading(true);
    setStatus('loading');
    setDownloadData(null);

    const formData = new FormData();
    files.forEach(file => formData.append('files', file));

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
        toast.success("Merge Complete!");
      }
    } catch (error) {
      setStatus('error');
      toast.error(error.response?.data?.detail || "Merge failed ❌");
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
    <div className="glass glass-hover p-8 rounded-[2.5rem] flex flex-col h-full border-blue-500/20 transition-all duration-300">
      <div className="flex items-center gap-4 mb-6">
        <div className="p-3 rounded-2xl bg-blue-500/10 text-blue-400 ring-1 ring-blue-500/20">
          <FileText size={24} />
        </div>
        <h3 className="text-xl font-bold text-white tracking-tight">{title}</h3>
      </div>
      
      <p className="text-sm text-gray-400 mb-8 flex-grow leading-relaxed">{description}</p>

      {status === 'success' && (
        <div className="mb-6 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-3 text-emerald-200 text-sm animate-in fade-in zoom-in duration-300">
          <CheckCircle2 size={18} className="text-emerald-400" />
          <span>Merged File Ready ✅</span>
        </div>
      )}

      <div className="space-y-3 mb-6 max-h-40 overflow-y-auto pr-2 custom-scrollbar">
        {files.map((f, i) => (
          <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 text-xs text-gray-300 group/item hover:bg-white/10 transition-colors">
            <span className="truncate max-w-[180px]">{f.name}</span>
            <button onClick={() => removeFile(i)} className="text-gray-400 hover:text-red-500 p-1 transition-colors">
              <X size={16} />
            </button>
          </div>
        ))}
      </div>

      <div 
        className={`relative group cursor-pointer mb-6 border-2 border-dashed rounded-[2rem] transition-all duration-500 p-8 text-center
          ${files.length > 0 ? 'border-blue-500/50 bg-blue-500/10 shadow-lg shadow-blue-900/10' : 'border-white/10 hover:border-blue-500/30 bg-white/5 hover:bg-white/10'}`}
        onClick={() => !loading && document.getElementById(`multifile-${endpoint}`).click()}
      >
        <input 
          id={`multifile-${endpoint}`}
          type="file" 
          multiple
          accept={accept} 
          className="hidden" 
          onChange={handleFileChange}
          disabled={loading}
        />
        
        <div className="flex flex-col items-center">
          <Plus className="mb-2 text-blue-500 dark:text-blue-400" size={24} />
          <span className="text-sm font-bold text-blue-600 dark:text-blue-300">
            {files.length > 0 ? "Add more files" : "Select PDF files"}
          </span>
        </div>
      </div>
      
      {!downloadData ? (
        <button 
          className="w-full py-3 px-4 rounded-xl font-bold transition-all duration-300 flex items-center justify-center gap-2
            bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white
            disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-900/20"
          disabled={files.length < 2 || loading}
          onClick={handleConvert}
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin" size={20} />
              <span>Merging...</span>
            </>
          ) : (
            <>
              <Plus size={20} />
              <span>Merge PDFs</span>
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
          <span>Download Result</span>
        </button>
      )}
    </div>
  );
}
