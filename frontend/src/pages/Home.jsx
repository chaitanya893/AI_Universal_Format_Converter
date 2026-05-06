import React, { useState } from 'react';
import ConversionTool from '../components/ConversionTool';
import MultiFileConverter from '../components/MultiFileConverter';
import ParameterConverter from '../components/ParameterConverter';
import { useAuth } from '../context/AuthContext';
import { 
  User, ArrowRight, Zap, History, Shield, 
  Info, FileText, ImageIcon, Settings2, Sparkles 
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Home() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('pdf');
  const [showConverter, setShowConverter] = useState(false);

  // Tools configuration
  const pdfTools = [
    { title: "PDF to Word", endpoint: "pdf-to-word", accept: ".pdf", description: "Convert PDF documents to editable Word files with high accuracy.", type: "standard" },
    { title: "Word to PDF", endpoint: "word-to-pdf", accept: ".docx,.doc", description: "Perfectly render your Word documents into professional PDFs.", type: "standard" },
    { title: "PDF Merge", endpoint: "pdf-merge", accept: ".pdf", description: "Combine multiple PDF files into one single document seamlessly.", type: "multi" },
    { title: "PDF Split", endpoint: "pdf-split", accept: ".pdf", description: "Extract specific page ranges from your PDF files instantly.", type: "split" },
    { title: "PDF to Image", endpoint: "pdf-to-images", accept: ".pdf", description: "Turn PDF pages into high-quality PNG images (ZIP archive).", type: "standard" },
  ];

  const imageTools = [
    { title: "PNG to JPEG", endpoint: "png-to-jpeg", accept: ".png", description: "Convert transparent PNGs to standard JPEG format quickly.", type: "standard" },
    { title: "Image Resize", endpoint: "image-resize", accept: "image/*", description: "Change image dimensions while maintaining quality.", type: "resize" },
    { title: "Image Compress", endpoint: "image-compress", accept: "image/*", description: "Reduce file size with professional-grade compression.", type: "compress" },
    { title: "JPEG to PNG", endpoint: "jpeg-to-png", accept: ".jpg,.jpeg", description: "Transform JPEG images to PNG with optional transparency.", type: "standard" },
  ];

  const renderTool = (tool, keyVal) => {
    if (tool.type === 'multi') {
      return <MultiFileConverter key={keyVal} {...tool} />;
    }
    if (['split', 'resize', 'compress'].includes(tool.type)) {
      return <ParameterConverter key={keyVal} {...tool} />;
    }
    return <ConversionTool key={keyVal} {...tool} />;
  };

  if (user || showConverter) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-black mb-4 tracking-tight text-white">
            Advanced <span className="text-gradient">Conversion Suite</span>
          </h1>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            {user ? `Welcome back, ${user.name}! Your workspace is ready.` : "Guest Mode: Fast, secure, and private conversion."}
          </p>
          
          <div className="flex justify-center mt-8 gap-4">
            <button 
              onClick={() => setActiveTab('pdf')}
              className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all duration-300
                ${activeTab === 'pdf' ? 'bg-violet-600 text-white shadow-lg shadow-violet-900/40' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}
            >
              <FileText size={20} /> PDF Tools
            </button>
            <button 
              onClick={() => setActiveTab('image')}
              className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all duration-300
                ${activeTab === 'image' ? 'bg-violet-600 text-white shadow-lg shadow-violet-900/30' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}
            >
              <ImageIcon size={20} /> Image Tools
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {(activeTab === 'pdf' ? pdfTools : imageTools).map((tool) => renderTool(tool, tool.endpoint))}
        </div>

        {!user && (
          <div className="mt-16 text-center">
            <button 
              onClick={() => setShowConverter(false)} 
              className="text-gray-500 hover:text-white transition-colors flex items-center gap-2 mx-auto"
            >
              Back to mode selection
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col items-center w-full">
      <div className="text-center mb-24 animate-in fade-in slide-in-from-top-4 duration-1000 flex flex-col items-center w-full">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-sm font-bold mb-8">
          <Sparkles size={16} /> Now with 10+ New Tools
        </div>
        <h1 className="text-8xl font-black mb-6 tracking-tighter leading-tight text-white drop-shadow-2xl">
          Convert with <span className="text-gradient">Precision.</span>
        </h1>
        <div className="relative inline-block mt-4 mb-8">
          <p className="text-3xl font-bold tracking-tight text-white/90 animate-pulse transition-all duration-1000 select-none">
            Precision. <span className="text-violet-400">Redefined.</span> ✨
          </p>
          <div className="absolute -inset-2 bg-gradient-to-r from-violet-600/20 to-indigo-600/20 rounded-full blur-xl animate-pulse"></div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-5xl">
        {/* Guest Mode Card */}
        <div className="glass p-10 rounded-[2.5rem] glass-hover group">
          <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-8 transition-transform group-hover:scale-110 rotate-3 group-hover:rotate-0">
            <Zap size={32} className="text-violet-400" />
          </div>
          <h3 className="text-3xl font-bold mb-4 text-white">Quick Guest</h3>
          <p className="text-gray-400 mb-8 leading-relaxed">Instant conversions with no account. Files are private and deleted after 24 hours.</p>
          
          <ul className="space-y-4 mb-10 text-sm text-gray-400">
            <li className="flex items-center gap-3"><Shield size={16} className="text-violet-500" /> No registration required</li>
            <li className="flex items-center gap-3"><Shield size={16} className="text-violet-500" /> Full conversion speed</li>
            <li className="flex items-center gap-3"><Info size={16} className="text-violet-500" /> Files expire in 24h</li>
          </ul>

          <button 
            className="w-full py-4 rounded-2xl bg-white/5 hover:bg-white/10 text-white font-bold transition-all duration-300 border border-white/10 flex items-center justify-center gap-2"
            onClick={() => setShowConverter(true)}
          >
            Continue as Guest <ArrowRight size={20} />
          </button>
        </div>

        {/* Login Card */}
        <div className="glass p-10 rounded-[2.5rem] glass-hover group border-violet-500/30">
          <div className="w-16 h-16 rounded-2xl bg-violet-600 flex items-center justify-center mb-8 transition-transform group-hover:scale-110 -rotate-3 group-hover:rotate-0 shadow-xl shadow-violet-900/40">
            <User size={32} className="text-white" />
          </div>
          <h3 className="text-3xl font-bold mb-4 text-white">Member Access</h3>
          <p className="text-gray-400 mb-8 leading-relaxed">Unlock advanced features, batch processing, and permanent history tracking.</p>
          
          <ul className="space-y-4 mb-10 text-sm text-gray-400">
            <li className="flex items-center gap-3"><History size={16} className="text-indigo-500" /> Lifetime conversion history</li>
            <li className="flex items-center gap-3"><Settings2 size={16} className="text-indigo-500" /> Advanced parameter control</li>
            <li className="flex items-center gap-3"><Sparkles size={16} className="text-indigo-500" /> Full Batch Processing</li>
          </ul>

          <Link 
            to="/login" 
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold transition-all duration-300 shadow-xl shadow-violet-900/30 flex items-center justify-center gap-2"
          >
            Log In / Register <ArrowRight size={20} />
          </Link>
        </div>
      </div>

      <div className="mt-32 grid grid-cols-1 md:grid-cols-3 gap-12 text-center opacity-60 max-w-5xl">
        <div className="flex flex-col items-center">
          <div className="font-black text-white text-xl mb-2">100% Secure</div>
          <p className="text-sm">End-to-end encryption for every file.</p>
        </div>
        <div className="flex flex-col items-center">
          <div className="font-black text-white text-xl mb-2">Lightning Fast</div>
          <p className="text-sm">Server-side processing powered by AI.</p>
        </div>
        <div className="flex flex-col items-center">
          <div className="font-black text-white text-xl mb-2">High Fidelity</div>
          <p className="text-sm">Lossless conversion and layout preservation.</p>
        </div>
      </div>
    </div>
  );
}
