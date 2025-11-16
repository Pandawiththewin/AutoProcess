import { Product } from "./types";

// Tiny in-memory "multi-store" catalog to simulate online search.
// In a real deployment, you'd replace this with calls to Amazon/eBay/Walmart/etc.
export const CATALOG: Product[] = [
  {
    id: "amz-airpods-pro-1",
    name: "Apple AirPods Pro (2nd Generation)",
    store: "Amazon",
    price: 229.0,
    rating: 4.8,
    url: "https://www.amazon.com/"
  },
  {
    id: "wmt-airpods-pro-1",
    name: "Apple AirPods Pro Wireless Earbuds",
    store: "Walmart",
    price: 219.0,
    rating: 4.5,
    url: "https://www.walmart.com/"
  },
  {
    id: "bb-airpods-pro-1",
    name: "Apple - AirPods Pro (with MagSafe)",
    store: "BestBuy",
    price: 235.0,
    rating: 4.7,
    url: "https://www.bestbuy.com/"
  },
  {
    id: "amz-logitech-mx-1",
    name: "Logitech MX Master 3S Wireless Mouse",
    store: "Amazon",
    price: 99.99,
    rating: 4.9,
    url: "https://www.amazon.com/"
  },
  {
    id: "wmt-logitech-mx-1",
    name: "Logitech MX Master 3 Advanced Mouse",
    store: "Walmart",
    price: 94.99,
    rating: 4.6,
    url: "https://www.walmart.com/"
  },
  {
    id: "bb-logitech-mx-1",
    name: "Logitech - MX Master 3S",
    store: "BestBuy",
    price: 109.99,
    rating: 4.8,
    url: "https://www.bestbuy.com/"
  },
  {
    id: "amz-anker-charger-1",
    name: "Anker 737 GaNPrime Charger, 120W",
    store: "Amazon",
    price: 89.99,
    rating: 4.7,
    url: "https://www.amazon.com/"
  },
  {
    id: "wmt-anker-charger-1",
    name: "Anker USB-C Fast Charger 100W",
    store: "Walmart",
    price: 79.99,
    rating: 4.4,
    url: "https://www.walmart.com/"
  },
  {
    id: "bb-anker-charger-1",
    name: "Anker - 100W USB-C Charger",
    store: "BestBuy",
    price: 84.99,
    rating: 4.5,
    url: "https://www.bestbuy.com/"
  }
];

export function searchCatalog(query: string): Product[] {
  const q = query.toLowerCase().trim();
  if (!q) return [];
  return CATALOG.filter((item) => item.name.toLowerCase().includes(q));
}
