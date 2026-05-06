import React, { useState } from 'react';
import axios from 'axios';
import { 
  Upload, FileDown, Loader2, CheckCircle2, 
  AlertCircle, Download, FileJson, FileText, 
  Image as ImageIcon, FileCode
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';

export default function ConversionTool({ title, endpoint, accept, description }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [downloadData, setDownloadData] = useState(null);
  const [status, setStatus] = useState('idle'); // idle, loading, success, error
  const { user } = useAuth();

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setDownloadData(null);
      setStatus('idle');
    }
  };

  const handleConvert = async () => {
    if (!file) {
      toast.error("Please select a file first 📄");
      return;
    }
    setLoading(true);
    setStatus('loading');
    setDownloadData(null);

    const formData = new FormData();
    formData.append('file', file);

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
        toast.success("Conversion Complete!");
      }
    } catch (error) {
      setStatus('error');
      const msg = error.response?.data?.detail || "Something went wrong ❌";
      toast.error(msg);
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
    <div className="glass glass-hover p-8 rounded-[2.5rem] flex flex-col h-full transition-all duration-300">
      <div className="flex items-center gap-4 mb-6">
        <div className="p-3 rounded-2xl bg-violet-600/10 text-violet-400 ring-1 ring-violet-500/20">
          {title.includes('PDF') ? <FileText size={24} /> : <ImageIcon size={24} />}
        </div>
        <h3 className="text-xl font-bold text-white tracking-tight">{title}</h3>
      </div>
      
      <p className="text-sm text-gray-400 mb-8 flex-grow leading-relaxed">{description}</p>

      {status === 'error' && (
        <div className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center gap-3 text-red-200 text-sm animate-in fade-in zoom-in duration-300">
          <AlertCircle size={18} className="text-red-400" />
          <span>Something went wrong ❌</span>
        </div>
      )}

      {status === 'success' && (
        <div className="mb-6 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-3 text-emerald-200 text-sm animate-in fade-in zoom-in duration-300">
          <CheckCircle2 size={18} className="text-emerald-400" />
          <span>File Ready ✅</span>
        </div>
      )}

      <div 
        className={`relative group cursor-pointer mb-6 border-2 border-dashed rounded-[2rem] transition-all duration-500 p-10 text-center
          ${file ? 'border-violet-500/50 bg-violet-500/10' : 'border-white/5 hover:border-violet-500/30 bg-white/5 hover:bg-white/10'}`}
        onClick={() => !loading && document.getElementById(`file-${endpoint}`).click()}
      >
        <input 
          id={`file-${endpoint}`}
          type="file" 
          accept={accept} 
          className="hidden" 
          onChange={handleFileChange}
          disabled={loading}
        />
        
        <div className="flex flex-col items-center">
          <Upload 
            className={`mb-2 transition-transform group-hover:-translate-y-1 ${file ? 'text-violet-400' : 'text-gray-400'}`} 
            size={32} 
          />
          <span className={`text-sm font-medium ${file ? 'text-violet-300' : 'text-gray-400'}`}>
            {file ? file.name : `Choose ${accept}`}
          </span>
          <span className="text-xs text-gray-500 mt-1">Maximum 50MB</span>
        </div>
      </div>
      
      {!downloadData ? (
        <button 
          className="w-full py-3 px-4 rounded-xl font-bold transition-all duration-300 flex items-center justify-center gap-2
            bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white
            disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-violet-900/20"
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
              <span>Convert Now</span>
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
          <span>Download result</span>
        </button>
      )}
    </div>
  );
}
