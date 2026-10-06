export type Medicament ={
  id?: string | number;
  products?: {
    name?: string;
    verified?: boolean;
    ppm_price?: string | number;
    is_reimbursable?: boolean;
    pr_id?: string | number;
  };
  pharmacies?: {
    name?: string;
    city?: string;
    phone?: string,
    region?: string,
    ph_id?: string | number,
  };
  quantity?: number;
  in_stock?: boolean;
}