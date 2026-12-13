export type CategoryName = { en_US?: string };

export type ChildCategory = {
  id: number;
  parent_id: number;
  parent_path: string;
  name: CategoryName;
  product_count: number;
};

export type Product = {
  code: string;
  name: string;
  price: number | string;
  default_code: string | null;
  barcode: string | null;
  parent_path: string;
  type:string;
  hs_code:string;
  alternative_code:string;
  is_published:boolean|null;
  product_id:number;
  product_tmpl_id:number;

};

export type CategoryDetail = {
  category: {
    id: number;
    parent_id: number | null;
    parent_path: string;
    name: CategoryName;
  };
  children: ChildCategory[];
  products: Product[];
};

export type CartItem = {
  code: string;
  name: string;
  price: number;
  quantity: number;
};

export type OrderLine = {
  code: string;
  name: string;
  unit_price: number;
  quantity: number;
  line_total: number;
};

export type OrderResponse = {
  orderNumber: string;
  createdAt: string;
  customer: { name: string; email: string; phone: string };
  note: string | null;
  items: OrderLine[];
  subtotal: number;
  total: number;
  currency: string;
  status: string;
};