import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export interface Asset {
  id: string; 
  assetId: string;
  name: string;
  category: string;
  location: string;
  status: 'operational' | 'maintenance' | 'offline' | 'decommissioned';
  purchaseDate: string;
  warrantyUntil: string;
  lastService: string;
  department: string;
}

interface AssetState {
  assets: Asset[];
  loading: boolean;
  error: string | null;
  addAsset: (newAsset: Omit<Asset, 'id' | 'assetId' | 'purchaseDate' | 'warrantyUntil' | 'lastService' | 'department'>) => Promise<void>;
  updateAsset: (id: string, updates: Partial<Asset>) => Promise<void>;
  deleteAsset: (id: string) => Promise<void>;
  refreshAssets: () => Promise<void>;
}

const AssetContext = createContext<AssetState | undefined>(undefined);

const API_URL = 'http://localhost:5000/api/assets';

export const AssetProvider = ({ children }: { children: React.ReactNode }) => {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAssets = async () => {
    try {
      setLoading(true);
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error('Failed to fetch assets');
      const data = await response.json();
      setAssets(data.map((a: any) => ({ ...a, id: a._id })));
      setError(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssets();
  }, []);

  const addAsset = async (assetData: any) => {
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...assetData,
          purchaseDate: new Date().toISOString().split('T')[0],
          warrantyUntil: new Date(new Date().setFullYear(new Date().getFullYear() + 2)).toISOString().split('T')[0],
          lastService: 'New',
          department: 'Housekeeping'
        }),
      });
      if (response.ok) fetchAssets();
    } catch (err) {
      console.error('Error adding asset:', err);
    }
  };

  const updateAsset = async (id: string, updates: Partial<Asset>) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (response.ok) fetchAssets();
    } catch (err) {
      console.error('Error updating asset:', err);
    }
  };

  const deleteAsset = async (id: string) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) fetchAssets();
    } catch (err) {
      console.error('Error deleting asset:', err);
    }
  };

  const value = useMemo(() => ({
    assets,
    loading,
    error,
    addAsset,
    updateAsset,
    deleteAsset,
    refreshAssets: fetchAssets
  }), [assets, loading, error]);

  return (
    <AssetContext.Provider value={value}>
      {children}
    </AssetContext.Provider>
  );
};

export const useAssetStore = () => {
  const context = useContext(AssetContext);
  if (!context) throw new Error('useAssetStore must be used within an AssetProvider');
  return context;
};
