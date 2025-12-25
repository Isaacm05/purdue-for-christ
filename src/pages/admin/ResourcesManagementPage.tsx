import React, { useState, useEffect } from 'react';
import { FileText, Plus, Edit2, Trash2, Save, X, Search, Layout, Link as LinkIcon, ChevronDown, ChevronRight, HelpCircle, Eye, EyeOff, GripVertical } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { BlobMarkdown } from '../../components/shared/BlobMarkdown';
import { supabase } from '../../lib/supabase';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface ResourceTab {
  id: string;
  slug: string;
  title: string;
  short_name: string;
  icon_name: string;
  content?: string;
  is_system: boolean;
  order_index: number;
}

interface ResourceItem {
  id: string;
  category: string;
  title: string;
  description?: string;
  content?: string;
  url?: string;
  order_index: number;
}

const ICON_OPTIONS = ['Heart', 'Book', 'Library', 'Users', 'BookOpen', 'MessageCircle', 'Home', 'Star', 'Info', 'FileText'];

export function ResourcesManagementPage() {
  const [activeView, setActiveView] = useState<'pages' | 'library' | 'guide'>('pages');
  
  // State for Pages (Tabs)
  const [tabs, setTabs] = useState<ResourceTab[]>([]);
  const [editingTab, setEditingTab] = useState<ResourceTab | null>(null);
  const [isAddingTab, setIsAddingTab] = useState(false);
  const [tabForm, setTabForm] = useState<Partial<ResourceTab>>({});
  const [showPreview, setShowPreview] = useState(false);
  const [showMarkdownHelp, setShowMarkdownHelp] = useState(false);
  
  // State for Library Items
  const [libraryItems, setLibraryItems] = useState<ResourceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [librarySearch, setLibrarySearch] = useState('');
  const [editingItem, setEditingItem] = useState<ResourceItem | null>(null);
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [itemForm, setItemForm] = useState<Partial<ResourceItem>>({});
  const [expandedCategories, setExpandedCategories] = useState<string[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    await Promise.all([loadTabs(), loadLibraryItems()]);
    setLoading(false);
  };

  const loadTabs = async () => {
    const { data } = await supabase.from('resource_tabs').select('*').order('order_index');
    if (data) setTabs(data);
  };

  const loadLibraryItems = async () => {
    try {
      const { data, error } = await supabase
        .from('resources')
        .select('*')
        .order('category')
        .order('order_index');

      if (error) throw error;
      setLibraryItems(data || []);
      
      // Auto-expand all categories initially
      if (data) {
        const cats = Array.from(new Set(data.map(i => i.category)));
        setExpandedCategories(cats);
      }
    } catch (error) {
      console.error('Error loading library items:', error);
    }
  };

  // --- Tab Management ---

  const handleSaveTab = async () => {
    try {
      const slug = tabForm.title?.toLowerCase().replace(/\s+/g, '-') || '';

      if (editingTab) {
        const newOrderIndex = Math.max(0, Math.min(tabs.length - 1, tabForm.order_index || 0));
        const currentTabs = [...tabs];
        const itemToMoveIndex = currentTabs.findIndex(t => t.id === editingTab.id);
        if (itemToMoveIndex === -1) return;

        const itemToMove = { ...currentTabs[itemToMoveIndex], ...tabForm };
        currentTabs.splice(itemToMoveIndex, 1);
        currentTabs.splice(newOrderIndex, 0, itemToMove);

        const updates = currentTabs.map((tab, index) => {
            const dataToUpdate: Partial<ResourceTab> = { order_index: index };
            if (tab.id === editingTab.id) {
                dataToUpdate.title = tabForm.title;
                dataToUpdate.short_name = tabForm.short_name;
                dataToUpdate.icon_name = tabForm.icon_name;
                dataToUpdate.content = tabForm.content;
            }
            return supabase.from('resource_tabs').update(dataToUpdate).eq('id', tab.id);
        });

        await Promise.all(updates);

      } else {
        const newOrderIndex = Math.max(0, Math.min(tabs.length, tabForm.order_index || 0));
        const newTabData = {
          slug: slug,
          title: tabForm.title || 'Untitled',
          short_name: tabForm.short_name || 'Tab',
          icon_name: tabForm.icon_name || 'FileText',
          content: tabForm.content || '',
          is_system: false,
          order_index: newOrderIndex,
        };

        const { data: insertedTab, error } = await supabase.from('resource_tabs').insert(newTabData).select().single();
        if (error || !insertedTab) throw error || new Error("Failed to insert new tab");

        const newTabs = [...tabs];
        newTabs.splice(newOrderIndex, 0, insertedTab);

        const updates = newTabs.map((tab, index) => 
            supabase.from('resource_tabs').update({ order_index: index }).eq('id', tab.id)
        );

        await Promise.all(updates);
      }
      
      setEditingTab(null);
      setIsAddingTab(false);
      setTabForm({});
      await loadTabs();
    } catch (error) {
      console.error('Error saving tab:', error);
      alert('Failed to save page');
    }
  };

  const handleDeleteTab = async (id: string) => {
    if (!confirm('Delete this page? This cannot be undone.')) return;
    await supabase.from('resource_tabs').delete().eq('id', id);
    loadTabs();
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = tabs.findIndex((tab) => tab.id === active.id);
      const newIndex = tabs.findIndex((tab) => tab.id === over.id);

      const reorderedTabs = arrayMove(tabs, oldIndex, newIndex);

      const newTabsForState = reorderedTabs.map((tab, index) => ({
        ...tab,
        order_index: index,
      }));

      // Update local state immediately for smooth UX
      setTabs(newTabsForState);

      // Update all order_index values in database
      try {
        const updates = newTabsForState.map((tab, index) =>
          supabase
            .from('resource_tabs')
            .update({ order_index: index })
            .eq('id', tab.id)
        );

        await Promise.all(updates);
      } catch (error) {
        console.error('Error updating tab order:', error);
        loadTabs(); // Reload on error
      }
    }
  };

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // --- Library Item Management ---

  const handleSaveItem = async () => {
    try {
      const dataToSave = {
        category: itemForm.category,
        title: itemForm.title,
        description: itemForm.description,
        url: itemForm.url,
        content: itemForm.content,
        order_index: itemForm.order_index || 0
      };

      if (editingItem) {
        await supabase.from('resources').update(dataToSave).eq('id', editingItem.id);
      } else {
        await supabase.from('resources').insert([dataToSave]);
      }

      setEditingItem(null);
      setIsAddingItem(false);
      setItemForm({});
      loadLibraryItems();
    } catch (error) {
      console.error('Error saving item:', error);
      alert('Failed to save resource');
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (!confirm('Delete this resource?')) return;
    await supabase.from('resources').delete().eq('id', id);
    loadLibraryItems();
  };

  const toggleCategory = (cat: string) => {
    setExpandedCategories(prev => 
      prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
    );
  };

  // Group items by category
  const groupedItems = libraryItems.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, ResourceItem[]>);

  const existingCategories = Object.keys(groupedItems).sort();

  // Sortable Tab Row Component
  function SortableTabRow({ tab }: { tab: ResourceTab }) {
    const {
      attributes,
      listeners,
      setNodeRef,
      transform,
      transition,
      isDragging,
    } = useSortable({ id: tab.id });

    const style = {
      transform: CSS.Transform.toString(transform),
      transition,
      opacity: isDragging ? 0.5 : 1,
    };

    return (
      <tr ref={setNodeRef} style={style} className="hover:bg-gray-50">
        <td className="p-4">
          <div className="flex items-center gap-2">
            <button
              {...attributes}
              {...listeners}
              className="cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-600"
            >
              <GripVertical className="w-4 h-4" />
            </button>
            <span className="text-gray-500">{tab.order_index}</span>
          </div>
        </td>
        <td className="p-4 font-medium">{tab.title}</td>
        <td className="p-4">
          {tab.is_system ? (
            <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full font-bold">System Page</span>
          ) : (
            <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full font-bold">Custom Page</span>
          )}
        </td>
        <td className="p-4 text-right">
          <button
            onClick={() => { setEditingTab(tab); setTabForm(tab); setIsAddingTab(false); }}
            className="p-2 text-blue-600 hover:bg-blue-50 rounded mr-2"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          {!tab.is_system && (
            <button
              onClick={() => handleDeleteTab(tab.id)}
              className="p-2 text-red-600 hover:bg-red-50 rounded"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </td>
      </tr>
    );
  }

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-heading font-bold text-gray-900 mb-2">
              Resources Management
            </h1>
            <p className="text-gray-600">
              Manage resources displayed on the Resources page
            </p>
          </div>
        </div>

        {/* View Switcher */}
        <div className="flex gap-4 mb-8 border-b border-gray-200">
          <button
            onClick={() => setActiveView('pages')}
            className={`pb-4 px-4 font-bold transition-colors ${
              activeView === 'pages'
                ? 'text-gold border-b-2 border-gold'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <div className="flex items-center gap-2">
              <Layout className="w-4 h-4" />
              Pages (Tabs)
            </div>
          </button>
          <button
            onClick={() => setActiveView('library')}
            className={`pb-4 px-4 font-bold transition-colors ${
              activeView === 'library'
                ? 'text-gold border-b-2 border-gold'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <div className="flex items-center gap-2">
              <LinkIcon className="w-4 h-4" />
              Resource Library Links
            </div>
          </button>
          <button
            onClick={() => setActiveView('guide')}
            className={`pb-4 px-4 font-bold transition-colors ${
              activeView === 'guide'
                ? 'text-gold border-b-2 border-gold'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <div className="flex items-center gap-2">
              <HelpCircle className="w-4 h-4" />
              Markdown Guide
            </div>
          </button>
        </div>

        {/* --- PAGES VIEW --- */}
        {activeView === 'pages' && (
          <div className="space-y-6">
            <div className="flex justify-end">
              <button
                onClick={() => {
                  setTabForm({ icon_name: 'FileText', order_index: tabs.length });
                  setIsAddingTab(true);
                  setEditingTab(null);
                }}
                className="flex items-center gap-2 px-4 py-2 bg-gold text-black font-bold rounded-lg hover:bg-gold/90"
              >
                <Plus className="w-4 h-4" />
                Add New Page
              </button>
            </div>

            {(isAddingTab || editingTab) && (
              <div className="bg-white p-6 rounded-xl shadow-sm border-2 border-gold/20">
                <h3 className="font-bold text-lg mb-4">{editingTab ? 'Edit Page' : 'New Page'}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Title</label>
                    <input
                      type="text"
                      value={tabForm.title || ''}
                      onChange={e => setTabForm({...tabForm, title: e.target.value})}
                      className="w-full p-2 border rounded"
                      placeholder="e.g. Summer Missions"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Short Name (Mobile)</label>
                    <input
                      type="text"
                      value={tabForm.short_name || ''}
                      onChange={e => setTabForm({...tabForm, short_name: e.target.value})}
                      className="w-full p-2 border rounded"
                      placeholder="e.g. Missions"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Icon</label>
                    <select
                      value={tabForm.icon_name || 'FileText'}
                      onChange={e => setTabForm({...tabForm, icon_name: e.target.value})}
                      className="w-full p-2 border rounded"
                    >
                      {ICON_OPTIONS.map(icon => <option key={icon} value={icon}>{icon}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Order</label>
                    <input
                      type="number"
                      value={tabForm.order_index || 0}
                      onChange={e => setTabForm({...tabForm, order_index: parseInt(e.target.value)})}
                      className="w-full p-2 border rounded"
                    />
                  </div>
                </div>
                
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-sm font-bold text-gray-700">Page Content</label>
                    <div className="flex gap-3">
                      <button
                        onClick={() => setShowPreview(!showPreview)}
                        className="text-xs text-blue-600 font-bold flex items-center gap-1 hover:underline"
                      >
                        {showPreview ? <><EyeOff className="w-3 h-3" /> Edit</> : <><Eye className="w-3 h-3" /> Preview</>}
                      </button>
                      <button
                        onClick={() => setShowMarkdownHelp(!showMarkdownHelp)}
                        className="text-xs text-gold font-bold flex items-center gap-1 hover:underline"
                      >
                        <HelpCircle className="w-3 h-3" /> {showMarkdownHelp ? 'Hide Guide' : 'Markdown Guide'}
                      </button>
                    </div>
                  </div>
                  
                  {showMarkdownHelp && (
                    <div className="bg-gray-50 p-4 rounded-lg mb-3 text-sm text-gray-700 border border-gray-200">
                      <h4 className="font-bold mb-2">How to format your content:</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <ul className="space-y-1 list-disc list-inside">
                          <li><code># Heading 1</code> for main titles</li>
                          <li><code>## Heading 2</code> for sections</li>
                          <li><code>**Bold Text**</code> for emphasis</li>
                          <li><code>*Italic Text*</code> for subtle emphasis</li>
                        </ul>
                        <ul className="space-y-1 list-disc list-inside">
                          <li><code>- List item</code> for bullet points</li>
                          <li><code>1. List item</code> for numbered lists</li>
                          <li><code>[Link Text](https://url.com)</code> for links</li>
                          <li><code>---</code> for a horizontal divider</li>
                        </ul>
                      </div>
                    </div>
                  )}

                  {showPreview ? (
                    <div className="w-full p-6 border rounded-lg min-h-[12rem] bg-white overflow-y-auto max-h-96">
                      <BlobMarkdown content={tabForm.content || '*No content to preview*'} />
                    </div>
                  ) : (
                    <textarea
                      value={tabForm.content || ''}
                      onChange={e => setTabForm({...tabForm, content: e.target.value})}
                      className="w-full p-2 border rounded h-48 font-mono text-sm"
                      placeholder="# Page Title&#10;&#10;Write your content here..."
                      disabled={editingTab?.is_system}
                    />
                  )}
                  {editingTab?.is_system && <p className="text-xs text-gray-500 mt-1">Content for system pages like the Library is hardcoded and cannot be edited here.</p>}
                </div>

                <div className="flex gap-2">
                  <button onClick={handleSaveTab} className="px-4 py-2 bg-gold font-bold rounded">Save</button>
                  <button onClick={() => { setIsAddingTab(false); setEditingTab(null); }} className="px-4 py-2 bg-gray-200 rounded">Cancel</button>
                </div>
              </div>
            )}

            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <table className="w-full text-left">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="p-4 font-bold text-gray-600">Order</th>
                      <th className="p-4 font-bold text-gray-600">Page Title</th>
                      <th className="p-4 font-bold text-gray-600">Type</th>
                      <th className="p-4 font-bold text-gray-600 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    <SortableContext items={tabs.map(t => t.id)} strategy={verticalListSortingStrategy}>
                      {tabs.map(tab => (
                        <SortableTabRow key={tab.id} tab={tab} />
                      ))}
                    </SortableContext>
                  </tbody>
                </table>
              </DndContext>
            </div>
          </div>
        )}

        {/* --- LIBRARY VIEW --- */}
        {activeView === 'library' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div className="relative w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search links..."
                  value={librarySearch}
                  onChange={e => setLibrarySearch(e.target.value)}
                  className="w-full pl-9 p-2 border rounded-lg"
                />
              </div>
              <button
                onClick={() => {
                  setItemForm({ order_index: 0 });
                  setIsAddingItem(true);
                  setEditingItem(null);
                }}
                className="flex items-center gap-2 px-4 py-2 bg-gold text-black font-bold rounded-lg hover:bg-gold/90"
              >
                <Plus className="w-4 h-4" />
                Add Link
              </button>
            </div>

            {(isAddingItem || editingItem) && (
              <div className="bg-white p-6 rounded-xl shadow-sm border-2 border-gold/20">
                <h3 className="font-bold text-lg mb-4">{editingItem ? 'Edit Resource' : 'New Resource'}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Category (Dropdown Menu)</label>
                    <input
                      type="text"
                      list="categories"
                      value={itemForm.category || ''}
                      onChange={e => setItemForm({...itemForm, category: e.target.value})}
                      className="w-full p-2 border rounded"
                      placeholder="e.g. Bible Study Tools"
                    />
                    <datalist id="categories">
                      {existingCategories.map(c => <option key={c} value={c} />)}
                    </datalist>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Title</label>
                    <input
                      type="text"
                      value={itemForm.title || ''}
                      onChange={e => setItemForm({...itemForm, title: e.target.value})}
                      className="w-full p-2 border rounded"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-gray-700 mb-1">URL</label>
                    <input
                      type="text"
                      value={itemForm.url || ''}
                      onChange={e => setItemForm({...itemForm, url: e.target.value})}
                      className="w-full p-2 border rounded"
                      placeholder="https://..."
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-gray-700 mb-1">Description</label>
                    <input
                      type="text"
                      value={itemForm.description || ''}
                      onChange={e => setItemForm({...itemForm, description: e.target.value})}
                      className="w-full p-2 border rounded"
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={handleSaveItem} className="px-4 py-2 bg-gold font-bold rounded">Save</button>
                  <button onClick={() => { setIsAddingItem(false); setEditingItem(null); }} className="px-4 py-2 bg-gray-200 rounded">Cancel</button>
                </div>
              </div>
            )}

            <div className="space-y-4">
              {existingCategories.map(category => {
                const items = groupedItems[category].filter(i => 
                  i.title.toLowerCase().includes(librarySearch.toLowerCase())
                );
                if (items.length === 0) return null;
                const isExpanded = expandedCategories.includes(category);

                return (
                  <div key={category} className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200">
                    <button 
                      onClick={() => toggleCategory(category)}
                      className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-colors"
                    >
                      <h3 className="font-bold text-lg text-gray-800">{category}</h3>
                      {isExpanded ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                    </button>
                    
                    {isExpanded && (
                      <div className="divide-y">
                        {items.map(item => (
                          <div key={item.id} className="p-4 flex items-center justify-between hover:bg-gray-50">
                            <div>
                              <div className="font-bold text-gray-900">{item.title}</div>
                              <div className="text-sm text-gray-500">{item.description}</div>
                              <div className="text-xs text-blue-600 mt-1">{item.url}</div>
                            </div>
                            <div className="flex gap-2">
                              <button 
                                onClick={() => { setEditingItem(item); setItemForm(item); setIsAddingItem(false); }}
                                className="p-2 text-gray-400 hover:text-blue-600"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button 
                                onClick={() => handleDeleteItem(item.id)}
                                className="p-2 text-gray-400 hover:text-red-600"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* --- MARKDOWN GUIDE VIEW --- */}
        {activeView === 'guide' && (
          <div className="space-y-6">
            <div className="bg-white p-8 rounded-xl shadow-sm">
              <BlobMarkdown content={`# Markdown Syntax Guide for P4C Resources

This guide shows you how to write content for the Resources pages using Markdown. All content will be displayed with beautiful blob-shaped backgrounds and the P4C aesthetic!

## Headings

Create headings by using hashtags. Each heading will automatically get a blob-shaped background.

\`\`\`markdown
# Heading 1 - Large gold blob background
## Heading 2 - Medium gold blob background
### Heading 3 - Small gold blob background
#### Heading 4 - Regular heading
\`\`\`

## Text Formatting

Make text **bold**, *italic*, or ***both***:

\`\`\`markdown
**Bold text** - Use two asterisks
*Italic text* - Use one asterisk
***Bold and italic*** - Use three asterisks
\`\`\`

## Links

Create links to other pages or external websites:

\`\`\`markdown
[Link text](https://example.com)
[Internal link](/events)
\`\`\`

External links automatically show an external link icon!

## Lists

### Unordered Lists

\`\`\`markdown
- First item
- Second item
- Third item
  - Nested item
  - Another nested item
\`\`\`

### Ordered Lists

\`\`\`markdown
1. First step
2. Second step
3. Third step
\`\`\`

## Blockquotes

Create highlighted quote blocks with blob styling:

\`\`\`markdown
> This is a blockquote.
> It can span multiple lines.
>
> And even include multiple paragraphs!
\`\`\`

## Code

### Inline Code

Use single backticks for \`inline code\`:

\`\`\`markdown
Use \\\`code\\\` for inline code snippets
\`\`\`

### Code Blocks

Use triple backticks for larger code blocks:

\`\`\`\`markdown
\\\`\\\`\\\`
function example() {
  console.log("Hello, world!");
}
\\\`\\\`\\\`
\`\`\`\`

## Images

Add images with optional captions:

\`\`\`markdown
![Image description](https://example.com/image.jpg)
\`\`\`

The description appears as a caption below the image, and the image gets a blob-shaped frame!

## Horizontal Rules

Create section dividers:

\`\`\`markdown
---
\`\`\`

## Tables

Create tables that automatically get blob styling:

\`\`\`markdown
| Header 1 | Header 2 | Header 3 |
|----------|----------|----------|
| Row 1    | Data     | More     |
| Row 2    | Data     | More     |
\`\`\`

## Tips for Great Content

1. **Use headings to organize** - Break up long content with H2 and H3 headings
2. **Keep paragraphs short** - 2-4 sentences per paragraph is ideal
3. **Use lists** - They're easier to scan than long paragraphs
4. **Add links** - Link to relevant Bible passages, resources, or other P4C pages
5. **Include quotes** - Use blockquotes for Scripture or important points
6. **Preview often** - Use the preview toggle in the admin to see how it looks

## Common Mistakes to Avoid

- **No space after hashtag**: \`#Heading\` won't work, use \`# Heading\`
- **Inconsistent list markers**: Pick either \`-\` or \`*\` and stick with it
- **Forgetting empty lines**: Put empty lines before and after lists, blockquotes, and code blocks
- **Breaking markdown**: If something looks wrong, check for special characters that need escaping

## Example Page Structure

Here's a good structure for a resource page:

\`\`\`markdown
# Page Title

A brief introduction to what this page is about.

## Section 1: First Main Topic

Content for the first section. You can include:

- Key points as a list
- Important information
- Links to related resources

### Subsection 1.1

More detailed information about a specific aspect.

> "Important quote or Bible verse here"

## Section 2: Second Main Topic

Continue with more content...

### Action Steps

1. First thing to do
2. Second thing to do
3. Third thing to do

## Learn More

- [Related Resource 1](/resources?tab=gospel)
- [External Resource](https://example.com)
\`\`\`

## Getting Help

- **Preview your work**: Use the Eye icon to toggle preview mode
- **Check the markdown**: Common issues are usually spacing or syntax
- **Ask for help**: Contact a master admin if you're stuck

---

**Happy writing!** Your content will help students grow in their faith.`} />
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
