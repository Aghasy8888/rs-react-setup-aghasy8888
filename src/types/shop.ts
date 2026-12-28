export interface Product {
  readonly id: number;
  readonly title: string;
  readonly price: number;
  readonly image: string;
}

export interface CartItem extends Product {
  readonly quantity: number;
}

export interface CartState {
  readonly items: readonly CartItem[];
}
