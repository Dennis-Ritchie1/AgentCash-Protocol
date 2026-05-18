export interface Merchant {
  address: string;
  name: string;
  location: string;
  lat: number;
  lng: number;
  distance_km: number;
  rate_mxn_per_usdc: number;
  tier: "Semilla" | "Raiz" | "Maestro";
  available: boolean;
  completion_rate: number;
  total_trades: number;
}

export const MERCHANTS: Merchant[] = [
  {
    address: "GBQINHLR3M7NZAPQY7EJ3TWOE22R57LMFDVEMOK3C3X7ZIBFWHVQQP3A",
    name: "Farmacia Guadalupe",
    location: "Orizaba 45, Roma Norte, CDMX",
    lat: 19.4195, lng: -99.1617,
    distance_km: 0.3,
    rate_mxn_per_usdc: 17.2,
    tier: "Maestro",
    available: true,
    completion_rate: 0.98,
    total_trades: 312,
  },
  {
    address: "GCXYZ1234567890ABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890ABCDE",
    name: "Tienda Don Memo",
    location: "Sonora 12, Condesa, CDMX",
    lat: 19.4128, lng: -99.1731,
    distance_km: 0.8,
    rate_mxn_per_usdc: 17.0,
    tier: "Raiz",
    available: true,
    completion_rate: 0.94,
    total_trades: 87,
  },
  {
    address: "GDABC9876543210ZYXWVUTSRQPONMLKJIHGFEDCBA9876543210ZYXW",
    name: "Papelería El Sol",
    location: "Álvaro Obregón 88, Roma Sur, CDMX",
    lat: 19.4102, lng: -99.1598,
    distance_km: 1.2,
    rate_mxn_per_usdc: 16.8,
    tier: "Semilla",
    available: false,
    completion_rate: 0.89,
    total_trades: 23,
  },
  {
    address: "GEDEF1111222233334444555566667777888899990000AAAABBBBCCCC",
    name: "Taquería Los Compadres",
    location: "Insurgentes Sur 200, CDMX",
    lat: 19.4055, lng: -99.1712,
    distance_km: 1.9,
    rate_mxn_per_usdc: 17.1,
    tier: "Raiz",
    available: true,
    completion_rate: 0.96,
    total_trades: 145,
  },
];
