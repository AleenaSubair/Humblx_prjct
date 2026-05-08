import {
  Activity,
  ChevronRight,
  Clock,
  Package,
  Plus,
  Search,
  ShieldAlert,
  Trash2,
  X
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Asset, useAssetStore } from '../../store/assetStore';
import { cn } from '../../utils/cn';

const statusColors = {
  operational: 'text-emerald-700 bg-emerald-50 border-emerald-200',
  maintenance: 'text-amber-700 bg-amber-50 border-amber-200',
  offline: 'text-rose-700 bg-rose-50 border-rose-200',
  decommissioned: 'text-slate-600 bg-slate-100 border-slate-200'
};

export const AssetTracker = () => {
  const isAdmin = true;
  const { assets, loading, error, addAsset, updateAsset, deleteAsset } = useAssetStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newAsset, setNewAsset] = useState<Omit<Asset, 'id' | 'assetId' | 'purchaseDate' | 'warrantyUntil' | 'lastService' | 'department'>>({ 
    name: '', 
    category: 'Cleaning Equipment', 
    location: '', 
    status: 'operational' 
  });

  const filteredAssets = useMemo(() => {
    return assets.filter(a =>
      a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.assetId.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery, assets]);

  const toggleStatus = (id: string, currentStatus: string) => {
    const statusCycle: any[] = ['operational', 'maintenance', 'offline'];
    const nextIndex = (statusCycle.indexOf(currentStatus) + 1) % statusCycle.length;
    updateAsset(id, { status: statusCycle[nextIndex] });
  };

  const handleRegister = async () => {
    await addAsset(newAsset);
    setIsModalOpen(false);
    setNewAsset({ name: '', category: 'Cleaning Equipment', location: '', status: 'operational' });
  };

  const stats = useMemo(() => ({
    total: assets.length,
    maintenance: assets.filter(a => a.status === 'maintenance').length,
    offline: assets.filter(a => a.status === 'offline').length
  }), [assets]);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>
  );

  return (
    <div className="flex flex-col gap-6 h-full font-inter">
      {/* Search & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search assets by ID, name, or serial..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-card border border-border text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-slate-500 shadow-sm"
          />
        </div>
        {isAdmin && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold uppercase tracking-widest flex items-center gap-2 shadow-sm transition-all"
          >
            <Plus size={16} /> Register Asset
          </button>
        )}
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-100 text-rose-600 text-xs font-bold uppercase tracking-widest text-center">
          {error}
        </div>
      )}

      {/* Asset Table */}
      <div className="flex-1 rounded-2xl bg-card border border-border shadow-sm overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border bg-slate-50/50">
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Asset Detail</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Department</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Location</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Status</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Next Service</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredAssets.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-xs text-slate-500 font-bold uppercase tracking-widest">
                    No assets found
                  </td>
                </tr>
              ) : (
                filteredAssets.map((asset) => (
                  <tr key={asset.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary border border-primary/20 group-hover:scale-110 transition-transform shadow-sm">
                          <Package size={20} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{asset.name}</p>
                          <p className="text-[10px] font-mono text-slate-500">{asset.assetId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs text-slate-600 font-medium">{asset.category}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs text-slate-600 font-medium">{asset.location}</span>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => toggleStatus(asset.id, asset.status)}
                        className={cn(
                          "px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-widest border transition-all active:scale-95 whitespace-nowrap",
                          statusColors[asset.status]
                        )}
                        title="Click to toggle status"
                      >
                        {asset.status}
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Clock size={12} className="text-slate-400" />
                        <span className="text-xs text-slate-600">{asset.lastService}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 text-slate-400 transition-all">
                        <button
                          onClick={() => deleteAsset(asset.id)}
                          className="p-2 hover:bg-rose-50 hover:text-rose-600 rounded-lg transition-all"
                          title="Delete Asset"
                        >
                          <Trash2 size={16} />
                        </button>
                        <button className="p-2 hover:bg-slate-100 hover:text-slate-900 rounded-lg transition-all">
                          <ChevronRight size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="p-4 rounded-2xl bg-card border border-border shadow-sm">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Total Assets</p>
          <div className="flex items-end gap-2">
            <span className="text-2xl font-bold text-slate-900">{stats.total.toLocaleString()}</span>
            <span className="text-[10px] text-primary font-bold mb-1">↑ 2.1%</span>
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-card border border-border shadow-sm">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">In Maintenance</p>
          <div className="flex items-end gap-2">
            <span className="text-2xl font-bold text-amber-600">{stats.maintenance}</span>
            <span className="text-[10px] text-slate-500 font-bold mb-1 uppercase tracking-widest">Active</span>
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-card border border-border shadow-sm">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Offline</p>
          <div className="flex items-end gap-2 text-rose-600">
            <span className="text-2xl font-bold">{stats.offline}</span>
            <ShieldAlert size={16} className="mb-1" />
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-card border border-border shadow-sm">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Up-time</p>
          <div className="flex items-end gap-2 text-emerald-600">
            <span className="text-2xl font-bold">99.2%</span>
            <Activity size={16} className="mb-1" />
          </div>
        </div>
      </div>

      {/* Register Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card w-full max-w-md rounded-3xl border border-border shadow-2xl animate-in zoom-in-95">
            <div className="p-6 border-b border-border flex items-center justify-between">
              <h3 className="text-sm font-black uppercase tracking-widest text-slate-900">Register New Asset</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-900">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-1">
                <label htmlFor="assetName" className="text-[10px] font-black uppercase tracking-widest text-slate-500">Asset Name</label>
                <input
                  id="assetName"
                  type="text"
                  value={newAsset.name}
                  onChange={(e) => setNewAsset({ ...newAsset, name: e.target.value })}
                  placeholder="e.g. Ultrasonic Cleaner"
                  className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-primary transition-all"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="assetLocation" className="text-[10px] font-black uppercase tracking-widest text-slate-500">Location</label>
                <input
                  id="assetLocation"
                  type="text"
                  value={newAsset.location}
                  onChange={(e) => setNewAsset({ ...newAsset, location: e.target.value })}
                  placeholder="e.g. Sterile Supply Room"
                  className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-primary transition-all"
                />
              </div>
            </div>
            <div className="p-6 bg-slate-50/50 rounded-b-3xl flex gap-3">
              <button onClick={() => setIsModalOpen(false)} className="flex-1 py-3 text-xs font-bold uppercase tracking-widest text-slate-500 hover:bg-slate-100 rounded-xl transition-all">Cancel</button>
              <button
                onClick={handleRegister}
                disabled={!newAsset.name || !newAsset.location}
                className="flex-[2] py-3 rounded-xl bg-primary text-primary-foreground text-xs font-bold uppercase tracking-widest hover:bg-primary/90 disabled:opacity-50 shadow-sm transition-all"
              >
                Register
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};