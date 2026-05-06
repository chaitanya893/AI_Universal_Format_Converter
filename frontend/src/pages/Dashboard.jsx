import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Download, Calendar, FileText, 
  LayoutDashboard, Clock 
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:8000/history/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setHistory(res.data);
    } catch (error) {
      toast.error("Failed to load history");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (fileId, originalName) => {
    try {
      const res = await axios.get(`http://localhost:8000/convert/download/${fileId}`, {
        responseType: 'blob'
      });
      
      const contentDisposition = res.headers['content-disposition'];
      let filename = originalName || 'converted_file';
      if (contentDisposition) {
        const match = contentDisposition.match(/filename="?([^"]+)"?/);
        if (match) filename = match[1];
      }

      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success("Download started ✅");
    } catch (error) {
      toast.error("Download failed ❌");
    }
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const day = String(d.getDate()).padStart(2, '0');
    const month = months[d.getMonth()];
    const year = d.getFullYear();
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${day}-${month}-${year} ${hours}:${minutes}`;
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-black text-white mb-2 tracking-tight">Conversion History</h1>
          <p className="text-gray-400">Manage and download your recent professional files.</p>
        </div>
        
        <div className="glass px-6 py-3 rounded-2xl flex items-center gap-3 border-white/5 shadow-xl">
          <Clock size={20} className="text-violet-400" />
          <span className="text-sm font-bold text-white">Total Sessions: {history.length}</span>
        </div>
      </div>

      <div className="glass rounded-[2.5rem] overflow-hidden border-white/5 shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 border-b border-white/5">
                <th className="px-8 py-6 text-xs font-black uppercase tracking-widest text-violet-400">File Name</th>
                <th className="px-8 py-6 text-xs font-black uppercase tracking-widest text-violet-400">Service</th>
                <th className="px-8 py-6 text-xs font-black uppercase tracking-widest text-violet-400">Date & Time</th>
                <th className="px-8 py-6 text-xs font-black uppercase tracking-widest text-violet-400 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan="4" className="px-8 py-24 text-center text-gray-400 italic">Authenticating and loading history...</td>
                </tr>
              ) : history.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-8 py-24 text-center">
                    <div className="flex flex-col items-center gap-6">
                      <div className="p-6 rounded-3xl bg-white/5 text-gray-500">
                        <FileText size={48} />
                      </div>
                      <p className="text-gray-400 font-medium">Your historical workspace is empty.</p>
                      <Link to="/" className="px-8 py-3 rounded-xl bg-violet-600 text-white font-bold hover:bg-violet-500 transition-all shadow-lg shadow-violet-900/40">
                        Start First Conversion
                      </Link>
                    </div>
                  </td>
                </tr>
              ) : (
                history.map((item) => (
                  <tr key={item.id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="p-2.5 rounded-xl bg-white/5 text-gray-400 group-hover:text-violet-400 transition-colors">
                          <FileText size={20} />
                        </div>
                        <span className="text-gray-100 font-medium truncate max-w-sm">{item.original_filename}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className="px-3.5 py-1.5 rounded-full bg-violet-500/10 text-violet-400 border border-violet-500/20 text-[10px] font-black uppercase tracking-wider">
                        {item.conversion_type.replace(/-/g, ' ')}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      <span className="text-gray-400 text-sm font-medium">
                        {formatDate(item.created_at)}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <button
                        onClick={() => handleDownload(item.file_id, item.original_filename)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-bold transition-all duration-300 shadow-lg shadow-violet-900/30"
                      >
                        <Download size={18} /> Download
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
