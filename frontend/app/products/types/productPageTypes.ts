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
    taux_remboursement?: string | number | null;
    amm_number? : string;
  };
  pharmacies: {
    name?: string;
    city?: string;
    phone?: string,
    region?: string,
    ph_id: string | number,
  };
  quantity?: number;
  in_stock?: boolean;
}