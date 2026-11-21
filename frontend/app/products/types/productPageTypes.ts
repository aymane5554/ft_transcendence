export type Medicament ={
  id?: string | number;
  products?: {
    name?: string;
    manufacturer?: string;
    dosage?: string;
    form?: string;
    base_remboursement?: string;
    verified?: boolean;
    ppm_price?: string | number;
    is_reimbursable?: boolean;
    pr_id?: string | number;
    amm_number? : string;
  };
  pharmacies: {
    name?: string;
    city?: string;
    latitude?: number;
    longitude?: number;
    phone?: string,
    region?: string,
    ph_id: string | number,
  };
  quantity?: number;
  in_stock?: boolean;
}