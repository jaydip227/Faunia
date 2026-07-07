import { VetDoctor, VetHospital, ShopItem } from "./types";

export const VET_DOCTORS: VetDoctor[] = [
  {
    id: "vet-1",
    name: "Dr. Angela Foster, DVM",
    specialty: "Small Animal Specialist & Feline Behavior",
    experience: "12 years",
    rating: 4.9,
    reviewsCount: 184,
    fee: 45,
    availableDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    slots: ["09:00 AM", "10:30 AM", "11:00 AM", "02:00 PM", "03:30 PM", "04:00 PM"],
    imageUrl: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=300",
    phone: "+1 (555) 012-4499"
  },
  {
    id: "vet-2",
    name: "Dr. Marcus Vance, DVM",
    specialty: "Canine Orthopedics & Senior Pet Care",
    experience: "15 years",
    rating: 4.8,
    reviewsCount: 215,
    fee: 50,
    availableDays: ["Tue", "Wed", "Thu", "Fri", "Sat"],
    slots: ["10:00 AM", "11:30 AM", "01:30 PM", "03:00 PM", "05:00 PM"],
    imageUrl: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=300",
    phone: "+1 (555) 019-3388"
  },
  {
    id: "vet-3",
    name: "Dr. Evelyn Chen",
    specialty: "Avian, Exotic, and Pocket Pets Specialist",
    experience: "8 years",
    rating: 5.0,
    reviewsCount: 92,
    fee: 40,
    availableDays: ["Mon", "Wed", "Fri"],
    slots: ["09:30 AM", "11:00 AM", "02:30 PM", "04:30 PM"],
    imageUrl: "https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=300",
    phone: "+1 (555) 014-7711"
  }
];

export const VET_HOSPITALS: VetHospital[] = [
  {
    id: "hosp-1",
    name: "Oakridge Emergency Veterinary Clinic",
    address: "419 Oakridge Pkwy, Sector 4",
    distance: "1.2 miles",
    rating: 4.7,
    phone: "+1 (555) 011-9900",
    hours: "Open 24/7 (Emergency Service)",
    isPaid: true,
    priceLevel: "$$$",
    imageUrl: "https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&q=80&w=400"
  },
  {
    id: "hosp-2",
    name: "Paws & Claws Specialty Animal Hospital",
    address: "882 Broadview Blvd, Sector 9",
    distance: "2.8 miles",
    rating: 4.9,
    phone: "+1 (555) 018-8822",
    hours: "08:00 AM - 10:00 PM (Everyday)",
    isPaid: true,
    priceLevel: "$$",
    imageUrl: "https://images.unsplash.com/photo-1581594693702-fbdc51b2763b?auto=format&fit=crop&q=80&w=400"
  },
  {
    id: "hosp-3",
    name: "Prestige Pet Medical Center",
    address: "105 Silver Spring Rd, Downtown",
    distance: "4.5 miles",
    rating: 4.6,
    phone: "+1 (555) 013-1155",
    hours: "09:00 AM - 07:00 PM (Mon-Sat)",
    isPaid: true,
    priceLevel: "$$$$",
    imageUrl: "https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?auto=format&fit=crop&q=80&w=400"
  }
];

export const SHOP_ITEMS: ShopItem[] = [
  // Food category
  {
    id: "shop-1",
    name: "Premium Salmon & Sweet Potato Kibble (12 lb)",
    category: "food",
    price: 38.99,
    rating: 4.8,
    description: "Grain-free natural dog food formulated with real salmon, sweet potatoes, and prebiotic fiber for high digestibility.",
    imageUrl: "https://images.unsplash.com/photo-1589924691995-400dc9ecc119?auto=format&fit=crop&q=80&w=300",
    stock: 25
  },
  {
    id: "shop-2",
    name: "Gourmet Ocean Fish Wet Cat Food (24-pack)",
    category: "food",
    price: 24.50,
    rating: 4.9,
    description: "Delectable shredded cuts of tuna, salmon, and mackerel in savory gravy. Packed with protein and taurine.",
    imageUrl: "https://images.unsplash.com/photo-1608454504242-a42227869491?auto=format&fit=crop&q=80&w=300",
    stock: 40
  },
  {
    id: "shop-3",
    name: "All-Natural Organic Roasted Beef Jerky Treats",
    category: "food",
    price: 12.99,
    rating: 4.7,
    description: "Single-ingredient grass-fed beef jerky. No fillers, preservatives, or artificial flavorings. Loved by all dogs!",
    imageUrl: "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&q=80&w=300",
    stock: 50
  },

  // Litter category
  {
    id: "shop-4",
    name: "Eco-Friendly Premium Pine Wood Clumping Litter (10 lb)",
    category: "litter",
    price: 18.99,
    rating: 4.6,
    description: "Fast-clumping, biodegradable pine dust. Superior natural odor control with a gentle fresh pine scent.",
    imageUrl: "https://images.unsplash.com/photo-1548767797-d8c844163c4c?auto=format&fit=crop&q=80&w=300",
    stock: 18
  },
  {
    id: "shop-5",
    name: "Ultra Odor Shield Multi-Cat Clay Litter (20 lb)",
    category: "litter",
    price: 21.99,
    rating: 4.5,
    description: "Formulated with activated charcoal to trap lock-in odors instantly. Low dust formula keeps paw prints clean.",
    imageUrl: "https://images.unsplash.com/photo-1535268647977-a403b69fc756?auto=format&fit=crop&q=80&w=300",
    stock: 15
  },

  // Accessories category
  {
    id: "shop-6",
    name: "Ergonomic Reflective Dog Harness & Leash Set",
    category: "accessories",
    price: 29.99,
    rating: 4.8,
    description: "No-pull chest harness with padded air-mesh lining. Includes 5-foot durable leash with reflective stitching.",
    imageUrl: "https://images.unsplash.com/photo-1576201836106-db1758fd1c97?auto=format&fit=crop&q=80&w=300",
    stock: 12
  },
  {
    id: "shop-7",
    name: "Comfort Foam Orthopedic Pet Bed (Large)",
    category: "accessories",
    price: 45.00,
    rating: 4.9,
    description: "Medical-grade orthopedic egg-crate foam to support hips and joints. Ultra-soft removable plush cover.",
    imageUrl: "https://images.unsplash.com/photo-1541599540903-216a46ca1bf0?auto=format&fit=crop&q=80&w=300",
    stock: 8
  },

  // Toys category
  {
    id: "shop-8",
    name: "Interactive Wobble Treat-Dispenser Toy",
    category: "toys",
    price: 14.99,
    rating: 4.7,
    description: "Keeps dogs mentally stimulated and physically active. Slowly dispenses treats as they nudge and roll the wobble toy.",
    imageUrl: "https://images.unsplash.com/photo-1576201836106-db1758fd1c97?auto=format&fit=crop&q=80&w=300",
    stock: 30
  },
  {
    id: "shop-9",
    name: "Automatic Rolling Feather Laser Toy for Cats",
    category: "toys",
    price: 19.99,
    rating: 4.6,
    description: "360-degree self-rotating ball with attachable feathers and safe laser light. Automatically turns off after 15 mins.",
    imageUrl: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=300",
    stock: 22
  }
];
