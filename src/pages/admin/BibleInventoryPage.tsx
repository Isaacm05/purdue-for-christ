import React, { useEffect, useState } from 'react';
import { BookOpen, Plus, Minus, Save } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { supabase } from '../../lib/supabase';

interface Inventory {
  id: string;
  total_count: number;
  available_count: number;
  last_updated: string;
  updated_by: string;
}

export function BibleInventoryPage() {
  const [inventory, setInventory] = useState<Inventory | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [adjustment, setAdjustment] = useState({ total: 0, available: 0 });

  useEffect(() => {
    loadInventory();
  }, []);

  const loadInventory = async () => {
    try {
      const { data, error } = await supabase
        .from('bible_inventory')
        .select('*')
        .order('last_updated', { ascending: false })
        .limit(1)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      setInventory(data || { id: '', total_count: 0, available_count: 0, last_updated: new Date().toISOString(), updated_by: 'admin' });
    } catch (error) {
      console.error('Error loading inventory:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateInventory = async () => {
    if (!inventory) return;

    setSaving(true);
    try {
      const newTotalCount = inventory.total_count + adjustment.total;
      const newAvailableCount = inventory.available_count + adjustment.available;

      const { data: { user } } = await supabase.auth.getUser();
      const updatedBy = user?.email || 'admin';

      if (inventory.id) {
        // Update existing record
        const { error } = await supabase
          .from('bible_inventory')
          .update({
            total_count: newTotalCount,
            available_count: newAvailableCount,
            last_updated: new Date().toISOString(),
            updated_by: updatedBy,
          })
          .eq('id', inventory.id);

        if (error) throw error;
      } else {
        // Insert new record
        const { error } = await supabase
          .from('bible_inventory')
          .insert({
            total_count: newTotalCount,
            available_count: newAvailableCount,
            updated_by: updatedBy,
          });

        if (error) throw error;
      }

      setAdjustment({ total: 0, available: 0 });
      await loadInventory();
      alert('Inventory updated successfully!');
    } catch (error) {
      console.error('Error updating inventory:', error);
      alert('Failed to update inventory');
    } finally {
      setSaving(false);
    }
  };

  const distributedCount = inventory ? inventory.total_count - inventory.available_count : 0;

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="font-heading text-3xl font-bold text-gray-900">Bible Inventory</h1>
          <p className="text-gray-600 mt-2">Track and manage Bible stock</p>
        </div>

        {loading ? (
          <div className="bg-white rounded-lg shadow-sm p-8 text-center">
            <div className="w-12 h-12 border-4 border-gold border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading inventory...</p>
          </div>
        ) : (
          <>
            {/* Current Inventory Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center justify-between mb-4">
                  <BookOpen className="w-12 h-12 text-blue-600" />
                </div>
                <p className="text-sm font-medium text-gray-600 mb-1">Total Bibles</p>
                <p className="text-4xl font-bold text-gray-900">{inventory?.total_count || 0}</p>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center justify-between mb-4">
                  <BookOpen className="w-12 h-12 text-green-600" />
                </div>
                <p className="text-sm font-medium text-gray-600 mb-1">Available</p>
                <p className="text-4xl font-bold text-green-600">{inventory?.available_count || 0}</p>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center justify-between mb-4">
                  <BookOpen className="w-12 h-12 text-orange-600" />
                </div>
                <p className="text-sm font-medium text-gray-600 mb-1">Distributed</p>
                <p className="text-4xl font-bold text-orange-600">{distributedCount}</p>
              </div>
            </div>

            {/* Update Inventory */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="font-heading text-xl font-bold text-gray-900 mb-6">Update Inventory</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Total Count Adjustment */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Adjust Total Count
                    </label>
                    <p className="text-sm text-gray-500 mb-3">
                      Add or remove Bibles from total inventory (e.g., new shipment or damaged/lost)
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => setAdjustment({ ...adjustment, total: adjustment.total - 1 })}
                      className="p-3 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg transition-colors"
                    >
                      <Minus className="w-5 h-5" />
                    </button>

                    <div className="flex-1">
                      <input
                        type="number"
                        value={adjustment.total}
                        onChange={(e) => setAdjustment({ ...adjustment, total: parseInt(e.target.value) || 0 })}
                        className="w-full px-4 py-3 text-center text-2xl font-bold border-2 border-gray-200 rounded-lg focus:border-gold focus:outline-none"
                      />
                      <p className="text-sm text-gray-500 text-center mt-2">
                        New total: {(inventory?.total_count || 0) + adjustment.total}
                      </p>
                    </div>

                    <button
                      onClick={() => setAdjustment({ ...adjustment, total: adjustment.total + 1 })}
                      className="p-3 bg-green-100 hover:bg-green-200 text-green-700 rounded-lg transition-colors"
                    >
                      <Plus className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-sm text-blue-800">
                      <strong>Examples:</strong>
                      <br />• Received 20 new Bibles: +20
                      <br />• Lost/damaged 3 Bibles: -3
                    </p>
                  </div>
                </div>

                {/* Available Count Adjustment */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Adjust Available Count
                    </label>
                    <p className="text-sm text-gray-500 mb-3">
                      Mark Bibles as given out or returned
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => setAdjustment({ ...adjustment, available: adjustment.available - 1 })}
                      className="p-3 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg transition-colors"
                    >
                      <Minus className="w-5 h-5" />
                    </button>

                    <div className="flex-1">
                      <input
                        type="number"
                        value={adjustment.available}
                        onChange={(e) => setAdjustment({ ...adjustment, available: parseInt(e.target.value) || 0 })}
                        className="w-full px-4 py-3 text-center text-2xl font-bold border-2 border-gray-200 rounded-lg focus:border-gold focus:outline-none"
                      />
                      <p className="text-sm text-gray-500 text-center mt-2">
                        New available: {(inventory?.available_count || 0) + adjustment.available}
                      </p>
                    </div>

                    <button
                      onClick={() => setAdjustment({ ...adjustment, available: adjustment.available + 1 })}
                      className="p-3 bg-green-100 hover:bg-green-200 text-green-700 rounded-lg transition-colors"
                    >
                      <Plus className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-sm text-blue-800">
                      <strong>Examples:</strong>
                      <br />• Gave out 5 Bibles: -5
                      <br />• Received 2 returns: +2
                    </p>
                  </div>
                </div>
              </div>

              {/* Save Button */}
              <div className="mt-6 flex items-center justify-between">
                <button
                  onClick={() => setAdjustment({ total: 0, available: 0 })}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 font-medium"
                  disabled={adjustment.total === 0 && adjustment.available === 0}
                >
                  Reset
                </button>
                <button
                  onClick={updateInventory}
                  disabled={saving || (adjustment.total === 0 && adjustment.available === 0)}
                  className="flex items-center gap-2 px-6 py-3 bg-gold hover:bg-gold/90 text-black font-bold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Save className="w-5 h-5" />
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>

            {/* Last Updated Info */}
            {inventory && inventory.last_updated && (
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-600">
                  Last updated: {new Date(inventory.last_updated).toLocaleString()}
                  {inventory.updated_by && ` by ${inventory.updated_by}`}
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </AdminLayout>
  );
}
