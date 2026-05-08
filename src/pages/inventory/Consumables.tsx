import {
  AlertTriangle,
  ArrowRight,
  Minus,
  Package,
  Plus,
  Search,
  ShoppingCart,
  Trash2,
  Truck,
  X
} from 'lucide-react';
import { useMemo, useState, useEffect } from 'react';
import { cn } from '../../utils/cn';
import { useAuth } from '../../context/AuthContext';

interface ConsumableOrder {
  _id: string;
  items: Array<{
    consumableId: string;
    name: string;
    quantity: number;
  }>;
  status: 'pending' | 'approved' | 'rejected' | 'forwarded';
  requester: {
    _id: string;
    name: string;
  };
  totalEstimatedCost: number;
  notes?: string;
  createdAt: string;
}

interface Consumable {
  id: string;
  name: string;
  category: string;
  stock: number;
  unit: string;
  threshold: number;
  status: 'optimal' | 'low' | 'critical';
  isOnOrder?: boolean;
}

interface PendingOrderItem {
  id: string;
  name: string;
  suggestedQuantity: number;
  unit: string;
}

const stock: Consumable[] = [
  { id: 'CON-001', name: 'Surgical Masks (Box-50)', category: 'PPE', stock: 120, unit: 'Boxes', threshold: 50, status: 'optimal', isOnOrder: false },
  { id: 'CON-002', name: 'Hand Sanitizer (5L)', category: 'Janitorial', stock: 8, unit: 'Gallons', threshold: 10, status: 'low', isOnOrder: false },
  { id: 'CON-003', name: 'Nitrile Gloves (M)', category: 'PPE', stock: 15, unit: 'Boxes', threshold: 20, status: 'critical', isOnOrder: false },
  { id: 'CON-004', name: 'Surface Disinfectant', category: 'Janitorial', stock: 45, unit: 'Bottles', threshold: 30, status: 'optimal', isOnOrder: false },
  { id: 'CON-005', name: 'Paper Towels (Rolls)', category: 'Consumables', stock: 200, unit: 'Units', threshold: 100, status: 'optimal', isOnOrder: false },
];

