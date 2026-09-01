export interface Product {
  slug: string;
  name: string;
  price: number;
  currency: string;
  description: string;
  category: string;
  inStock: boolean;
}

export interface CartLine {
  slug: string;
  quantity: number;
}
