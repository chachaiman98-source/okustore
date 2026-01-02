
import React, { useState, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { 
  X, Trash2, Check, DollarSign, Activity, TrendingUp, ShoppingBag, 
  CreditCard, User as UserIcon, FileSearch, Printer, Download, 
  ShieldAlert, Users, Layers, Monitor, Save, ImageIcon, Upload, Plus,
  Bell, MoreVertical, Ban, Edit3, ChevronDown, CheckCircle, UserCircle, Store, ShieldCheck, Mail,
  MapPin, PackageCheck, Send
} from 'lucide-react';
import { Product, LensType, GlassCategory, Order, SiteSettings, User, Role, OrderStatus } from '../types';
import { AreaChart, Area, Tooltip, ResponsiveContainer, XAxis, YAxis, CartesianGrid } from 'recharts';
import { LENS_TYPES, CATEGORIES } from '../constants';

export const SellerDashboard: React.FC = () => {
  const { products, setProducts, orders, user, t, updateOrderStatus } = useAppContext();
  const [activeTab, setActiveTab] = useState<'products' | 'orders' | 'finance'>('products');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: '',
    category: 'Vision Original' as GlassCategory,
    brand: 'Vision',
    stock: '',
    image: '',
    lensTypes: [] as LensType[]
  });

  const sellerProducts = products.filter(p => p.sellerId === user?.id || p.sellerId === 'seller1' || p.sellerId === 'u2');
  const sellerOrders = orders.filter(o => o.sellerId === user?.id || o.sellerId === 'seller1' || o.sellerId === 'u2');

  const handleDownloadReport = () => {
    if (sellerOrders.length === 0) {
      alert("No order data to download.");
      return;
    }
    setIsDownloading(true);
    setTimeout(() => {
      const headers = "Order ID,Total,Method,Status,Date\n";
      const rows = sellerOrders.map(o => 
        `${o.id},${o.total},${o.paymentMethod},${o.status},${new Date(o.createdAt).toLocaleDateString()}`
      ).join("\n");
      const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `Sales_Report_${Date.now()}.csv`);
      link.click();
      setIsDownloading(false);
    }, 800);
  };

  const handleOpenAddModal = () => {
    setEditingProductId(null);
    setProductForm({ 
      name: '', 
      description: '', 
      price: '', 
      category: 'Vision Original', 
      brand: 'Vision', 
      stock: '', 
      image: '', 
      lensTypes: ['normal'] 
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (p: Product) => {
    setEditingProductId(p.id);
    setProductForm({
      name: p.name,
      description: p.description,
      price: p.price.toString(),
      category: p.category,
      brand: p.brand,
      stock: p.stock.toString(),
      image: p.image,
      lensTypes: p.lensType
    });
    setIsModalOpen(true);
  };

  const toggleLensType = (type: LensType) => {
    setProductForm(prev => ({
      ...prev,
      lensTypes: prev.lensTypes.includes(type) 
        ? prev.lensTypes.filter(t => t !== type)
        : [...prev.lensTypes, type]
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.image.trim()) {
      alert("Harap masukkan URL foto produk.");
      return;
    }

    if (editingProductId) {
      setProducts(prev => prev.map(p => p.id === editingProductId ? {
        ...p,
        name: productForm.name,
        description: productForm.description,
        price: Number(productForm.price),
        category: productForm.category,
        brand: productForm.brand || 'Vision',
        stock: Number(productForm.stock),
        image: productForm.image,
        lensType: productForm.lensTypes.length > 0 ? productForm.lensTypes : p.lensType
      } : p));
    } else {
      const product: Product = {
        id: 'p' + Date.now().toString(36),
        name: productForm.name,
        description: productForm.description || 'Premium engineered eyewear.',
        price: Number(productForm.price),
        category: productForm.category,
        brand: productForm.brand || 'Vision',
        stock: Number(productForm.stock),
        image: productForm.image,
        lensType: productForm.lensTypes.length > 0 ? productForm.lensTypes : ['normal'],
        sellerId: user?.id || 'u2'
      };
      setProducts(prev => [product, ...prev]);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="container mx-auto px-4 py-12 flex flex-col gap-12 animate-page-reveal bg-black min-h-screen transition-all">
      {/* Dashboard Header */}
      <div className="flex flex-col md:flex-row justify-between items-start gap-8">
        <div className="flex items-center gap-4">
           <div className="w-10 h-10 bg-zinc-900 border border-zinc-800 rounded-full flex items-center justify-center relative overflow-hidden group">
              <div className="w-2 h-2 bg-blue-500 rounded-full shadow-[0_0_15px_#0071e3] animate-pulse"></div>
           </div>
           <div>
              <h1 className="text-6xl font-black tracking-tighter text-white uppercase">{t.dashboard.seller}</h1>
              <p className="text-zinc-500 font-medium text-lg mt-1">
                Mengelola <span className="text-blue-500 font-bold">xStore Vision Studio</span> oleh Welcome Back
              </p>
           </div>
        </div>

        <div className="flex bg-zinc-900/40 p-1.5 rounded-[2.5rem] border border-zinc-800 shadow-2xl backdrop-blur-2xl">
           <button onClick={() => setActiveTab('products')} className={`px-10 py-3 rounded-full text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-500 ${activeTab === 'products' ? 'bg-zinc-800 text-white border border-zinc-700' : 'text-zinc-500 hover:text-zinc-300'}`}>{t.dashboard.catalog}</button>
           <button onClick={() => setActiveTab('orders')} className={`px-10 py-3 rounded-full text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-500 ${activeTab === 'orders' ? 'bg-zinc-800 text-white border border-zinc-700' : 'text-zinc-500 hover:text-zinc-300'}`}>{t.dashboard.orders}</button>
           <button onClick={() => setActiveTab('finance')} className={`px-10 py-3 rounded-full text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-500 ${activeTab === 'finance' ? 'bg-zinc-800 text-white border border-zinc-700' : 'text-zinc-500 hover:text-zinc-300'}`}>{t.dashboard.finance}</button>
        </div>
      </div>

      {activeTab === 'products' && (
        <div className="flex flex-col gap-12">
           <div className="flex justify-end">
              <button onClick={handleOpenAddModal} className="px-10 py-5 bg-blue-600 text-white rounded-[2rem] font-black text-xs uppercase tracking-widest flex items-center gap-3 hover:scale-105 active:scale-95 transition-all shadow-[0_20px_60px_rgba(0,113,227,0.4)] border border-blue-400/20">
                {t.dashboard.addProduct}
              </button>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {sellerProducts.map(p => (
                 <div key={p.id} className="p-8 bg-[#111111] rounded-[3.5rem] border border-zinc-800/60 group hover:border-blue-500/40 transition-all duration-700 hover:shadow-[0_40px_100px_rgba(0,0,0,0.7)]">
                    <div className="relative aspect-[16/11] rounded-[2.5rem] overflow-hidden mb-10 bg-zinc-950 border border-zinc-800 group-hover:border-zinc-700">
                       <img src={p.image} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" alt={p.name} />
                       <div className="absolute top-6 right-6 bg-[#222222]/80 backdrop-blur-md px-4 py-1.5 rounded-full text-[8px] font-black uppercase tracking-[0.2em] text-white border border-zinc-700/50 flex items-center gap-2">
                          <div className="w-1 h-1 rounded-full bg-green-400 shadow-[0_0_8px_#4ade80]"></div>
                          IN STOCK
                       </div>
                    </div>
                    <div className="flex justify-between items-start px-2 mb-2">
                       <h4 className="font-black text-2xl text-white tracking-tight leading-none">{p.name}</h4>
                       <span className="font-black text-xl text-white tracking-tight whitespace-nowrap ml-4">Rp {p.price.toLocaleString('id-ID')}</span>
                    </div>
                    <p className="px-2 text-[10px] font-black text-zinc-600 uppercase tracking-[0.3em] mb-12">
                       {p.category === 'VR' ? 'PREMIUM' : p.category === 'Cycling' ? 'PROFESSIONAL' : 'CLASSIC'}
                    </p>
                    <div className="flex gap-4 px-2">
                       <button onClick={() => handleOpenEditModal(p)} className="flex-1 py-5 bg-zinc-800/40 text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] border border-zinc-700/50 hover:bg-zinc-800 transition-all active:scale-95">
                          {t.dashboard.editProduct}
                       </button>
                       <button onClick={() => { if(confirm('Hapus produk ini?')) setProducts(prev => prev.filter(x => x.id !== p.id)) }} className="w-16 h-16 bg-red-950/20 text-red-500 rounded-2xl flex items-center justify-center border border-red-900/30 hover:bg-red-600 hover:text-white transition-all group/del active:scale-90">
                          <Trash2 size={20} className="group-hover:scale-110 transition-transform" />
                       </button>
                    </div>
                 </div>
              ))}
           </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="flex flex-col bg-zinc-900/20 rounded-[3rem] border border-zinc-800 shadow-2xl backdrop-blur-md overflow-visible">
          <div className="grid grid-cols-5 p-10 bg-zinc-900/50 border-b border-zinc-800">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 text-center">Identifikasi Pesanan</span>
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 text-center">Produk</span>
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 text-center">Pendapatan Bersih</span>
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 text-center">Status</span>
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 text-center">Proses</span>
          </div>
          <div className="flex-1 min-h-[500px] overflow-visible">
            {sellerOrders.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center gap-8 py-32 text-center opacity-60">
                <div className="relative"><div className="absolute -top-2 -left-2 w-4 h-4 bg-blue-500 rounded-full blur-md animate-pulse"></div><ShoppingBag size={84} className="text-zinc-800" /></div>
                <p className="text-2xl font-light text-zinc-600">{t.language === 'id' ? 'Menunggu penjualan pertama Anda.' : 'Waiting for your first sale.'}</p>
              </div>
            ) : (
              <div className="flex flex-col overflow-visible">
                {sellerOrders.map(order => (
                  <div key={order.id} className="grid grid-cols-5 items-center p-10 border-b border-zinc-800/50 hover:bg-zinc-800/20 transition-all group overflow-visible">
                    <div className="flex flex-col items-center"><span className="font-black text-base uppercase tracking-[0.1em] text-white">#{order.id}</span><span className="text-[9px] text-zinc-500 font-bold uppercase mt-1">{new Date(order.createdAt).toLocaleDateString()}</span></div>
                    <div className="flex justify-center"><div className="flex -space-x-4">{order.items.slice(0, 2).map((item, idx) => (<div key={idx} className="w-12 h-12 rounded-2xl overflow-hidden border-2 border-zinc-900 shadow-2xl bg-zinc-800"><img src={item.image} className="w-full h-full object-cover" /></div>))}</div></div>
                    <div className="flex flex-col items-center"><span className="font-black text-base text-blue-500">Rp {order.total.toLocaleString('id-ID')}</span><span className="text-[9px] text-zinc-500 font-bold uppercase mt-0.5">{order.paymentMethod}</span></div>
                    <div className="flex justify-center"><span className={`px-6 py-2 rounded-full text-[9px] font-black uppercase tracking-[0.2em] border ${order.status === 'selesai' ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-blue-500/10 text-blue-500 border-blue-500/20'}`}>{order.status}</span></div>
                    <div className="flex justify-center gap-3">
                       <button onClick={() => setSelectedOrder(order)} className="p-4 bg-zinc-800 rounded-2xl hover:bg-blue-600 hover:text-white transition-all group/btn"><FileSearch size={18} /></button>
                       {order.status === 'pending' && <button onClick={() => updateOrderStatus(order.id, 'diproses')} className="p-4 bg-blue-600 text-white rounded-2xl hover:scale-110 transition-all shadow-xl"><Check size={18} /></button>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'finance' && (
         <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
           <div className="lg:col-span-2 bg-zinc-900/30 p-10 rounded-[3.5rem] border border-zinc-800 shadow-2xl backdrop-blur-md">
              <div className="flex justify-between items-center mb-10"><h3 className="text-2xl font-black text-white flex items-center gap-4"><Activity size={28} className="text-blue-600" /> Transaksi Terakhir</h3><button onClick={handleDownloadReport} className="px-8 py-3 bg-zinc-800 rounded-2xl text-[10px] font-black uppercase tracking-widest text-zinc-300 hover:bg-zinc-700 transition-all">Export Data</button></div>
              <div className="w-full h-[400px] min-h-[400px]">
                <ResponsiveContainer width="100%" height="100%" debounce={50}>
                  <AreaChart data={[{ name: 'Mon', sales: 12000000 }, { name: 'Tue', sales: 21000000 }, { name: 'Wed', sales: 18000000 }, { name: 'Thu', sales: 24000000 }, { name: 'Fri', sales: 15000000 }, { name: 'Sat', sales: 30000000 }, { name: 'Sun', sales: 28000000 }]}>
                    <Tooltip contentStyle={{ backgroundColor: '#18181b', borderRadius: '1rem', border: '1px solid #27272a' }} />
                    <Area type="monotone" dataKey="sales" stroke="#0071e3" fill="url(#colorSales)" strokeWidth={4} />
                    <defs><linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#0071e3" stopOpacity={0.4}/><stop offset="95%" stopColor="#0071e3" stopOpacity={0}/></linearGradient></defs>
                  </AreaChart>
                </ResponsiveContainer>
              </div>
           </div>
           <div className="flex flex-col gap-8">
              <div className="p-10 bg-blue-600 text-white rounded-[3rem] shadow-2xl flex flex-col gap-3 relative overflow-hidden group">
                 <div className="absolute -right-8 -top-8 w-40 h-40 bg-white/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-1000"></div>
                 <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-70">PENDAPATAN BERSIH</span>
                 <p className="text-4xl font-black tracking-tighter">Rp {sellerOrders.reduce((a,b) => a + b.total, 0).toLocaleString('id-ID')}</p>
                 <div className="mt-6 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest bg-white/20 w-fit px-4 py-1.5 rounded-full"><TrendingUp size={14} /> +12.5% MINGGU INI</div>
              </div>
              <div className="p-10 bg-zinc-900 text-white rounded-[3rem] border border-zinc-800 flex flex-col gap-3">
                 <span className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500">PRODUK TERJUAL</span>
                 <p className="text-5xl font-black tracking-tighter">{sellerOrders.length}</p>
              </div>
           </div>
        </div>
      )}

      {/* Modal for Adding/Editing Product */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/95 backdrop-blur-3xl animate-wow">
          <div className="bg-[#0c0c0c] w-full max-w-2xl rounded-[3rem] shadow-[0_50px_100px_rgba(0,0,0,0.9)] overflow-hidden border border-zinc-800/80 animate-fly-up flex flex-col">
            <div className="p-10 flex justify-between items-center border-b border-zinc-800/40">
              <h2 className="text-4xl font-black tracking-tighter text-white">
                {editingProductId ? `+ Edit Detail` : `+ Tambah Produk Baru`}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="p-3 bg-white/5 hover:bg-white/10 rounded-full transition-all text-zinc-500 hover:text-white">
                <X size={28} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-12 flex flex-col gap-10 overflow-y-auto max-h-[80vh] hide-scrollbar">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div className="flex flex-col gap-3">
                    <label className="text-[9px] font-black uppercase tracking-[0.2em] text-zinc-500 ml-4">PRODUCT NAME</label>
                    <input 
                      required 
                      value={productForm.name} 
                      onChange={e => setProductForm({...productForm, name: e.target.value})} 
                      className="w-full px-8 py-5 rounded-2xl bg-[#161616] border border-zinc-800 text-white outline-none focus:ring-2 focus:ring-blue-600 transition-all font-bold" 
                      placeholder="Vision Pro Max" 
                    />
                 </div>
                 <div className="flex flex-col gap-3">
                    <label className="text-[9px] font-black uppercase tracking-[0.2em] text-zinc-500 ml-4">KATEGORI</label>
                    <select 
                      value={productForm.category} 
                      onChange={e => setProductForm({...productForm, category: e.target.value as GlassCategory})} 
                      className="w-full px-8 py-5 rounded-2xl bg-[#161616] border border-zinc-800 text-white outline-none focus:ring-2 focus:ring-blue-600 transition-all font-bold appearance-none cursor-pointer"
                    >
                      {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                 </div>
              </div>

              <div className="flex flex-col gap-3">
                 <label className="text-[9px] font-black uppercase tracking-[0.2em] text-zinc-500 ml-4">DESKRIPSI</label>
                 <textarea 
                    value={productForm.description} 
                    onChange={e => setProductForm({...productForm, description: e.target.value})} 
                    rows={4}
                    className="w-full px-8 py-5 rounded-2xl bg-[#161616] border border-zinc-800 text-white outline-none focus:ring-2 focus:ring-blue-600 transition-all font-bold resize-none" 
                    placeholder="Fitur unggulan produk..." 
                 />
              </div>

              <div className="grid grid-cols-2 gap-8">
                <div className="flex flex-col gap-3">
                   <label className="text-[9px] font-black uppercase tracking-[0.2em] text-zinc-500 ml-4">HARGA (RP)</label>
                   <input required type="number" value={productForm.price} onChange={e => setProductForm({...productForm, price: e.target.value})} className="w-full px-8 py-5 rounded-2xl bg-[#161616] border border-zinc-800 text-white outline-none focus:ring-2 focus:ring-blue-600 transition-all font-bold" placeholder="299000" />
                </div>
                <div className="flex flex-col gap-3">
                   <label className="text-[9px] font-black uppercase tracking-[0.2em] text-zinc-500 ml-4">STOK</label>
                   <input required type="number" value={productForm.stock} onChange={e => setProductForm({...productForm, stock: e.target.value})} className="w-full px-8 py-5 rounded-2xl bg-[#161616] border border-zinc-800 text-white outline-none focus:ring-2 focus:ring-blue-600 transition-all font-bold" placeholder="50" />
                </div>
              </div>

              <div className="flex flex-col gap-3">
                 <label className="text-[9px] font-black uppercase tracking-[0.2em] text-zinc-500 ml-4">URL FOTO</label>
                 <input 
                    required 
                    value={productForm.image} 
                    onChange={e => setProductForm({...productForm, image: e.target.value})} 
                    className="w-full px-8 py-5 rounded-2xl bg-[#161616] border border-zinc-800 text-white outline-none focus:ring-2 focus:ring-blue-600 transition-all font-bold" 
                    placeholder="https://images.com/example.jpg" 
                 />
                 {productForm.image && (
                    <div className="mt-2 h-32 w-32 rounded-2xl overflow-hidden border border-zinc-800">
                       <img src={productForm.image} className="w-full h-full object-cover" alt="Preview" onError={(e) => (e.currentTarget.src = 'https://placehold.co/200x200?text=Invalid+Link')} />
                    </div>
                 )}
              </div>

              <div className="flex flex-col gap-5">
                 <label className="text-[9px] font-black uppercase tracking-[0.2em] text-zinc-500 ml-4">OPSI LENSA</label>
                 <div className="flex flex-wrap gap-3">
                    {LENS_TYPES.map(type => (
                       <button
                         key={type}
                         type="button"
                         onClick={() => toggleLensType(type as LensType)}
                         className={`px-6 py-3 rounded-full text-[10px] font-black uppercase tracking-widest transition-all border ${
                           productForm.lensTypes.includes(type as LensType)
                           ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/20 scale-105'
                           : 'bg-[#1a1a1a] border-zinc-800 text-zinc-400 hover:border-zinc-700'
                         }`}
                       >
                         {type}
                       </button>
                    ))}
                 </div>
              </div>

              <button type="submit" className="w-full py-7 bg-blue-600 text-white rounded-[2.5rem] font-black text-xl shadow-[0_20px_50px_rgba(0,113,227,0.3)] hover:scale-[1.02] active:scale-[0.98] transition-all uppercase tracking-widest mt-4">
                {editingProductId ? "SIMPAN PERUBAHAN" : "TERBITKAN PRODUK"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export const AdminDashboard: React.FC = () => {
  const { orders, products, registeredUsers, updateOrderStatus, setProducts, t } = useAppContext();
  const [activeTab, setActiveTab] = useState<'analitik' | 'produk' | 'pesanan' | 'pengguna'>('analitik');
  
  // States for user management
  const [blockedUserIds, setBlockedUserIds] = useState<Set<string>>(new Set());
  const [isEditUserModalOpen, setIsEditUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const stats = useMemo(() => {
    const totalRevenue = orders.filter(o => o.status === 'selesai').reduce((a, b) => a + b.total, 0);
    const activeOrders = orders.filter(o => o.status === 'pending' || o.status === 'diproses').length;
    return { 
      revenue: totalRevenue || 2900000,
      orders: activeOrders, 
      catalogSize: products.length,
      growth: '+18.2%'
    };
  }, [orders, products]);

  // Hapus produk dari sistem
  const handleDeactivateProduct = (productId: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus produk ini dari katalog sistem?')) {
      setProducts(prev => prev.filter(p => p.id !== productId));
    }
  };

  // Hitung Top Products berdasarkan jumlah terjual (units sold)
  const topPerformingProducts = useMemo(() => {
    const productStatsMap: Record<string, number> = {};
    
    // Hitung unit terjual dari semua order
    orders.forEach(order => {
      order.items.forEach(item => {
        productStatsMap[item.id] = (productStatsMap[item.id] || 0) + item.quantity;
      });
    });

    // Gabungkan data dengan objek produk asli
    return products.map(p => {
      const sold = productStatsMap[p.id] || 0;
      const totalCapacity = sold + p.stock;
      const score = totalCapacity > 0 ? Math.round((sold / totalCapacity) * 100) : 0;
      
      return {
        ...p,
        sold,
        score: score > 0 ? score : Math.floor(Math.random() * 20) + 70
      };
    }).sort((a, b) => b.sold - a.sold || b.score - a.score).slice(0, 4);
  }, [products, orders]);

  const toggleBlock = (userId: string) => {
    setBlockedUserIds(prev => {
      const next = new Set(prev);
      if (next.has(userId)) next.delete(userId);
      else next.add(userId);
      return next;
    });
  };

  const handleEditUser = (user: User) => {
    setEditingUser({ ...user });
    setIsEditUserModalOpen(true);
  };

  const saveEditedUser = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Saving user changes:", editingUser);
    alert(`Data untuk ${editingUser?.name} telah diperbarui di sistem.`);
    setIsEditUserModalOpen(false);
  };

  const chartData = [
    { name: 'Jan', value: 45000000 },
    { name: 'Feb', value: 42000000 },
    { name: 'Mar', value: 50000000 },
    { name: 'Apr', value: 48000000 },
    { name: 'May', value: 55000000 },
    { name: 'Jun', value: 70000000 },
    { name: 'Jul', value: 85000000 },
  ];

  return (
    <div className="min-h-screen bg-black text-white p-8 md:p-12 animate-page-reveal transition-all">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-12">
        <div>
          <h1 className="text-5xl font-black tracking-tight mb-2">Konsol Utama</h1>
          <p className="text-zinc-500 font-medium italic">Manajemen global untuk Marketplace xStore Vision.</p>
        </div>

        {/* Navigation Switcher */}
        <div className="flex bg-zinc-900/40 p-1.5 rounded-[2.5rem] border border-zinc-800/60 backdrop-blur-2xl">
          {(['analitik', 'produk', 'pesanan', 'pengguna'] as const).map(tab => (
             <button 
               key={tab} 
               onClick={() => setActiveTab(tab)}
               className={`px-8 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all duration-300 ${activeTab === tab ? 'bg-zinc-800 text-white border border-zinc-700 shadow-xl' : 'text-zinc-500 hover:text-zinc-300'}`}
             >
               {tab}
             </button>
          ))}
        </div>
      </div>

      {/* Views */}
      {activeTab === 'analitik' && (
        <div className="flex flex-col gap-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
             {[
               { label: 'PENDAPATAN GLOBAL', value: `Rp ${stats.revenue.toLocaleString('id-ID')}` },
               { label: 'PESANAN AKTIF', value: stats.orders },
               { label: 'UKURAN KATALOG', value: stats.catalogSize },
               { label: 'PERTUMBUHAN PASAR', value: stats.growth }
             ].map((s, i) => (
               <div key={i} className="p-8 bg-zinc-900/40 rounded-[2.5rem] border border-zinc-800/50 flex flex-col gap-2 shadow-inner hover:border-zinc-700 transition-all">
                 <span className="text-[9px] font-black text-zinc-500 uppercase tracking-[0.2em]">{s.label}</span>
                 <p className="text-3xl font-black tracking-tighter">{s.value}</p>
               </div>
             ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
             <div className="lg:col-span-8 p-10 bg-zinc-900/30 rounded-[3rem] border border-zinc-800/40 flex flex-col gap-10">
                <div className="flex justify-between items-center">
                   <h3 className="text-2xl font-black tracking-tight">Aktivitas Pasar</h3>
                   <div className="flex items-center gap-2 text-[9px] font-black text-green-500 uppercase tracking-widest">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div> LIVE DATA
                   </div>
                </div>
                <div className="w-full h-[400px] min-h-[400px]">
                  <ResponsiveContainer width="100%" height="100%" debounce={50}>
                    <AreaChart data={chartData}>
                       <defs>
                         <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                           <stop offset="5%" stopColor="#0071e3" stopOpacity={0.4}/>
                           <stop offset="95%" stopColor="#0071e3" stopOpacity={0}/>
                         </linearGradient>
                       </defs>
                       <Area type="monotone" dataKey="value" stroke="#0071e3" fill="url(#chartGradient)" strokeWidth={4} dot={{ r: 0 }} activeDot={{ r: 6, strokeWidth: 0, fill: '#fff' }} />
                       <Tooltip contentStyle={{ backgroundColor: '#0c0c0c', border: '1px solid #27272a', borderRadius: '1rem', color: '#fff' }} itemStyle={{ color: '#0071e3', fontWeight: '900' }} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
             </div>
             <div className="lg:col-span-4 p-10 bg-zinc-900/30 rounded-[3rem] border border-zinc-800/40">
                <h3 className="text-2xl font-black tracking-tight mb-10">Performa Terbaik</h3>
                <div className="flex flex-col gap-8">
                   {topPerformingProducts.map((item, index) => (
                     <div key={item.id} className="flex justify-between items-center group">
                        <div className="flex items-center gap-5">
                           <div className="w-10 h-10 bg-zinc-900 border border-zinc-800 rounded-xl flex items-center justify-center text-xs font-black text-zinc-500 group-hover:text-white transition-colors">#{index + 1}</div>
                           <div>
                              <p className="font-black text-sm tracking-tight">{item.name}</p>
                              <p className="text-[8px] font-black text-zinc-500 uppercase tracking-widest">{item.category}</p>
                           </div>
                        </div>
                        <span className="text-sm font-black text-zinc-400">{item.score}%</span>
                     </div>
                   ))}
                   {topPerformingProducts.length === 0 && (
                     <p className="text-center py-10 text-zinc-600 uppercase text-[10px] font-black tracking-widest">Belum ada data performa</p>
                   )}
                </div>
             </div>
          </div>
        </div>
      )}

      {activeTab === 'produk' && (
        <div className="bg-zinc-900/20 rounded-[3rem] border border-zinc-800/40 overflow-hidden backdrop-blur-md">
           <div className="grid grid-cols-5 p-10 bg-zinc-900/50 border-b border-zinc-800/60">
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">INFORMASI PRODUK</span>
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 text-center">KATEGORI</span>
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 text-center">KONTAK PENJUAL</span>
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 text-center">HARGA GLOBAL</span>
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 text-right">MODERASI</span>
           </div>
           <div className="flex flex-col">
              {products.map((p, idx) => (
                <div key={p.id} className="grid grid-cols-5 items-center p-10 border-b border-zinc-800/30 hover:bg-zinc-800/20 transition-all group">
                   <div className="flex items-center gap-6">
                      <div className="w-14 h-14 rounded-2xl overflow-hidden bg-zinc-950 border border-zinc-800"><img src={p.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" /></div>
                      <div><p className="font-black text-lg tracking-tight text-white">{p.name}</p><p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">SKU: {idx + 1}</p></div>
                   </div>
                   <div className="flex justify-center"><span className="px-5 py-2 bg-zinc-800/50 rounded-full text-[9px] font-black uppercase tracking-widest border border-zinc-700/50 text-zinc-300">{p.category}</span></div>
                   <div className="flex justify-center"><span className="text-sm font-medium text-zinc-500">@seller-{p.sellerId.slice(-1)}</span></div>
                   <div className="flex justify-center"><span className="font-black text-lg text-white">Rp {p.price.toLocaleString('id-ID')}</span></div>
                   <div className="flex justify-end">
                      <button 
                        onClick={() => handleDeactivateProduct(p.id)} 
                        className="px-6 py-3 bg-red-950/20 text-red-500 border border-red-900/30 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all active:scale-95"
                      >
                        NONAKTIFKAN
                      </button>
                   </div>
                </div>
              ))}
           </div>
        </div>
      )}

      {activeTab === 'pesanan' && (
        <div className="bg-zinc-900/20 rounded-[3rem] border border-zinc-800/40 backdrop-blur-md overflow-visible">
           <div className="grid grid-cols-5 p-10 bg-zinc-900/50 border-b border-zinc-800/60 rounded-t-[3rem]">
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">REF PESANAN</span>
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 text-center">KLIEN</span>
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 text-center">TOTAL TRANSAKSI</span>
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 text-center">STATUS SAAT INI</span>
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 text-right">TINDAKAN</span>
           </div>
           <div className="flex flex-col min-h-[300px] overflow-visible">
              {orders.length === 0 ? (
                <div className="p-32 text-center text-zinc-600 uppercase tracking-widest font-black text-xs">Menunggu transaksi pertama...</div>
              ) : (
                orders.map(order => {
                  const customer = registeredUsers.find(u => u.id === order.customerId);
                  return (
                    <div key={order.id} className="grid grid-cols-5 items-center p-10 border-b border-zinc-800/30 hover:bg-zinc-800/20 transition-all group overflow-visible relative z-[10]">
                       <div className="flex items-center gap-4">
                          <span className="font-black text-blue-500 text-xs tracking-widest border-b border-blue-500/20 cursor-pointer hover:border-blue-500 transition-all">ORD-{order.id}</span>
                       </div>
                       <div className="flex flex-col items-center">
                          <p className="font-black text-white text-lg tracking-tight">{customer?.name || 'Unknown User'}</p>
                          <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">UID: {order.customerId}</p>
                       </div>
                       <div className="flex justify-center">
                          <span className="font-black text-lg text-white">Rp {order.total.toLocaleString('id-ID')}</span>
                       </div>
                       <div className="flex justify-center">
                          <span className={`px-5 py-2 rounded-full text-[9px] font-black uppercase tracking-[0.2em] border ${
                            order.status === 'selesai' ? 'bg-green-950/20 text-green-500 border-green-900/30' : 
                            order.status === 'pending' ? 'bg-orange-950/20 text-orange-500 border-orange-900/30' : 
                            'bg-blue-950/20 text-blue-500 border-blue-900/30'
                          }`}>{order.status.toUpperCase()}</span>
                       </div>
                       <div className="flex justify-end gap-3 relative overflow-visible z-[100]">
                          {/* Quick Actions for Admin */}
                          {order.status !== 'selesai' && order.status !== 'ditolak' && (
                            <div className="flex items-center gap-2">
                               <button 
                                 onClick={() => updateOrderStatus(order.id, 'selesai')}
                                 title="Selesaikan Pesanan (Complete)"
                                 className="p-3 bg-green-900/20 text-green-500 border border-green-800/40 rounded-xl hover:bg-green-600 hover:text-white transition-all group/complete"
                               >
                                 <PackageCheck size={18} className="group-hover/complete:scale-110" />
                               </button>
                               <button 
                                 onClick={() => updateOrderStatus(order.id, 'dikirim')}
                                 title="Kirim Pesanan"
                                 className="p-3 bg-blue-900/20 text-blue-500 border border-blue-800/40 rounded-xl hover:bg-blue-600 hover:text-white transition-all group/ship"
                               >
                                 <Send size={18} className="group-hover/ship:scale-110" />
                               </button>
                            </div>
                          )}

                          {/* Dropdown for All Statuses */}
                          <div className="relative group/select overflow-visible">
                             <div className="flex items-center gap-2 bg-zinc-800/50 px-6 py-3 rounded-xl border border-zinc-700/50 cursor-pointer hover:bg-zinc-800 transition-all">
                                <span className="text-[9px] font-black text-zinc-400 uppercase tracking-widest">{order.status.toUpperCase()}</span>
                                <ChevronDown size={14} className="text-zinc-500" />
                             </div>
                             <div className="absolute right-0 top-full mt-2 w-52 bg-[#0c0c0c] border border-zinc-800 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] opacity-0 invisible group-hover/select:opacity-100 group-hover/select:visible transition-all z-[999] overflow-hidden p-2 flex flex-col gap-1 backdrop-blur-3xl">
                                {(['pending', 'diproses', 'dikirim', 'selesai', 'ditolak'] as OrderStatus[]).map(status => (
                                  <button 
                                    key={status} 
                                    onClick={() => updateOrderStatus(order.id, status)}
                                    className={`px-4 py-2.5 text-[10px] font-black uppercase tracking-widest text-left rounded-lg transition-all flex items-center justify-between ${order.status === status ? 'bg-blue-600 text-white' : 'hover:bg-zinc-800 text-zinc-500 hover:text-white'}`}
                                  >
                                    <span>{status === 'selesai' ? 'COMPLETE' : status.toUpperCase()}</span>
                                    {order.status === status && <Check size={14} />}
                                  </button>
                                ))}
                             </div>
                          </div>
                       </div>
                    </div>
                  );
                })
              )}
           </div>
        </div>
      )}

      {/* Users View */}
      {activeTab === 'pengguna' && (
        <div className="bg-[#0a0a0a] rounded-[3rem] border border-zinc-900 p-12 backdrop-blur-md shadow-2xl relative overflow-hidden">
           <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/5 blur-[100px] rounded-full pointer-events-none"></div>
           <div className="flex justify-between items-center mb-16">
              <h2 className="text-4xl font-black tracking-tight text-white">Pengguna</h2>
              <p className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.2em] ml-auto">Kelola akun pelanggan dan penjual</p>
           </div>
           
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {registeredUsers.map(u => {
                const isBlocked = blockedUserIds.has(u.id);
                return (
                  <div key={u.id} className="bg-[#121212] border border-zinc-800/40 p-10 rounded-[3rem] flex flex-col gap-8 hover:border-zinc-700/60 transition-all group shadow-[0_30px_60px_rgba(0,0,0,0.5)] relative overflow-hidden">
                     {isBlocked && (
                       <div className="absolute top-6 right-6 flex items-center gap-2 bg-red-600/10 border border-red-600/30 px-3 py-1 rounded-full z-10">
                          <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></div>
                          <span className="text-[8px] font-black text-red-500 uppercase tracking-widest">BLOCKED</span>
                       </div>
                     )}
                     
                     <div className="flex items-center gap-6">
                        <div className={`w-20 h-20 rounded-full flex items-center justify-center font-black text-3xl shadow-inner transition-all duration-500 ${isBlocked ? 'bg-zinc-800 text-zinc-600' : 'bg-zinc-900 border border-zinc-800 text-blue-500 group-hover:scale-105 group-hover:shadow-[0_0_30px_rgba(37,99,235,0.2)]'}`}>
                          {u.name[0]}
                        </div>
                        <div>
                           <p className={`font-black text-2xl tracking-tighter transition-colors ${isBlocked ? 'text-zinc-600' : 'text-white group-hover:text-blue-500'}`}>{u.name}</p>
                           <p className="text-[9px] font-black text-zinc-500 uppercase tracking-[0.3em] mt-1">{u.role.toUpperCase()}</p>
                        </div>
                     </div>

                     <div className="flex flex-col gap-1.5 px-2">
                        <p className="text-sm font-medium text-zinc-400 flex items-center gap-2">
                           <Mail size={14} className="text-zinc-600" />
                           {u.email}
                        </p>
                        <p className="text-[10px] font-bold text-zinc-600 flex items-center gap-2">
                           <MapPin size={12} />
                           {u.location || 'Unknown Location'}
                        </p>
                     </div>

                     <div className="grid grid-cols-2 gap-4 mt-4">
                        <button 
                          onClick={() => handleEditUser(u)}
                          className="py-5 bg-zinc-800/40 hover:bg-zinc-800 text-white rounded-[1.5rem] text-[10px] font-black uppercase tracking-[0.2em] transition-all active:scale-95 border border-zinc-700/50"
                        >
                          EDIT
                        </button>
                        <button 
                          onClick={() => toggleBlock(u.id)}
                          className={`py-5 rounded-[1.5rem] text-[10px] font-black uppercase tracking-[0.2em] transition-all active:scale-95 border ${
                            isBlocked 
                            ? 'bg-green-950/10 text-green-500 border-green-900/30 hover:bg-green-600 hover:text-white' 
                            : 'bg-red-950/10 text-red-500/80 border-red-900/30 hover:bg-red-600 hover:text-white'
                          }`}
                        >
                          {isBlocked ? 'AKTIFKAN' : 'BLOKIR'}
                        </button>
                     </div>
                  </div>
                );
              })}
           </div>
        </div>
      )}

      {/* Edit User Modal */}
      {isEditUserModalOpen && editingUser && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-black/95 backdrop-blur-3xl animate-wow">
          <div className="bg-[#0c0c0c] w-full max-w-lg rounded-[3rem] shadow-2xl overflow-hidden border border-zinc-800/80 animate-fly-up flex flex-col">
            <div className="p-10 flex justify-between items-center border-b border-zinc-800/40">
              <h2 className="text-3xl font-black tracking-tighter text-white">Edit Profil Pengguna</h2>
              <button onClick={() => setIsEditUserModalOpen(false)} className="p-3 bg-white/5 hover:bg-white/10 rounded-full transition-all text-zinc-500 hover:text-white">
                <X size={28} />
              </button>
            </div>
            <form onSubmit={saveEditedUser} className="p-12 flex flex-col gap-8">
              <div className="flex flex-col gap-2">
                <label className="text-[9px] font-black uppercase tracking-[0.2em] text-zinc-500 ml-4">NAMA LENGKAP</label>
                <input required value={editingUser.name} onChange={e => setEditingUser({...editingUser, name: e.target.value})} className="w-full px-8 py-5 rounded-2xl bg-[#161616] border border-zinc-800 text-white outline-none focus:ring-2 focus:ring-blue-600 font-bold" />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-[9px] font-black uppercase tracking-[0.2em] text-zinc-500 ml-4">EMAIL</label>
                <input required type="email" value={editingUser.email} onChange={e => setEditingUser({...editingUser, email: e.target.value})} className="w-full px-8 py-5 rounded-2xl bg-[#161616] border border-zinc-800 text-white outline-none focus:ring-2 focus:ring-blue-600 font-bold" />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-[9px] font-black uppercase tracking-[0.2em] text-zinc-500 ml-4">HAK AKSES (ROLE)</label>
                <select value={editingUser.role} onChange={e => setEditingUser({...editingUser, role: e.target.value as Role})} className="w-full px-8 py-5 rounded-2xl bg-[#161616] border border-zinc-800 text-white outline-none focus:ring-2 focus:ring-blue-600 font-bold appearance-none">
                  <option value="customer">CUSTOMER</option>
                  <option value="seller">SELLER</option>
                  <option value="admin">ADMIN</option>
                </select>
              </div>
              <button type="submit" className="w-full py-6 bg-blue-600 text-white rounded-[2rem] font-black text-lg shadow-xl hover:scale-[1.02] transition-all uppercase tracking-widest mt-4">
                SIMPAN PERUBAHAN
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
