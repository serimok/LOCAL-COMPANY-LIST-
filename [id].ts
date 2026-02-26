import type { NextApiRequest, NextApiResponse } from 'next';

// ✅ 권한(인증) 없이도 누구나 접근/수정/삭제 가능하도록 만든 템플릿입니다.
// ⚠️ 실제 운영에서는 내부망/관리환경에서만 사용 권장.

type Vendor = {
  id: number;
  name: string;
  address: string;
  phone: string;
  contact_person: string;
  contact_info: string;
  main_items: string;
  payment_terms: string;
  lead_time: string;
  moq: string;
  shipping_notes: string;
  updated_at: string;
};

type NewVendor = Omit<Vendor, 'id' | 'updated_at'>;

const store: { vendors: Vendor[] } = (globalThis as any).__VENDOR_STORE__ || { vendors: [] };
(globalThis as any).__VENDOR_STORE__ = store;

function nowISO() {
  return new Date().toISOString();
}

function findIndex(id: number) {
  return store.vendors.findIndex((v) => v.id === id);
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const id = Number(req.query.id);
  if (!Number.isFinite(id)) return res.status(400).json({ error: 'Invalid id' });

  try {
    if (req.method === 'GET') {
      const idx = findIndex(id);
      if (idx < 0) return res.status(404).json({ error: 'Not found' });
      return res.status(200).json(store.vendors[idx]);
    }

    if (req.method === 'PUT') {
      const idx = findIndex(id);
      if (idx < 0) return res.status(404).json({ error: 'Not found' });

      const body = req.body as Partial<NewVendor>;
      const prev = store.vendors[idx];

      const updated: Vendor = {
        ...prev,
        name: body.name ?? prev.name,
        address: body.address ?? prev.address,
        phone: body.phone ?? prev.phone,
        contact_person: body.contact_person ?? prev.contact_person,
        contact_info: body.contact_info ?? prev.contact_info,
        main_items: body.main_items ?? prev.main_items,
        payment_terms: body.payment_terms ?? prev.payment_terms,
        lead_time: body.lead_time ?? prev.lead_time,
        moq: body.moq ?? prev.moq,
        shipping_notes: body.shipping_notes ?? prev.shipping_notes,
        updated_at: nowISO(),
      };

      store.vendors[idx] = updated;
      return res.status(200).json(updated);
    }

    if (req.method === 'DELETE') {
      const idx = findIndex(id);
      if (idx < 0) return res.status(404).json({ error: 'Not found' });
      store.vendors.splice(idx, 1);
      return res.status(204).end();
    }

    res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  } catch (e: any) {
    return res.status(500).json({ error: e?.message ?? 'Server error' });
  }
}
