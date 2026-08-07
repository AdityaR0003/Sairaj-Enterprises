import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import { getCatalogues, addCatalogue, updateCatalogue, deleteCatalogue, getBrands } from '../services/api';

function CatalogueModal({ item, brands, onClose, onSave }) {
  const [title, setTitle] = useState(item ? item.title : '');
  const [brandName, setBrandName] = useState(item ? item.brand_name : '');
  const [fileUrl, setFileUrl] = useState(item ? item.file_url : '');
  const [fileName, setFileName] = useState(item ? item.file_name : '');
  const [loading, setLoading] = useState(false);
  const [readingFile, setReadingFile] = useState(false);

  const handlePdfUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      toast.error('Please select a valid PDF file');
      return;
    }

    setFileName(file.name);
    setReadingFile(true);
    const reader = new FileReader();
    reader.onload = (evt) => {
      setFileUrl(evt.target.result);
      setReadingFile(false);
      toast.success(`Loaded PDF: ${file.name}`);
    };
    reader.onerror = () => {
      setReadingFile(false);
      toast.error('Failed to read PDF file from PC');
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fileUrl) {
      toast.error('Please select a PDF file from your PC');
      return;
    }
    setLoading(true);
    try {
      const payload = { title, brand_name: brandName, file_url: fileUrl, file_name: fileName };
      if (item) {
        await updateCatalogue(item.id, payload);
        toast.success('Catalogue updated successfully!');
      } else {
        await addCatalogue(payload);
        toast.success('Catalogue uploaded successfully!');
      }
      onSave();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save catalogue');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <motion.div 
        className="glass-card-premium" 
        initial={{ scale:0.88, opacity:0 }} 
        animate={{ scale:1, opacity:1 }} 
        exit={{ scale:0.88, opacity:0 }}
        onClick={e => e.stopPropagation()} 
        style={{ width:'100%', maxWidth:'500px', padding:'28px' }}
      >
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'20px' }}>
          <h2 style={{ fontFamily:'Playfair Display, serif', fontSize:'20px', margin:0 }}>
            {item ? 'Edit PDF Catalogue' : 'Add PDF Catalogue'}
          </h2>
          <button onClick={onClose} style={{ background:'none', border:'none', color:'var(--text-muted)', cursor:'pointer', fontSize:'22px' }}>✕</button>
        </div>

        <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
          <div>
            <label style={{ display:'block', fontSize:'12px', color:'var(--text-muted)', marginBottom:'6px' }}>Catalogue Title *</label>
            <input 
              value={title} 
              onChange={e => setTitle(e.target.value)} 
              className="input-field" 
              required 
            />
          </div>

          <div>
            <label style={{ display:'block', fontSize:'12px', color:'var(--text-muted)', marginBottom:'6px' }}>Brand Name *</label>
            <select 
              value={brandName} 
              onChange={e => setBrandName(e.target.value)} 
              className="input-field" 
              required
            >
              <option value="">Select Brand</option>
              {brands.map(b => (
                <option key={b.id || b.name} value={b.name}>{b.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display:'block', fontSize:'12px', color:'var(--text-muted)', marginBottom:'6px' }}>PDF File (From Desktop / PC) *</label>
            <div style={{ display:'flex', alignItems:'center', gap:'12px', flexWrap:'wrap' }}>
              <label 
                htmlFor="pdf-file-input" 
                className="btn-outline" 
                style={{ cursor:'pointer', display:'inline-flex', alignItems:'center', gap:'8px', padding:'10px 16px', borderRadius:'10px', fontSize:'13px' }}
              >
                📄 Choose PDF File from PC
              </label>
              <input 
                id="pdf-file-input" 
                type="file" 
                accept="application/pdf" 
                onChange={handlePdfUpload} 
                style={{ display:'none' }} 
              />
              {fileName && (
                <span style={{ fontSize:'12px', color:'var(--gold)', fontWeight:600 }}>
                  ✓ {fileName}
                </span>
              )}
            </div>
          </div>

          <div style={{ display:'flex', gap:'10px', marginTop:'16px' }}>
            <button type="button" onClick={onClose} className="btn-outline" style={{ flex:1 }}>Cancel</button>
            <button type="submit" className="btn-primary" style={{ flex:1 }} disabled={loading || readingFile}>
              {readingFile ? 'Reading PDF...' : loading ? 'Uploading...' : item ? 'Update Catalogue' : 'Upload Catalogue'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

function PdfViewerModal({ catalogue, onClose }) {
  const [blobUrl, setBlobUrl] = useState(null);

  useEffect(() => {
    if (!catalogue?.file_url) return;
    if (catalogue.file_url.startsWith('data:')) {
      try {
        const arr = catalogue.file_url.split(',');
        const mime = arr[0].match(/:(.*?);/)?.[1] || 'application/pdf';
        const bstr = atob(arr[1]);
        let n = bstr.length;
        const u8arr = new Uint8Array(n);
        while (n--) {
          u8arr[n] = bstr.charCodeAt(n);
        }
        const blob = new Blob([u8arr], { type: mime });
        const url = URL.createObjectURL(blob);
        setBlobUrl(url);
        return () => URL.revokeObjectURL(url);
      } catch (err) {
        console.error('Blob error:', err);
        setBlobUrl(catalogue.file_url);
      }
    } else {
      setBlobUrl(catalogue.file_url);
    }
  }, [catalogue]);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <motion.div 
        className="glass-card-premium" 
        initial={{ scale:0.9, opacity:0 }} 
        animate={{ scale:1, opacity:1 }} 
        exit={{ scale:0.9, opacity:0 }}
        onClick={e => e.stopPropagation()} 
        style={{ width:'95%', maxWidth:'1050px', height:'90vh', padding:'24px', display:'flex', flexDirection:'column' }}
      >
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'16px', flexWrap:'wrap', gap:'10px' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'12px' }}>
            <span style={{ fontSize:'24px' }}>📄</span>
            <div>
              <h3 style={{ margin:0, fontSize:'20px', fontWeight:800, color:'var(--text)' }}>{catalogue.title}</h3>
              <span style={{ fontSize:'12px', color:'var(--gold)', fontWeight:700 }}>Brand: {catalogue.brand_name}</span>
            </div>
          </div>
          <div style={{ display:'flex', gap:'12px', alignItems:'center' }}>
            <a 
              href={blobUrl || catalogue.file_url} 
              download={catalogue.file_name || `${catalogue.brand_name}_Catalogue.pdf`} 
              className="btn-gold"
              style={{ padding:'8px 18px', fontSize:'13px', textDecoration:'none', display:'inline-flex', alignItems:'center', gap:'6px' }}
            >
              📥 Download PDF
            </a>
            <button onClick={onClose} className="btn-outline" style={{ padding:'8px 14px', fontSize:'16px', borderRadius:'50%' }}>✕</button>
          </div>
        </div>

        <div style={{ flex:1, width:'100%', borderRadius:'16px', overflow:'hidden', border:'1px solid var(--glass-border)', background:'#525659' }}>
          {blobUrl ? (
            <object 
              data={blobUrl} 
              type="application/pdf" 
              width="100%" 
              height="100%" 
              style={{ width:'100%', height:'100%', border:'none' }}
            >
              <iframe 
                src={blobUrl} 
                title={catalogue.title} 
                width="100%" 
                height="100%" 
                style={{ width:'100%', height:'100%', border:'none' }} 
              />
            </object>
          ) : (
            <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100%', color:'#fff' }}>
              <div className="spinner" />
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

export default function CataloguePage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [catalogues, setCatalogues] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [brandFilter, setBrandFilter] = useState('');
  const [modal, setModal] = useState(null); // null | 'add' | item
  const [viewPdf, setViewPdf] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (brandFilter) params.brand = brandFilter;

      const [cRes, bRes] = await Promise.all([getCatalogues(params), getBrands()]);
      setCatalogues(cRes.data.data || []);
      setBrands(bRes.data.data || []);
    } catch {
      toast.error('Failed to load catalogues');
    } finally {
      setLoading(false);
    }
  }, [search, brandFilter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete catalogue "${title}"?`)) return;
    try {
      await deleteCatalogue(id);
      toast.success('Catalogue deleted successfully');
      fetchData();
    } catch {
      toast.error('Failed to delete catalogue');
    }
  };

  return (
    <div>
      {/* Header */}
      <motion.div initial={{ opacity:0, y:-20 }} animate={{ opacity:1, y:0 }} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'28px', flexWrap:'wrap', gap:'16px' }}>
        <div>
          <h1 style={{ fontFamily:'Playfair Display, serif', fontSize:'28px', fontWeight:800 }}>
            <span className="gradient-text">Brand Catalogues</span> 📚
          </h1>
          <p style={{ color:'var(--text-muted)', fontSize:'14px', marginTop:'4px' }}>
            View and download official brand product PDF catalogues
          </p>
        </div>

        {isAdmin && (
          <button onClick={() => setModal('add')} className="btn-gold" style={{ fontSize:'14px' }}>
            ＋ Add PDF Catalogue
          </button>
        )}
      </motion.div>

      {/* Filters */}
      <div className="glass-card-premium" style={{ padding:'14px 16px', marginBottom:'24px', display:'flex', gap:'12px', flexWrap:'wrap', alignItems:'center' }}>
        <input 
          className="input-field" 
          placeholder="🔍 Search catalogue..." 
          value={search} 
          onChange={e => setSearch(e.target.value)} 
          style={{ maxWidth:'240px' }} 
        />
        <select 
          className="input-field" 
          value={brandFilter} 
          onChange={e => setBrandFilter(e.target.value)} 
          style={{ maxWidth:'180px' }}
        >
          <option value="">All Brands</option>
          {brands.map(b => (
            <option key={b.id || b.name} value={b.name}>{b.name}</option>
          ))}
        </select>
        <button 
          className="btn-outline" 
          onClick={() => { setSearch(''); setBrandFilter(''); }} 
          style={{ padding:'10px 14px', fontSize:'12px' }}
        >
          Clear
        </button>
      </div>

      {/* Catalogue Cards */}
      {loading ? (
        <div style={{ display:'flex', justifyContent:'center', padding:'60px' }}><div className="spinner" /></div>
      ) : catalogues.length === 0 ? (
        <div className="glass-card" style={{ textAlign:'center', padding:'60px', color:'var(--text-muted)' }}>
          <p style={{ fontSize:'48px' }}>📄</p>
          <p style={{ marginTop:'12px', fontSize:'15px' }}>No brand catalogues found</p>
          {isAdmin && <p style={{ fontSize:'12px' }}>Click "+ Add PDF Catalogue" above to upload your first catalogue.</p>}
        </div>
      ) : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(280px, 1fr))', gap:'20px' }}>
          {catalogues.map((item, idx) => (
            <motion.div 
              key={item.id} 
              className="glass-card-premium" 
              initial={{ opacity:0, scale:0.9 }} 
              animate={{ opacity:1, scale:1 }}
              transition={{ delay: idx * 0.04 }}
              style={{ padding:'20px', display:'flex', flexDirection:'column', justifyContent:'space-between', borderTop:'3px solid var(--accent)' }}
            >
              <div>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'12px' }}>
                  <span style={{ background:'rgba(212,168,83,0.15)', color:'var(--gold)', padding:'4px 10px', borderRadius:'8px', fontSize:'12px', fontWeight:700 }}>
                    {item.brand_name}
                  </span>
                  <span style={{ background:'rgba(239, 68, 68, 0.15)', color:'var(--danger)', padding:'4px 8px', borderRadius:'6px', fontSize:'11px', fontWeight:700 }}>
                    PDF
                  </span>
                </div>

                <h3 style={{ fontSize:'16px', fontWeight:700, margin:'0 0 8px 0', lineHeight:1.3 }}>
                  {item.title}
                </h3>
                <p style={{ fontSize:'11px', color:'var(--text-muted)', margin:'0 0 16px 0' }}>
                  Added: {new Date(item.created_at).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}
                </p>
              </div>

              <div style={{ display:'flex', flexDirection:'column', gap:'8px', paddingTop:'14px', borderTop:'1px solid var(--glass-border)' }}>
                <div style={{ display:'flex', gap:'8px' }}>
                  <button 
                    onClick={() => setViewPdf(item)} 
                    className="btn-primary" 
                    style={{ flex:1, padding:'8px', fontSize:'12px' }}
                  >
                    👁️ View PDF
                  </button>
                  <a 
                    href={item.file_url} 
                    download={item.file_name || `${item.brand_name}_Catalogue.pdf`} 
                    className="btn-outline" 
                    style={{ padding:'8px 12px', fontSize:'12px', textDecoration:'none', display:'inline-flex', alignItems:'center', justifyContent:'center' }}
                  >
                    📥
                  </a>
                </div>

                {isAdmin && (
                  <div style={{ display:'flex', gap:'6px', marginTop:'4px' }}>
                    <button 
                      onClick={() => setModal(item)} 
                      className="btn-outline" 
                      style={{ flex:1, padding:'6px', fontSize:'11px' }}
                    >
                      ✏️ Edit
                    </button>
                    <button 
                      onClick={() => handleDelete(item.id, item.title)} 
                      className="btn-danger" 
                      style={{ padding:'6px 12px', fontSize:'11px' }}
                    >
                      🗑️
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Modals */}
      <AnimatePresence>
        {modal && (
          <CatalogueModal 
            item={modal === 'add' ? null : modal} 
            brands={brands} 
            onClose={() => setModal(null)} 
            onSave={() => { setModal(null); fetchData(); }} 
          />
        )}
        {viewPdf && (
          <PdfViewerModal 
            catalogue={viewPdf} 
            onClose={() => setViewPdf(null)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}
