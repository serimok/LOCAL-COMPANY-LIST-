import type { NextApiRequest, NextApiResponse } from 'next';

// ✅ 권한(인증) 없이도 누구나 접근/생성 가능하도록 만든 템플릿입니다.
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

// 간단 메모리 저장소(서버 재시작 시 초기화). 실제로는 DB로 교체하세요.
const store: { vendors: Vendor[] } = (globalThis as any).__VENDOR_STORE__ || { vendors: [] };
(globalThis as any).__VENDOR_STORE__ = store;

function nowISO() {
  return new Date().toISOString();
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method === 'GET') {
      return res.status(200).json(store.vendors);
    }

    if (req.method === 'POST') {
      const body = req.body as Partial<NewVendor>;
      if (!body?.name) return res.status(400).json({ error: 'name is required' });

      const created: Vendor = {
        id: Date.now(),
        name: body.name ?? '',
        address: body.address ?? '',
        phone: body.phone ?? '',
        contact_person: body.contact_person ?? '',
        contact_info: body.contact_info ?? '',
        main_items: body.main_items ?? '',
        payment_terms: body.payment_terms ?? '',
        lead_time: body.lead_time ?? '',
        moq: body.moq ?? '',
        shipping_notes: body.shipping_notes ?? '',
        updated_at: nowISO(),
      };

      store.vendors.push(created);
      return res.status(201).json(created);
    }

    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  } catch (e: any) {
    return res.status(500).json({ error: e?.message ?? 'Server error' });
  }
}
