export interface Pet {
  id: string;
  name: string;
  age: string;
  vaccinationStatus: string;
  favoriteFood: string;
  tricks: string; // also represents fun facts
  contactName: string;
  contactPhone: string;
  contactEmail?: string;
  imageUrl: string; // can be data:image or http url
}

export interface IdentifyResult {
  success: boolean;
  match: Pet | null;
  confidence: number;
  reasoning: string;
  isApiKeyMissing?: boolean;
  error?: string;
}

export interface VetDoctor {
  id: string;
  name: string;
  specialty: string;
  experience: string;
  rating: number;
  reviewsCount: number;
  fee: number;
  availableDays: string[];
  slots: string[];
  imageUrl: string;
  phone: string;
}

export interface VetHospital {
  id: string;
  name: string;
  address: string;
  distance: string;
  rating: number;
  phone: string;
  hours: string;
  isPaid: boolean;
  priceLevel: string;
  imageUrl: string;
}

export interface ShopItem {
  id: string;
  name: string;
  category: "food" | "litter" | "accessories" | "toys";
  price: number;
  rating: number;
  description: string;
  imageUrl: string;
  stock: number;
}

export interface CartItem {
  item: ShopItem;
  quantity: number;
}

