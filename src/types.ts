export type ProductCategory =
  | 'Lighting'
  | 'Security Cameras'
  | 'Solar & Power'
  | 'Accessories';

export interface HeroCallout {
  label: string;
  x: number;
  y: number;
}

export interface Product {
  id: number;
  name: string;
  category: ProductCategory;
  price: number | null;
  description: string;
  image: string;
  inStock?: boolean;
  featured?: boolean;
  hidden?: boolean;
  highlights?: string[];
  callouts?: HeroCallout[];
}

export interface CartItem {
  product: Product;
  quantity: number;
}
