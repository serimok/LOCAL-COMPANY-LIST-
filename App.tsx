import React, { useEffect, useMemo, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import {
  Search,
  Plus,
  Building2,
  Phone,
  User,
  Package,
  CreditCard,
  Clock,
  Box,
  Truck,
  Edit2,
  Trash2,
  X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Vendor, NewVendor } from './types';

export default function App() {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState<Vendor | null>(null);

  // Keep latest selected vendor for socket handlers (prevents stale closure)
  const selectedVendorRef = useRef<Vendor | null>(null);
  useEffect(() => {
    selectedVendorRef.current = selectedVendor;
  }, [selectedVendor]);

  // Initial fetch + one-time socket setup
  useEffect(() => {
    let mounted = true;

    fetch('/api/vendors')
      .then((res) => res.json())
      .then((data: Vendor[]) => {
        if (!mounted) return;
        setVendors([...data].sort((a, b) => a.name.localeCompare(b.name)));
      })
      .catch(() => {
        // Optional: surface fetch errors
      });

    const socket: Socket = io();

    socket.on('vendor:created', (newVendor: Vendor) => {
      setVendors((prev) =>
        [...prev, newVendor].sort((a, b) => a.name.localeCompare(b.name))
      );
    });

    socket.on('vendor:updated', (updatedVendor: Vendor) => {
      setVendors((prev) => {
        const next = prev.map((v) => (v.id === updatedVendor.id ? updatedVendor : v));
        next.sort((a, b) => a.name.localeCompare(b.name));
        return next;
      });

      if (selectedVendorRef.current?.id === updatedVendor.id) {
        setSelectedVendor(updatedVendor);
      }
    });

    socket.on('vendor:deleted', (id: number) => {
      const numId = Number(id);
      setVendors((prev) => prev.filter((v) => v.id !== numId));
      if (selectedVendorRef.current?.id === numId) {
        setSelectedVendor(null);
      }
    });

    return () => {
      mounted = false;
      socket.disconnect();
    };
  }, []);

  const filteredVendors = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return vendors.filter(
      (v) =>
        v.name.toLowerCase().includes(q) ||
        v.main_items.toLowerCase().includes(q) ||
        v.contact_person.toLowerCase().includes(q)
    );
  }, [vendors, searchQuery]);

  const handleSave = async (vendorData: NewVendor | Vendor) => {
    const isEdit = 'id' in vendorData;
    const method = isEdit ? 'PUT' : 'POST';
    const url = isEdit ? `/api/vendors/${vendorData.id}` : '/api/vendors';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(vendorData),
    });

    if (res.ok) {
      setIsFormOpen(false);
      setEditingVendor(null);
    } else {
      alert('저장에 실패했습니다. 서버 상태를 확인해주세요.');
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('정말로 이 업체를 삭제하시겠습니까?')) {
      const res = await fetch(`/api/vendors/${id}`, { method: 'DELETE' });
      if (!res.ok) alert('삭제에 실패했습니다. 서버 상태를 확인해주세요.');
    }
  };

  return (
    <div className="min-h-screen bg-[#E4E3E0] text-[#141414] font-sans selection:bg-[#141414] selection:text-[#E4E3E0]">
      <header className="border-b border-[#141414] p-6 flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-serif italic tracking-tight">Vendor Directory</h1>
          <p className="text-xs uppercase tracking-widest opacity-50 mt-2 font-mono">
            Internal Management System v1.0
          </p>
        </div>
        <button
          onClick={() => {
            setEditingVendor(null);
            setIsFormOpen(true);
          }}
          className="flex items-center gap-2 px-4 py-2 border border-[#141414] hover:bg-[#141414] hover:text-[#E4E3E0] transition-colors duration-200 uppercase text-xs font-bold tracking-widest"
        >
          <Plus size={16} /> Add New Partner
        </button>
      </header>

      <main className="grid grid-cols-1 lg:grid-cols-12 min-h-[calc(100vh-113px)]">
        <div className="lg:col-span-4 border-r border-[#141414] flex flex-col">
          <div className="p-4 border-b border-[#141414]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 opacity-30" size={18} />
              <input
                type="text"
                placeholder="SEARCH BY NAME, ITEM, OR CONTACT..."
                className="w-full bg-transparent border border-[#141414] pl-10 pr-4 py-2 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-[#141414]"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto max-h-[calc(100vh-200px)]">
            <div className="grid grid-cols-[40px_1fr] border-b border-[#141414] bg-[#D6D5D2]">
              <div className="p-2 border-r border-[#141414] text-[10px] font-serif italic opacity-50 text-center">
                ID
              </div>
              <div className="p-2 text-[10px] font-serif italic opacity-50 uppercase tracking-widest">
                Company Name
              </div>
            </div>

            {filteredVendors.map((vendor, idx) => (
              <div
                key={vendor.id}
                onClick={() => setSelectedVendor(vendor)}
                className={`grid grid-cols-[40px_1fr] border-b border-[#141414] cursor-pointer transition-colors duration-200 group ${
                  selectedVendor?.id === vendor.id
                    ? 'bg-[#141414] text-[#E4E3E0]'
                    : 'hover:bg-[#D6D5D2]'
                }`}
              >
                <div
                  className={`p-4 border-r border-[#141414] font-mono text-xs text-center ${
                    selectedVendor?.id === vendor.id ? 'border-[#E4E3E0]/20' : ''
                  }`}
                >
                  {(idx + 1).toString().padStart(2, '0')}
                </div>
                <div className="p-4 flex justify-between items-center">
                  <span className="font-bold tracking-tight">{vendor.name}</span>
                  <span className="text-[10px] font-mono opacity-50 group-hover:opacity-100">
                    {vendor.main_items.split(',')[0]}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-8 bg-[#F0EFED] p-8 overflow-y-auto">
          <AnimatePresence mode="wait">
            {selectedVendor ? (
              <motion.div
                key={selectedVendor.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="max-w-3xl mx-auto"
              >
                <div className="flex justify-between items-start mb-12 border-b border-[#141414] pb-6">
                  <div>
                    <h2 className="text-5xl font-serif font-bold tracking-tighter mb-2">{selectedVendor.name}</h2>
                    <p className="text-sm font-mono opacity-60 flex items-center gap-2">
                      <Clock size={14} /> LAST UPDATED: {new Date(selectedVendor.updated_at).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setEditingVendor(selectedVendor);
                        setIsFormOpen(true);
                      }}
                      className="p-3 border border-[#141414] hover:bg-[#141414] hover:text-[#E4E3E0] transition-colors"
                    >
                      <Edit2 size={20} />
                    </button>
                    <button
                      onClick={() => handleDelete(selectedVendor.id)}
                      className="p-3 border border-[#141414] hover:bg-red-600 hover:text-white hover:border-red-600 transition-colors"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                  <InfoSection icon={<Building2 size={18} />} label="Company Address" value={selectedVendor.address} />
                  <InfoSection icon={<Phone size={18} />} label="Main Phone" value={selectedVendor.phone} />
                  <InfoSection icon={<User size={18} />} label="Contact Person" value={selectedVendor.contact_person} />
                  <InfoSection icon={<Phone size={18} />} label="Contact Info" value={selectedVendor.contact_info} />
                  <InfoSection icon={<Package size={18} />} label="Main Items" value={selectedVendor.main_items} />
                  <InfoSection icon={<CreditCard size={18} />} label="Payment Terms" value={selectedVendor.payment_terms} />
                  <InfoSection icon={<Clock size={18} />} label="Lead Time" value={selectedVendor.lead_time} />
                  <InfoSection icon={<Box size={18} />} label="MOQ" value={selectedVendor.moq} />
                  <div className="md:col-span-2">
                    <InfoSection icon={<Truck size={18} />} label="Shipping Notes" value={selectedVendor.shipping_notes} />
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center opacity-20 text-center">
                <Building2 size={120} strokeWidth={0.5} />
                <p className="mt-4 font-serif italic text-xl">Select a partner to view details</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </main>

      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFormOpen(false)}
              className="absolute inset-0 bg-[#141414]/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-[#E4E3E0] border border-[#141414] w-full max-w-2xl p-8 shadow-2xl overflow-y-auto max-h-[90vh]"
            >
              <div className="flex justify-between items-center mb-8 border-b border-[#141414] pb-4">
                <h3 className="text-2xl font-serif italic font-bold">
                  {editingVendor ? 'Edit Partner Details' : 'Register New Partner'}
                </h3>
                <button onClick={() => setIsFormOpen(false)} className="hover:rotate-90 transition-transform duration-300">
                  <X size={24} />
                </button>
              </div>

              <VendorForm
                initialData={editingVendor || undefined}
                onSave={handleSave}
                onCancel={() => setIsFormOpen(false)}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function InfoSection({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="border-b border-[#141414]/10 pb-4">
      <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest opacity-40 mb-2">
        {icon} {label}
      </div>
      <div className="text-lg font-medium leading-tight">
        {value || <span className="opacity-20 italic">No data provided</span>}
      </div>
    </div>
  );
}

function VendorForm({
  initialData,
  onSave,
  onCancel,
}: {
  initialData?: Vendor;
  onSave: (data: NewVendor | Vendor) => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState<NewVendor>(
    initialData || {
      name: '',
      address: '',
      phone: '',
      contact_person: '',
      contact_info: '',
      main_items: '',
      payment_terms: '',
      lead_time: '',
      moq: '',
      shipping_notes: '',
    }
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave(initialData ? ({ ...formData, id: initialData.id } as Vendor) : formData);
      }}
      className="space-y-6"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField label="Company Name" name="name" value={formData.name} onChange={handleChange} required />
        <FormField label="Main Phone" name="phone" value={formData.phone} onChange={handleChange} />
        <div className="md:col-span-2">
          <FormField label="Company Address" name="address" value={formData.address} onChange={handleChange} />
        </div>
        <FormField label="Contact Person" name="contact_person" value={formData.contact_person} onChange={handleChange} />
        <FormField label="Contact Info" name="contact_info" value={formData.contact_info} onChange={handleChange} />
        <FormField label="Main Items" name="main_items" value={formData.main_items} onChange={handleChange} />
        <FormField label="Payment Terms" name="payment_terms" value={formData.payment_terms} onChange={handleChange} />
        <FormField label="Lead Time" name="lead_time" value={formData.lead_time} onChange={handleChange} />
        <FormField label="MOQ" name="moq" value={formData.moq} onChange={handleChange} />
        <div className="md:col-span-2">
          <label className="block text-[10px] font-mono uppercase tracking-widest opacity-50 mb-1">Shipping Notes</label>
          <textarea
            name="shipping_notes"
            value={formData.shipping_notes}
            onChange={handleChange}
            rows={3}
            className="w-full bg-transparent border border-[#141414] p-3 text-sm focus:outline-none focus:ring-1 focus:ring-[#141414] resize-none"
          />
        </div>
      </div>

      <div className="flex gap-4 pt-4">
        <button
          type="submit"
          className="flex-1 bg-[#141414] text-[#E4E3E0] py-3 font-bold uppercase tracking-widest text-xs hover:bg-[#333] transition-colors"
        >
          {initialData ? 'Update Record' : 'Create Record'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 border border-[#141414] py-3 font-bold uppercase tracking-widest text-xs hover:bg-[#141414] hover:text-[#E4E3E0] transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

function FormField({
  label,
  name,
  value,
  onChange,
  required = false,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  required?: boolean;
}) {
  return (
    <div>
      <label className="block text-[10px] font-mono uppercase tracking-widest opacity-50 mb-1">{label}</label>
      <input
        type="text"
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        className="w-full bg-transparent border border-[#141414] p-3 text-sm focus:outline-none focus:ring-1 focus:ring-[#141414]"
      />
    </div>
  );
}
