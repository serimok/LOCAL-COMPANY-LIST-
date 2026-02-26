export type Vendor = {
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

export type NewVendor = Omit<Vendor, 'id' | 'updated_at'>;
