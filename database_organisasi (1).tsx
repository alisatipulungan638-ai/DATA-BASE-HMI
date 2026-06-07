// ... existing code ...
import React, { useState, useEffect } from 'react';
import { 
  Moon, Sun, UserPlus, Users, Phone, 
  MapPin, Briefcase, Trash2, Save, Database, Building, Calendar, Flag, Award, GraduationCap, BookOpen, Pencil, X, Printer, User, Upload, Sparkles, Loader2, Copy, Check
} from 'lucide-react';

export default function App() {
  // State untuk tema (Dark/Light Mode)
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [printMember, setPrintMember] = useState(null); // State untuk preview cetak ID Card

  // State untuk Integrasi Gemini AI
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState("");
  const [aiMember, setAiMember] = useState(null);
  const [copied, setCopied] = useState(false);

  // State untuk form input
  const [formData, setFormData] = useState({
    nama: '',
    pekerjaan: '',
    tempatLahir: '',
    tanggalLahir: '',
    telepon: '',
    alamat: '',
    komisariatAsal: '',
    lk1: '',
    lk2: '',
    lk3: '',
    lkk: '',
    sc: '',
    upgrading: '',
    foto: '',
    nomorAnggota: '',
    gelarDepan: '',
    gelarBelakang: ''
  });

  // State untuk menyimpan data anggota (database lokal dengan dummy awal)
  const [members, setMembers] = useState([
    { 
      id: 1, 
      nama: 'Ahmad Faisal', 
      pekerjaan: 'Wiraswasta', 
      tempatLahir: 'Medan',
      tanggalLahir: '1998-08-17',
      telepon: '081234567890', 
      alamat: 'Jl. Merdeka No. 1, Jakarta',
      komisariatAsal: 'Hukum',
      lk1: '2018',
      lk2: '2019',
      lk3: '',
      lkk: '',
      sc: '2020',
      upgrading: '',
      foto: '',
      nomorAnggota: '12.02.04561',
      gelarDepan: 'H.',
      gelarBelakang: 'S.H.'
    },
    { 
      id: 2, 
      nama: 'Siti Nurhaliza', 
      pekerjaan: 'Pegawai Bank', 
      tempatLahir: 'Bandung',
      tanggalLahir: '2000-03-21',
      telepon: '089876543210', 
      alamat: 'Jl. Sudirman No. 45, Bandung',
      komisariatAsal: 'Ekonomi',
      lk1: '2019',
      lk2: '',
      lk3: '',
      lkk: '2020',
      sc: '',
      upgrading: '',
      foto: '',
      nomorAnggota: '12.02.04562',
      gelarDepan: '',
      gelarBelakang: 'S.E.'
    }
  ]);

  // Handler untuk perubahan input pada form
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Handler untuk upload foto
  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, foto: reader.result }));
      };
      reader.readAsDataURL(file); // Konversi gambar menjadi format string Base64
    }
  };

  // Handler untuk submit data baru / update data
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.nama || !formData.pekerjaan) return; 

    if (editingId) {
      // Update data yang sudah ada
      setMembers(members.map(member => 
        member.id === editingId ? { ...formData, id: editingId } : member
      ));
      setEditingId(null);
    } else {
      // Simpan data baru
      const newMember = {
        id: Date.now(),
        ...formData
      };
      setMembers([newMember, ...members]);
    }
    
    // Reset form setelah disubmit
    setFormData({
      nama: '', pekerjaan: '', tempatLahir: '', tanggalLahir: '', telepon: '', alamat: '',
      komisariatAsal: '', lk1: '', lk2: '', lk3: '', lkk: '', sc: '', upgrading: '', foto: '',
      nomorAnggota: '', gelarDepan: '', gelarBelakang: ''
    });
  };

  // Handler untuk menghapus data anggota
  const handleDelete = (id) => {
    setMembers(members.filter(member => member.id !== id));
  };

  // Handler untuk edit data anggota
  const handleEdit = (member) => {
    setEditingId(member.id);
    setFormData({
      nama: member.nama || '',
      pekerjaan: member.pekerjaan || '',
      tempatLahir: member.tempatLahir || '',
      tanggalLahir: member.tanggalLahir || '',
      telepon: member.telepon || '',
      alamat: member.alamat || '',
      komisariatAsal: member.komisariatAsal || '',
      lk1: member.lk1 || '',
      lk2: member.lk2 || '',
      lk3: member.lk3 || '',
      lkk: member.lkk || '',
      sc: member.sc || '',
      upgrading: member.upgrading || '',
      foto: member.foto || '',
      nomorAnggota: member.nomorAnggota || '',
      gelarDepan: member.gelarDepan || '',
      gelarBelakang: member.gelarBelakang || ''
    });
  };

  // Handler untuk membatalkan edit
  const cancelEdit = () => {
    setEditingId(null);
    setFormData({
      nama: '', pekerjaan: '', tempatLahir: '', tanggalLahir: '', telepon: '', alamat: '',
      komisariatAsal: '', lk1: '', lk2: '', lk3: '', lkk: '', sc: '', upgrading: '', foto: '',
      nomorAnggota: '', gelarDepan: '', gelarBelakang: ''
    });
  };

  // Handler Integrasi Gemini API
  const generateAIProfile = async (member) => {
    setAiMember(member);
    setAiModalOpen(true);
    setAiLoading(true);
    setAiResult("");
    setCopied(false);

    const apiKey = ""; // API Key disediakan oleh runtime environment
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;
    
    const namaLengkapKader = `${member.gelarDepan ? member.gelarDepan + ' ' : ''}${member.nama}${member.gelarBelakang ? ', ' + member.gelarBelakang : ''}`;
    const promptText = `
      Anda adalah asisten AI ahli keorganisasian untuk Himpunan Mahasiswa Islam (HMI).
      Buatkan profil naratif singkat dan rekomendasi pengembangan organisasi untuk kader berikut:
      
      Nama Lengkap: ${namaLengkapKader}
      Nomor Anggota (NPA): ${member.nomorAnggota || 'Belum memiliki NPA'}
      Pekerjaan: ${member.pekerjaan}
      Komisariat Asal: ${member.komisariatAsal || 'Belum diketahui'}
      Riwayat Perkaderan Formal: LK I (${member.lk1 || '-'}), LK II (${member.lk2 || '-'}), LK III (${member.lk3 || '-'})
      Riwayat Perkaderan Non-Formal: LKK (${member.lkk || '-'}), SC (${member.sc || '-'}), Up-Grading (${member.upgrading || '-'})
      
      Tuliskan dalam 2 bagian:
      1. Profil Naratif: Deskripsikan sosok kader ini secara profesional dan memotivasi berdasarkan pekerjaannya, gelar akademis, dan tingkat perkaderannya.
      2. Rekomendasi: Berikan saran konkret langkah apa yang harus diambil selanjutnya oleh kader ini di HMI (misalnya: saran mengambil SC jika baru LK II, atau fokus pengabdian jika sudah LK III).
      
      Gunakan bahasa Indonesia yang profesional, bersemangat, khas aktivis HMI (Yakin Usaha Sampai). Hindari penggunaan markdown berlebihan, gunakan teks biasa dengan jeda paragraf yang jelas.
    `;

    const payload = {
      contents: [{ parts: [{ text: promptText }] }]
    };

    const maxRetries = 5;
    const delays = [1000, 2000, 4000, 8000, 16000];

    for (let i = 0; i < maxRetries; i++) {
      try {
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        
        const data = await response.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        
        if (text) {
          setAiResult(text);
          break; // Sukses, keluar dari loop
        } else {
          throw new Error("Invalid format dari API");
        }
      } catch (err) {
        if (i === maxRetries - 1) {
          setAiResult("Maaf, gagal menghubungi AI setelah beberapa percobaan. Silakan coba lagi nanti.");
          console.error(err);
        } else {
          await new Promise(resolve => setTimeout(resolve, delays[i]));
        }
      }
    }
    setAiLoading(false);
  };

  const copyToClipboard = () => {
    try {
      document.execCommand('copy'); // Fallback untuk iFrame
      navigator.clipboard.writeText(aiResult).catch(() => {
        const textArea = document.createElement("textarea");
        textArea.value = aiResult;
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      });
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Gagal menyalin", err);
    }
  };

  return (
    <div className={isDarkMode ? "dark" : ""}>
      <div className="min-h-screen font-sans transition-colors duration-300 bg-emerald-50 dark:bg-black text-slate-800 dark:text-emerald-50 pb-12">
        
        {/* Navbar */}
        <nav className="sticky top-0 z-50 backdrop-blur-md bg-white/80 dark:bg-zinc-950/80 border-b border-emerald-200 dark:border-emerald-900/50 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-600 rounded-lg text-white shadow-lg shadow-emerald-500/30">
                  <Database size={24} />
                </div>
                <h1 className="text-xl font-bold text-emerald-800 dark:text-emerald-400 tracking-wide flex items-center gap-2">
                  <span className="hidden sm:inline">HMI | Himpunan Mahasiswa Islam</span>
                  <span className="sm:hidden">HMI</span>
                  <span className="text-sm font-normal text-slate-500 dark:text-emerald-200/50">- Padang Lawas</span>
                </h1>
              </div>
              <button
                onClick={() => setIsDarkMode(!isDarkMode)}
                className="p-2 rounded-full bg-emerald-100 dark:bg-zinc-900 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-200 dark:hover:bg-zinc-800 transition-colors"
                title={isDarkMode ? "Beralih ke Light Mode" : "Beralih ke Dark Mode"}
              >
                {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
              </button>
            </div>
          </div>
        </nav>

        {/* Main Content Layout */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Kiri: Form Input Data */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white dark:bg-zinc-900/50 rounded-2xl shadow-xl dark:shadow-emerald-900/10 border border-emerald-100 dark:border-emerald-800/30 overflow-hidden backdrop-blur-sm relative transition-all">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 to-green-600"></div>

                <div className="p-6">
                  <div className="flex items-center justify-between mb-6 border-b border-emerald-100 dark:border-zinc-800 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-emerald-100 dark:bg-emerald-900/40 rounded-lg text-emerald-600 dark:text-emerald-400">
                        {editingId ? <Pencil size={20} /> : <UserPlus size={20} />}
                      </div>
                      <h2 className="text-lg font-semibold text-emerald-950 dark:text-emerald-300">
                        {editingId ? "Edit Data Anggota" : "Input Data Diri"}
                      </h2>
                    </div>
                    {editingId && (
                      <button onClick={cancelEdit} className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors">
                        <X size={18} />
                      </button>
                    )}
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-4">
                    
                    {/* Area Upload Foto */}
                    <div className="flex flex-col items-center justify-center mb-6 pt-2">
                      <div className="w-28 h-36 bg-slate-50 dark:bg-zinc-950 border-2 border-dashed border-emerald-200 dark:border-emerald-800/50 rounded-xl flex items-center justify-center overflow-hidden mb-2 relative group transition-all hover:border-emerald-500 dark:hover:border-emerald-400 shadow-sm">
                        {formData.foto ? (
                          <img src={formData.foto} alt="Preview Foto" className="w-full h-full object-cover" />
                        ) : (
                          <div className="flex flex-col items-center text-emerald-600/50 dark:text-emerald-400/50 p-2 text-center">
                            <Upload size={24} className="mb-2" />
                            <span className="text-[10px] uppercase font-bold tracking-wider">Pas Foto</span>
                          </div>
                        )}
                        <label className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity backdrop-blur-sm">
                          <Upload size={20} className="text-white mb-1" />
                          <span className="text-white text-xs font-medium text-center px-2">Pilih Foto</span>
                          <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
                        </label>
                      </div>
                      {formData.foto && (
                        <button type="button" onClick={() => setFormData(prev => ({...prev, foto: ''}))} className="text-xs text-red-500 hover:text-red-600 font-medium transition-colors">Hapus Foto</button>
                      )}
                    </div>

                    {/* Input Nama Lengkap dengan Gelar Depan & Gelar Belakang */}
                    <div className="grid grid-cols-12 gap-2">
                      <div className="col-span-3">
                        <label className="block text-xs font-medium text-slate-600 dark:text-emerald-100/70 mb-1">Gelar Depan</label>
                        <input 
                          type="text" name="gelarDepan" value={formData.gelarDepan} onChange={handleInputChange}
                          className="w-full px-2 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 text-slate-800 dark:text-emerald-50 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all text-center text-sm"
                          placeholder="Dr./H."
                        />
                      </div>
                      <div className="col-span-6">
                        <label className="block text-xs font-medium text-slate-600 dark:text-emerald-100/70 mb-1">Nama Lengkap *</label>
                        <input 
                          type="text" required name="nama" value={formData.nama} onChange={handleInputChange}
                          className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 text-slate-800 dark:text-emerald-50 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all text-sm"
                          placeholder="Jhon Doe"
                        />
                      </div>
                      <div className="col-span-3">
                        <label className="block text-xs font-medium text-slate-600 dark:text-emerald-100/70 mb-1">Gelar Belak.</label>
                        <input 
                          type="text" name="gelarBelakang" value={formData.gelarBelakang} onChange={handleInputChange}
                          className="w-full px-2 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 text-slate-800 dark:text-emerald-50 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all text-center text-sm"
                          placeholder="S.H."
                        />
                      </div>
                    </div>

                    {/* Input Pekerjaan dan Nomor Anggota (NPA) */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-600 dark:text-emerald-100/70 mb-1">Pekerjaan *</label>
                        <input 
                          type="text" required name="pekerjaan" value={formData.pekerjaan} onChange={handleInputChange}
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 text-slate-800 dark:text-emerald-50 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                          placeholder="Contoh: Wiraswasta"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-600 dark:text-emerald-100/70 mb-1">Nomor Anggota (NPA)</label>
                        <input 
                          type="text" name="nomorAnggota" value={formData.nomorAnggota} onChange={handleInputChange}
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 text-slate-800 dark:text-emerald-50 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                          placeholder="12.02.xxxxx"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-600 dark:text-emerald-100/70 mb-1">Tempat Lahir</label>
                        <input 
                          type="text" name="tempatLahir" value={formData.tempatLahir} onChange={handleInputChange}
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 text-slate-800 dark:text-emerald-50 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-600 dark:text-emerald-100/70 mb-1">Tanggal Lahir</label>
                        <input 
                          type="date" name="tanggalLahir" value={formData.tanggalLahir} onChange={handleInputChange}
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 text-slate-800 dark:text-emerald-50 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-600 dark:text-emerald-100/70 mb-1">Komisariat Asal</label>
                      <input 
                        type="text" name="komisariatAsal" value={formData.komisariatAsal} onChange={handleInputChange}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 text-slate-800 dark:text-emerald-50 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                      />
                    </div>

                    {/* Jenjang Perkaderan Formal */}
                    <div className="pt-2">
                      <label className="block text-sm font-bold text-slate-700 dark:text-emerald-300 mb-2 border-b border-slate-200 dark:border-zinc-800 pb-1">Perkaderan Formal (Tahun)</label>
                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className="block text-[10px] text-slate-500 dark:text-slate-400 mb-1 uppercase text-center">LK I</label>
                          <input type="number" name="lk1" value={formData.lk1} onChange={handleInputChange} placeholder="Tahun" className="w-full px-2 py-2 rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 text-sm text-center focus:ring-2 focus:ring-emerald-500 outline-none"/>
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-500 dark:text-slate-400 mb-1 uppercase text-center">LK II</label>
                          <input type="number" name="lk2" value={formData.lk2} onChange={handleInputChange} placeholder="Tahun" className="w-full px-2 py-2 rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 text-sm text-center focus:ring-2 focus:ring-emerald-500 outline-none"/>
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-500 dark:text-slate-400 mb-1 uppercase text-center">LK III</label>
                          <input type="number" name="lk3" value={formData.lk3} onChange={handleInputChange} placeholder="Tahun" className="w-full px-2 py-2 rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 text-sm text-center focus:ring-2 focus:ring-emerald-500 outline-none"/>
                        </div>
                      </div>
                    </div>

                    {/* Jenjang Perkaderan Non-Formal */}
                    <div className="pt-2 mb-4">
                      <label className="block text-sm font-bold text-slate-700 dark:text-emerald-300 mb-2 border-b border-slate-200 dark:border-zinc-800 pb-1">Perkaderan Non-Formal (Tahun)</label>
                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className="block text-[10px] text-slate-500 dark:text-slate-400 mb-1 uppercase text-center">LKK</label>
                          <input type="number" name="lkk" value={formData.lkk} onChange={handleInputChange} placeholder="Tahun" className="w-full px-2 py-2 rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 text-sm text-center focus:ring-2 focus:ring-emerald-500 outline-none"/>
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-500 dark:text-slate-400 mb-1 uppercase text-center">SC</label>
                          <input type="number" name="sc" value={formData.sc} onChange={handleInputChange} placeholder="Tahun" className="w-full px-2 py-2 rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 text-sm text-center focus:ring-2 focus:ring-emerald-500 outline-none"/>
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-500 dark:text-slate-400 mb-1 uppercase text-center truncate" title="Up-Grading">Up-Grading</label>
                          <input type="number" name="upgrading" value={formData.upgrading} onChange={handleInputChange} placeholder="Tahun" className="w-full px-2 py-2 rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 text-sm text-center focus:ring-2 focus:ring-emerald-500 outline-none"/>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-600 dark:text-emerald-100/70 mb-1">No. Telepon</label>
                      <input 
                        type="tel" name="telepon" value={formData.telepon} onChange={handleInputChange}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 text-slate-800 dark:text-emerald-50 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-600 dark:text-emerald-100/70 mb-1">Alamat Lengkap</label>
                      <textarea 
                        name="alamat" value={formData.alamat} onChange={handleInputChange} rows="2"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 text-slate-800 dark:text-emerald-50 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all resize-none"
                      />
                    </div>

                    <button 
                      type="submit"
                      className="w-full mt-6 bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-black font-semibold py-3 px-4 rounded-xl shadow-lg shadow-emerald-500/30 transition-all flex items-center justify-center gap-2 active:scale-95"
                    >
                      {editingId ? <Save size={18} /> : <UserPlus size={18} />}
                      {editingId ? "Update Data" : "Simpan Data"}
                    </button>
                  </form>
                </div>
              </div>
            </div>

            {/* Kanan: Daftar Database */}
            <div className="lg:col-span-8 space-y-6">
              <div className="bg-white dark:bg-zinc-900/40 rounded-2xl shadow-sm border border-emerald-100 dark:border-emerald-800/30 overflow-hidden h-full flex flex-col">
                
                <div className="bg-slate-50 dark:bg-zinc-900/80 px-6 py-5 border-b border-emerald-100 dark:border-zinc-800 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-100 dark:bg-emerald-900/40 rounded-lg text-emerald-600 dark:text-emerald-400">
                      <Users size={20} />
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold text-emerald-950 dark:text-emerald-300">Database Anggota</h2>
                      <p className="text-sm text-slate-500 dark:text-emerald-200/50">Total: {members.length} Orang tersimpan</p>
                    </div>
                  </div>
                </div>

                <div className="p-6 flex-grow overflow-y-auto">
                  {members.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 h-full text-slate-400 dark:text-zinc-600 border-2 border-dashed border-slate-200 dark:border-zinc-800 rounded-2xl">
                      <Users size={48} className="mb-4 opacity-50" />
                      <p className="text-lg font-medium">Belum ada data anggota</p>
                      <p className="text-sm mt-1">Silakan input data diri melalui form di samping.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {members.map((member) => {
                        const combinedName = `${member.gelarDepan ? member.gelarDepan + ' ' : ''}${member.nama}${member.gelarBelakang ? ', ' + member.gelarBelakang : ''}`;
                        return (
                          <div 
                            key={member.id} 
                            className={`group bg-white dark:bg-zinc-950 border ${editingId === member.id ? 'border-emerald-500 shadow-emerald-500/20' : 'border-slate-200 dark:border-zinc-800'} rounded-2xl p-5 hover:border-emerald-400 dark:hover:border-emerald-500 transition-all hover:shadow-lg dark:hover:shadow-emerald-900/20 relative`}
                          >
                            {/* Tombol Aksi (Edit, Cetak, AI & Hapus) */}
                            <div className="absolute top-4 right-4 flex items-center gap-1 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity bg-white/80 dark:bg-zinc-950/80 backdrop-blur-sm rounded-lg p-0.5 z-10">
                              <button 
                                onClick={() => generateAIProfile(member)}
                                className="p-2 text-slate-400 dark:text-zinc-500 hover:text-amber-500 dark:hover:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/30 rounded-lg transition-colors relative"
                                title="Analisis Profil AI"
                              >
                                <Sparkles size={16} />
                              </button>
                              <button 
                                onClick={() => setPrintMember(member)}
                                className="p-2 text-slate-400 dark:text-zinc-500 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 rounded-lg transition-colors"
                                title="Cetak ID Card"
                              >
                                <Printer size={16} />
                              </button>
                              <button 
                                onClick={() => handleEdit(member)}
                                className="p-2 text-slate-400 dark:text-zinc-500 hover:text-blue-500 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/30 rounded-lg transition-colors"
                                title="Edit Data"
                              >
                                <Pencil size={16} />
                              </button>
                              <button 
                                onClick={() => handleDelete(member.id)}
                                className="p-2 text-slate-400 dark:text-zinc-500 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors"
                                title="Hapus Data"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>

                            <div className="flex items-start gap-4 mb-4">
                              {/* Render Foto Hasil Upload atau Inisial Avatar */}
                              {member.foto ? (
                                <img src={member.foto} alt={member.nama} className="w-12 h-12 rounded-full object-cover shadow-sm flex-shrink-0 border-2 border-emerald-100 dark:border-emerald-900" />
                              ) : (
                                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-400 to-green-600 flex items-center justify-center text-white font-bold text-lg shadow-sm flex-shrink-0">
                                  {member.nama ? member.nama.charAt(0).toUpperCase() : '?'}
                                </div>
                              )}
                              
                              <div className="pr-16">
                                <h3 className="font-bold text-slate-800 dark:text-emerald-50 line-clamp-1">{combinedName}</h3>
                                <div className="flex items-center gap-1.5 text-sm font-medium text-emerald-600 dark:text-emerald-400 mt-0.5">
                                  <Briefcase size={14} />
                                  <span className="line-clamp-1">{member.pekerjaan}</span>
                                </div>
                              </div>
                            </div>

                            <div className="space-y-2.5 mt-4 pt-4 border-t border-slate-100 dark:border-zinc-800/50">
                              
                              {/* Tampilan Nomor Anggota (NPA) di kartu */}
                              {member.nomorAnggota && (
                                <div className="flex items-center gap-2.5 text-sm text-slate-600 dark:text-emerald-100/60">
                                  <span className="text-[10px] font-bold px-1.5 py-0.5 bg-zinc-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 rounded">NPA</span>
                                  <span className="font-mono tracking-wider text-xs font-semibold">{member.nomorAnggota}</span>
                                </div>
                              )}

                              <div className="grid grid-cols-2 gap-2 mb-1">
                                <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-emerald-100/60">
                                  <Calendar size={13} className="text-slate-400 dark:text-zinc-500 flex-shrink-0" />
                                  <span className="truncate">{member.tempatLahir || '-'}, {member.tanggalLahir || '-'}</span>
                                </div>
                              </div>
                              
                              <div className="flex items-center gap-2.5 text-sm text-slate-600 dark:text-emerald-100/60">
                                <Flag size={15} className="text-slate-400 dark:text-zinc-500 flex-shrink-0" />
                                <span className="truncate">Komisariat: {member.komisariatAsal || '-'}</span>
                              </div>

                              {/* Render Riwayat Perkaderan yang sudah diisi */}
                              {(member.lk1 || member.lk2 || member.lk3 || member.lkk || member.sc || member.upgrading) && (
                                <div className="pt-2 border-t border-slate-50 dark:border-zinc-800/30 space-y-2">
                                  {(member.lk1 || member.lk2 || member.lk3) && (
                                    <div className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-emerald-100/60">
                                      <GraduationCap size={14} className="text-slate-400 dark:text-zinc-500 flex-shrink-0 mt-0.5" />
                                      <div className="flex flex-wrap gap-1">
                                        {member.lk1 && <span className="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 px-1.5 py-0.5 rounded">LK I: {member.lk1}</span>}
                                        {member.lk2 && <span className="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 px-1.5 py-0.5 rounded">LK II: {member.lk2}</span>}
                                        {member.lk3 && <span className="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 px-1.5 py-0.5 rounded">LK III: {member.lk3}</span>}
                                      </div>
                                    </div>
                                  )}
                                  {(member.lkk || member.sc || member.upgrading) && (
                                    <div className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-emerald-100/60">
                                      <BookOpen size={14} className="text-slate-400 dark:text-zinc-500 flex-shrink-0 mt-0.5" />
                                      <div className="flex flex-wrap gap-1">
                                        {member.lkk && <span className="bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-1.5 py-0.5 rounded">LKK: {member.lkk}</span>}
                                        {member.sc && <span className="bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-1.5 py-0.5 rounded">SC: {member.sc}</span>}
                                        {member.upgrading && <span className="bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-1.5 py-0.5 rounded">UPG: {member.upgrading}</span>}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              )}

                              <div className="pt-2 flex items-center gap-2.5 text-sm text-slate-600 dark:text-emerald-100/60">
                                <Phone size={15} className="text-slate-400 dark:text-zinc-500 flex-shrink-0" />
                                <span>{member.telepon || 'Tidak ada telepon'}</span>
                              </div>
                              <div className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-emerald-100/60">
                                <MapPin size={15} className="text-slate-400 dark:text-zinc-500 flex-shrink-0 mt-0.5" />
                                <span className="line-clamp-2">{member.alamat || 'Alamat belum diisi'}</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

              </div>
            </div>

          </div>
        </main>

        {/* Modal Preview ID Card & Print Styles */}
        {printMember && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 no-print">
            <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl overflow-hidden max-w-sm w-full animate-in fade-in zoom-in duration-200">
               
               {/* Header Modal - Tambahan Tombol Silang (Tutup) */}
               <div className="p-4 border-b border-slate-100 dark:border-zinc-800 flex justify-between items-center bg-white dark:bg-zinc-900 relative z-10">
                 <h3 className="font-bold text-lg text-slate-800 dark:text-emerald-400">Preview ID Card</h3>
                 <button 
                   onClick={() => setPrintMember(null)} 
                   className="p-2 hover:bg-red-50 dark:hover:bg-red-950/30 text-slate-400 hover:text-red-500 transition-colors rounded-full"
                   title="Tutup Preview"
                 >
                    <X size={20} />
                 </button>
               </div>
               
               <div className="p-8 flex justify-center bg-slate-100 dark:bg-zinc-950">
                  {/* ID CARD RENDER (Area yang akan dicetak) */}
                  <div id="printable-id-card" className="w-[240px] h-[360px] bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden relative flex flex-col flex-shrink-0">
                     {/* Header ID Card */}
                     <div className="bg-gradient-to-b from-emerald-600 to-green-700 text-white p-3 text-center pb-8 rounded-b-[40%] relative z-10 shadow-md">
                        <h4 className="font-black text-lg tracking-wider mb-0.5 shadow-sm">H M I</h4>
                        <p className="text-[9px] font-medium leading-tight opacity-90 uppercase">Himpunan Mahasiswa Islam<br/>Cabang Padang Lawas</p>
                     </div>
                     
                     {/* Konten ID Card */}
                     <div className="flex-grow flex flex-col items-center px-4 relative -mt-6 z-20">
                        {/* Foto Placeholder atau Hasil Upload */}
                        <div className="w-20 h-24 bg-slate-100 border-2 border-white shadow-md flex items-center justify-center text-slate-400 mb-3 text-xs text-center rounded-md overflow-hidden bg-cover bg-center">
                           {printMember.foto ? (
                             <img src={printMember.foto} alt="Foto Profil" className="w-full h-full object-cover" />
                           ) : (
                             <User size={32} className="opacity-50 mb-1" />
                           )}
                        </div>
                        
                        <h2 className="font-bold text-slate-800 text-center leading-tight mb-1 uppercase text-[11px] px-1 line-clamp-2">
                          {`${printMember.gelarDepan ? printMember.gelarDepan + ' ' : ''}${printMember.nama}${printMember.gelarBelakang ? ', ' + printMember.gelarBelakang : ''}`}
                        </h2>
                        <div className="bg-emerald-100 text-emerald-800 text-[9px] font-bold px-3 py-0.5 rounded-full mb-3 uppercase">
                          {printMember.komisariatAsal || 'Kader HMI'}
                        </div>
                        
                        <div className="w-full mt-auto mb-2 space-y-1.5 text-[9px] text-slate-600">
                           <div className="flex flex-col border-b border-slate-100 pb-1">
                             <span className="text-[8px] text-slate-400 uppercase tracking-wide">NPA (Nomor Pokok Anggota)</span> 
                             <span className="font-bold text-slate-800 font-mono tracking-widest text-xs">
                               {printMember.nomorAnggota || printMember.id.toString().slice(-6)}
                             </span>
                           </div>
                           <div className="flex flex-col">
                             <span className="text-[8px] text-slate-400 uppercase tracking-wide">Tempat, Tgl Lahir</span> 
                             <span className="font-medium text-slate-800 truncate">{printMember.tempatLahir || '-'}, {printMember.tanggalLahir || '-'}</span>
                           </div>
                        </div>
                     </div>
                     
                     {/* Footer ID Card */}
                     <div className="bg-emerald-600 h-3 w-full mt-auto relative z-10"></div>
                     <div className="bg-black h-1.5 w-full mt-auto relative z-10"></div>
                  </div>
               </div>

               {/* Footer Modal */}
               <div className="p-4 border-t border-slate-100 dark:border-zinc-800 flex justify-end gap-3 bg-white dark:bg-zinc-900 relative z-10">
                 <button 
                   onClick={() => setPrintMember(null)} 
                   className="px-4 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-lg text-sm font-medium transition-colors border border-transparent"
                 >
                    Tutup
                 </button>
                 <button 
                   onClick={() => window.print()} 
                   className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium flex items-center gap-2 transition-colors shadow-lg shadow-emerald-500/20"
                 >
                    <Printer size={16} /> Cetak Kartu
                 </button>
               </div>
            </div>
          </div>
        )}

        {/* Modal AI Profil Generator */}
        {aiModalOpen && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 no-print">
            <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl overflow-hidden max-w-lg w-full flex flex-col max-h-[80vh] animate-in fade-in zoom-in duration-200 border border-amber-200 dark:border-amber-900/50">
               
               <div className="p-4 border-b border-slate-100 dark:border-zinc-800 flex justify-between items-center bg-gradient-to-r from-amber-50 to-orange-50 dark:from-zinc-900 dark:to-zinc-900 relative z-10">
                 <div className="flex items-center gap-2">
                   <div className="p-1.5 bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 rounded-md">
                     <Sparkles size={18} />
                   </div>
                   <h3 className="font-bold text-lg text-slate-800 dark:text-amber-400">Analisis AI ✨</h3>
                 </div>
                 <button 
                   onClick={() => setAiModalOpen(false)} 
                   className="p-2 hover:bg-red-50 dark:hover:bg-red-950/30 text-slate-400 hover:text-red-500 transition-colors rounded-full"
                 >
                    <X size={20} />
                 </button>
               </div>
               
               <div className="p-6 flex-grow overflow-y-auto bg-white dark:bg-zinc-950">
                  {aiLoading ? (
                    <div className="flex flex-col items-center justify-center py-12 text-amber-600 dark:text-amber-500 space-y-4">
                      <Loader2 size={40} className="animate-spin" />
                      <p className="text-sm font-medium animate-pulse text-slate-600 dark:text-slate-400">Menganalisis riwayat perkaderan {aiMember?.nama}...</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                        {aiResult}
                      </div>
                    </div>
                  )}
               </div>

               <div className="p-4 border-t border-slate-100 dark:border-zinc-800 flex justify-between items-center bg-white dark:bg-zinc-900">
                 <button 
                   onClick={() => setAiModalOpen(false)} 
                   className="px-4 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-lg text-sm font-medium transition-colors"
                 >
                    Tutup
                 </button>
                 {!aiLoading && aiResult && (
                   <button 
                     onClick={copyToClipboard}
                     className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-sm font-medium flex items-center gap-2 transition-colors shadow-lg shadow-amber-500/20"
                   >
                      {copied ? <Check size={16} /> : <Copy size={16} />}
                      {copied ? "Tersalin!" : "Salin Teks"}
                   </button>
                 )}
               </div>
            </div>
          </div>
        )}

        {/* Global Styles untuk keperluan Print out */}
        <style>{`
          @media print {
            body * {
              visibility: hidden;
            }
            #printable-id-card, #printable-id-card * {
              visibility: visible;
            }
            #printable-id-card {
              position: absolute;
              left: 50%;
              top: 50%;
              transform: translate(-50%, -50%) scale(1.3);
              box-shadow: none !important;
              border: 1px solid #e2e8f0 !important;
              print-color-adjust: exact;
              -webkit-print-color-adjust: exact;
            }
            .no-print {
              display: none !important;
            }
          }
        `}</style>
      </div>
    </div>
  );
}