export const Consumables = () => {
  const { user } = useAuth();
  const [stockList, setStockList] = useState<Consumable[]>(stock);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [activeTab, setActiveTab] = useState<'Inventory' | 'Requests'>('Inventory');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [pendingOrderItems, setPendingOrderItems] = useState<PendingOrderItem[]>([]);
  const [orders, setOrders] = useState<ConsumableOrder[]>([]);
  const [isOrdering, setIsOrdering] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [newItem, setNewItem] = useState({ name: '', category: 'PPE', threshold: 50, unit: 'Units' });

  useEffect(() => {
    fetchOrders();
  }, [user]);

  const fetchOrders = async () => {
    try {
      const token = user?.token;
      const res = await fetch('http://localhost:5000/api/consumables/orders', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    }
  };

  const filteredStock = useMemo(() => {
    return stockList.filter(item => {
      const matchSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchCategory = categoryFilter === 'All' || item.category === categoryFilter;
      return matchSearch && matchCategory;
    });
  }, [stockList, searchQuery, categoryFilter]);

  const updateStock = (id: string, delta: number) => {
    setStockList(prev => prev.map(item => {
      if (item.id !== id) return item;
      const newStock = Math.max(0, item.stock + delta);
      let newStatus: Consumable['status'] = 'optimal';
      if (newStock < item.threshold / 2) newStatus = 'critical';
      else if (newStock < item.threshold) newStatus = 'low';

      return { ...item, stock: newStock, status: newStatus };
    }));
  };

  const setStockValue = (id: string, value: number) => {
    setStockList(prev => prev.map(item => {
      if (item.id !== id) return item;
      const newStock = Math.max(0, value);
      let newStatus: Consumable['status'] = 'optimal';
      if (newStock < item.threshold / 2) newStatus = 'critical';
      else if (newStock < item.threshold) newStatus = 'low';

      return { ...item, stock: newStock, status: newStatus };
    }));
  };

  const handleOrderSupplies = () => {
    const lowItems = stockList
      .filter(item => item.status !== 'optimal' && !item.isOnOrder)
      .map(item => ({
        id: item.id,
        name: item.name,
        suggestedQuantity: item.threshold * 2 - item.stock,
        unit: item.unit
      }));

    if (lowItems.length > 0) {
      setPendingOrderItems(lowItems);
      setIsReviewModalOpen(true);
    }
  };

  const handleUpdatePendingQuantity = (id: string, qty: number) => {
    setPendingOrderItems(prev => prev.map(item =>
      item.id === id ? { ...item, suggestedQuantity: Math.max(1, qty) } : item
    ));
  };

  const handleRemovePendingItem = (id: string) => {
    setPendingOrderItems(prev => {
      const newList = prev.filter(item => item.id !== id);
      if (newList.length === 0) setIsReviewModalOpen(false);
      return newList;
    });
  };

  const handleConfirmOrder = async () => {
    setIsOrdering(true);
    try {
      const token = user?.token;
      const res = await fetch('http://localhost:5000/api/consumables/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          items: pendingOrderItems.map(item => ({
            consumableId: item.id,
            name: item.name,
            quantity: item.suggestedQuantity
          }))
        })
      });

      if (res.ok) {
        setIsReviewModalOpen(false);
        setOrderSuccess(true);
        setTimeout(() => setOrderSuccess(false), 3000);
        setPendingOrderItems([]);
        fetchOrders();
        setActiveTab('Requests');
      } else {
        const errorData = await res.json();
        alert(`Order failed: ${errorData.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Order placement failed:', error);
    } finally {
      setIsOrdering(false);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const token = user?.token;
      const res = await fetch(`http://localhost:5000/api/consumables/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (res.ok) {
        fetchOrders();
      }
    } catch (error) {
      console.error('Status update failed:', error);
    }
  };

  const handleReceiveSupplies = (id: string) => {
    setStockList(prev => prev.map(item => {
      if (item.id !== id) return item;
      return {
        ...item,
        stock: item.threshold * 2,
        status: 'optimal' as const,
        isOnOrder: false
      };
    }));
  };

  const criticalCount = useMemo(() =>
    stockList.filter(i => i.status === 'critical' && !i.isOnOrder).length,
    [stockList]);

  const getStatusBgColor = (status: Consumable['status']): string => {
    if (status === 'optimal') return "bg-emerald-500";
    if (status === 'low') return "bg-amber-500";
    return "bg-rose-500";
  };

  const getStatusBadgeColor = (status: Consumable['status']): string => {
    if (status === 'optimal') return "text-emerald-700 border-emerald-200 bg-emerald-50";
    if (status === 'low') return "text-amber-700 border-amber-200 bg-amber-50";
    return "text-rose-700 border-rose-200 bg-rose-50";
  };

  const categories = useMemo(() =>
    ['All', ...new Set(stock.map(i => i.category))],
    []);

  const handleAddItem = () => {
    const newItemId = `CON-${(stockList.length + 1).toString().padStart(3, '0')}`;
    const item: Consumable = {
      id: newItemId,
      name: newItem.name,
      category: newItem.category,
      stock: 0,
      unit: newItem.unit,
      threshold: newItem.threshold,
      status: 'critical'
    };
    setStockList([...stockList, item]);
    setIsModalOpen(false);
    setNewItem({ name: '', category: 'PPE', threshold: 50, unit: 'Units' });
  };

  return (
    <div className="flex flex-col gap-6 h-full">
      {/* Search & Alerts Header */}
      <div className="flex flex-col md:row items-center justify-between gap-4">
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="flex items-center gap-1 bg-slate-100 border border-slate-200 rounded-xl p-1 shadow-sm">
            {['Inventory', 'Requests'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={cn(
                  "px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                  activeTab === tab
                    ? "bg-white text-primary shadow-sm"
                    : "text-slate-500 hover:text-slate-900"
                )}
              >
                {tab}
                {tab === 'Requests' && orders.filter(o => o.status === 'pending').length > 0 && (
                   <span className="ml-1.5 w-4 h-4 rounded-full bg-rose-500 text-white text-[8px] flex items-center justify-center animate-pulse">
                     {orders.filter(o => o.status === 'pending').length}
                   </span>
                )}
              </button>
            ))}
          </div>
          <div className="h-6 w-px bg-slate-200 mx-2" />
          <div className="flex items-center gap-1 bg-slate-100 border border-slate-200 rounded-xl p-1 shadow-sm">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                  categoryFilter === cat
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-slate-500 hover:text-slate-900 hover:bg-white/50"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="relative flex-1 md:w-64">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Search supplies..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-card border border-border text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-inter placeholder:text-slate-500 shadow-sm"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          {orderSuccess && (
            <div className="px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-600 text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
              <Package size={14} />
              Order Placed Successfully
            </div>
          )}
          {criticalCount > 0 && !orderSuccess && (
            <div className="px-3 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 text-[10px] font-bold uppercase tracking-widest flex items-center gap-2">
              <AlertTriangle size={14} className="animate-pulse" />
              {criticalCount} Critical Shortages
            </div>
          )}
          {(user?.role === 'admin' || user?.role === 'hk_admin') && (
            <button
              onClick={handleOrderSupplies}
              disabled={isOrdering}
              className={cn(
                "px-4 py-2 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold uppercase tracking-widest flex items-center gap-2 shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed",
                isOrdering && "animate-pulse"
              )}
            >
              <ShoppingCart size={16} className={cn(isOrdering && "animate-bounce")} />
              {isOrdering ? 'Placing Order...' : 'Order Supplies'}
            </button>
          )}
        </div>
      </div>

      {activeTab === 'Inventory' ? (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 animate-in fade-in duration-300">
        {filteredStock.map((item) => {
          const statusBgColor = getStatusBgColor(item.status);
          const statusBadgeColor = getStatusBadgeColor(item.status);
          const isOnOrder = orders.some(o => (o.status === 'pending' || o.status === 'approved') && o.items.some(i => i.consumableId === item.id));
          
          return (
          <div key={item.id} className="p-6 rounded-2xl bg-card border border-border relative overflow-hidden group hover:border-primary/30 transition-all shadow-sm">
            {/* Status light */}
            <div className={cn(
              "absolute top-0 right-0 w-24 h-24 blur-2xl rounded-full -z-10 opacity-20 transition-colors",
              statusBgColor
            )} />

            <div className="flex justify-between items-start mb-6">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-slate-500 group-hover:scale-110 transition-transform">
                <Package size={24} />
              </div>
              <span className={cn(
                "px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest border",
                statusBadgeColor
              )}>
                {item.status}
              </span>
              {isOnOrder && (
                <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest border border-blue-200 bg-blue-50 text-blue-700 flex items-center gap-1">
                  <Truck size={10} /> Pending Approval
                </span>
              )}
            </div>

            <h3 className="font-bold text-slate-900 text-lg mb-1">{item.name}</h3>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-6">{item.category}</p>

            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Current Stock</span>
                <span className={cn(
                  "px-3 py-1 rounded-lg text-sm font-black transition-colors",
                  item.status === 'optimal' ? "bg-emerald-100 text-emerald-700" : 
                  item.status === 'low' ? "bg-amber-100 text-amber-700" : 
                  "bg-rose-100 text-rose-700"
                )}>
                  {item.stock} {item.unit}
                </span>
              </div>

              <div className="flex items-center justify-between pt-2">
                {isOnOrder ? (
                  <button
                    disabled
                    className="w-full py-2 rounded-xl bg-slate-100 text-slate-400 text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2"
                  >
                    <Package size={14} /> Request Pending
                  </button>
                ) : (user?.role === 'admin' || user?.role === 'hk_admin') ? (
                  <>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateStock(item.id, -1)}
                        className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 transition-all active:scale-90"
                      >
                        <Minus size={14} />
                      </button>
                      <input
                        type="number"
                        value={item.stock}
                        onChange={(e) => setStockValue(item.id, Number.parseInt(e.target.value) || 0)}
                        className="w-12 h-8 rounded-lg bg-slate-50 border border-slate-200 text-center text-xs font-bold text-slate-900 focus:outline-none focus:ring-1 focus:ring-primary/30 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />
                      <button
                        onClick={() => updateStock(item.id, 1)}
                        className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 transition-all active:scale-90"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="w-full h-8" /> // Empty space for non-admins
                )}
              </div>
            </div>
          </div>
        );
        })}

        {/* Quick Add Placeholder */}
        {(user?.role === 'admin' || user?.role === 'hk_admin') && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="p-6 rounded-2xl border border-dashed border-border flex flex-col items-center justify-center text-center group cursor-pointer hover:bg-slate-50 transition-colors h-full"
          >
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 group-hover:scale-110 group-hover:text-primary transition-all">
              <Plus size={24} />
            </div>
            <p className="mt-4 text-[11px] font-black uppercase tracking-widest text-slate-400 group-hover:text-slate-600 transition-colors">Add New Inventory</p>
          </button>
        )}
      </div>
      ) : (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
           {orders.length > 0 ? (
             orders.map(order => (
               <div key={order._id} className="p-6 rounded-3xl bg-card border border-border shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                 <div>
                   <div className="flex items-center gap-3 mb-2">
                     <span className={cn(
                       "px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest border",
                       order.status === 'pending' ? "bg-amber-50 border-amber-200 text-amber-600" :
                       order.status === 'approved' ? "bg-emerald-50 border-emerald-200 text-emerald-600" :
                       order.status === 'forwarded' ? "bg-indigo-50 border-indigo-200 text-indigo-600" :
                       "bg-rose-50 border-rose-200 text-rose-600"
                     )}>
                       {order.status}
                     </span>
                     <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">
                       {new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                     </span>
                   </div>
                   <h4 className="font-bold text-slate-900 mb-1">Items: {order.items.map(i => `${i.name} (x${i.quantity})`).join(', ')}</h4>
                   <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Requested by: {order.requester.name}</p>
                 </div>

                 <div className="flex items-center gap-2">
                   {/* Status badges and information are visible, but actions are removed for the HK Admin Panel */}
                   {order.status === 'forwarded' && (
                     <div className="px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-400 text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                       <Truck size={14} /> Already Forwarded
                     </div>
                   )}
                 </div>
               </div>
             ))
           ) : (
             <div className="py-20 flex flex-col items-center justify-center border-2 border-dashed border-border rounded-[32px] text-slate-400">
                <ShoppingCart size={40} strokeWidth={1} className="mb-4 opacity-20" />
                <p className="text-xs font-bold uppercase tracking-widest">No order requests yet</p>
             </div>
           )}
        </div>
      )}

      {/* Order Review Modal */}
      {isReviewModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[60] flex items-center justify-center p-4">
          <div className="bg-card w-full max-w-2xl rounded-[32px] border border-border shadow-2xl animate-in zoom-in-95 duration-300 overflow-hidden">
            <div className="p-8 border-b border-border flex items-center justify-between bg-slate-50/50">
              <div>
                <h3 className="text-lg font-black uppercase tracking-widest text-slate-900">Review Procurement Order</h3>
                <p className="text-xs text-slate-500 font-medium mt-1">Adjust quantities before sending to the procurement department.</p>
              </div>
              <button onClick={() => setIsReviewModalOpen(false)} className="w-10 h-10 rounded-full bg-white border border-border flex items-center justify-center text-slate-400 hover:text-slate-900 transition-colors shadow-sm">
                <X size={20} />
              </button>
            </div>

            <div className="p-8 max-h-[60vh] overflow-y-auto custom-scrollbar">
              <div className="space-y-4">
                {pendingOrderItems.map((item) => (
                  <div key={item.id} className="flex items-center gap-6 p-4 rounded-2xl bg-slate-50 border border-slate-100 group hover:border-primary/20 transition-all">
                    <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-primary shadow-sm group-hover:scale-110 transition-transform">
                      <Package size={24} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-slate-900 truncate">{item.name}</h4>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-0.5">{item.id}</p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex items-center bg-white border border-slate-200 rounded-xl p-1 shadow-sm">
                        <button
                          onClick={() => handleUpdatePendingQuantity(item.id, item.suggestedQuantity - 1)}
                          className="w-8 h-8 rounded-lg hover:bg-slate-50 flex items-center justify-center text-slate-500 transition-colors"
                        >
                          <Minus size={14} />
                        </button>
                        <input
                          type="number"
                          value={item.suggestedQuantity}
                          onChange={(e) => handleUpdatePendingQuantity(item.id, Number.parseInt(e.target.value) || 0)}
                          className="w-16 text-center text-sm font-bold bg-transparent outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        />
                        <button
                          onClick={() => handleUpdatePendingQuantity(item.id, item.suggestedQuantity + 1)}
                          className="w-8 h-8 rounded-lg hover:bg-slate-50 flex items-center justify-center text-slate-500 transition-colors"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <span className="text-[10px] font-black text-slate-400 uppercase w-12">{item.unit}</span>
                    </div>

                    <button
                      onClick={() => handleRemovePendingItem(item.id)}
                      className="p-2.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-8 bg-slate-50/80 border-t border-border flex items-center justify-between gap-4">
              <button
                onClick={() => setIsReviewModalOpen(false)}
                className="px-6 py-3.5 text-xs font-black uppercase tracking-widest text-slate-500 hover:text-slate-900 transition-colors"
              >
                Cancel Order
              </button>
              <button
                onClick={handleConfirmOrder}
                className="flex-1 max-w-xs px-8 py-3.5 rounded-2xl bg-primary text-primary-foreground text-xs font-black uppercase tracking-widest hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all flex items-center justify-center gap-3 active:scale-95"
              >
                <ShoppingCart size={18} /> 
                {user?.role === 'hk_admin' ? 'Confirm & Send for Approval' : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card w-full max-w-md rounded-3xl border border-border shadow-2xl animate-in zoom-in-95">
            <div className="p-6 border-b border-border flex items-center justify-between">
              <h3 className="text-sm font-black uppercase tracking-widest">Add New Consumable</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-900">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-1">
                <label htmlFor="newItemName" className="text-[10px] font-black uppercase tracking-widest text-slate-500">Item Name</label>
                <input
                  id="newItemName"
                  type="text"
                  value={newItem.name}
                  onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                  placeholder="e.g. Biohazard Bags"
                  className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-primary"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="newItemCategory" className="text-[10px] font-black uppercase tracking-widest text-slate-500">Category</label>
                  <select
                    id="newItemCategory"
                    value={newItem.category}
                    onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                    className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-primary h-[46px]"
                  >
                    {categories.filter(c => c !== 'All').map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label htmlFor="newItemThreshold" className="text-[10px] font-black uppercase tracking-widest text-slate-500">Threshold</label>
                  <input
                    id="newItemThreshold"
                    type="number"
                    value={newItem.threshold}
                    onChange={(e) => setNewItem({ ...newItem, threshold: Number.parseInt(e.target.value) || 0 })}
                    className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-primary"
                  />
                </div>
              </div>
            </div>
            <div className="p-6 bg-slate-50/50 rounded-b-3xl flex gap-3">
              <button onClick={() => setIsModalOpen(false)} className="flex-1 py-3 text-xs font-bold uppercase tracking-widest text-slate-500">Cancel</button>
              <button
                onClick={handleAddItem}
                disabled={!newItem.name}
                className="flex-[2] py-3 rounded-xl bg-primary text-primary-foreground text-xs font-bold uppercase tracking-widest hover:bg-primary/90 disabled:opacity-50"
              >
                Add Item
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
