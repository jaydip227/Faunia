import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Camera,
  Upload,
  ShieldCheck,
  Heart,
  Phone,
  Mail,
  AlertTriangle,
  PlusCircle,
  BookOpen,
  Search,
  Trash2,
  Loader2,
  Sparkles,
  X,
  User,
  Check,
  Bone,
  ArrowRight,
  RefreshCw,
  Eye,
  CameraOff,
  ShoppingBag,
  Stethoscope,
  Calendar,
  MapPin,
  Map,
  BadgeAlert,
  Sparkle,
  Plus,
  Minus,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { Pet, IdentifyResult, VetDoctor, VetHospital, ShopItem, CartItem } from "./types";
import { VET_DOCTORS, VET_HOSPITALS, SHOP_ITEMS } from "./data";

export default function App() {
  // Navigation tabs: lost, register, vet, shop
  const [activeTab, setActiveTab] = useState<"lost" | "register" | "vet" | "shop">("lost");

  // Sub-tabs for Lost Tab
  const [lostSubTab, setLostSubTab] = useState<"scan" | "directory">("scan");

  // Pet Directory State
  const [pets, setPets] = useState<Pet[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoadingPets, setIsLoadingPets] = useState(false);
  const [selectedPet, setSelectedPet] = useState<Pet | null>(null);

  // Scan/Identify State
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<IdentifyResult | null>(null);
  const [isApiKeyMissing, setIsApiKeyMissing] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);

  // Registration Form State
  const [formName, setFormName] = useState("");
  const [formAge, setFormAge] = useState("");
  const [formVaccination, setFormVaccination] = useState("Fully Vaccinated");
  const [formCustomVaccination, setFormCustomVaccination] = useState("");
  const [formFavoriteFood, setFormFavoriteFood] = useState("");
  const [formTricks, setFormTricks] = useState("");
  const [formContactName, setFormContactName] = useState("");
  const [formContactPhone, setFormContactPhone] = useState("");
  const [formContactEmail, setFormContactEmail] = useState("");
  const [formImage, setFormImage] = useState<string | null>(null);
  const [isRegistering, setIsRegistering] = useState(false);
  const [registerSuccess, setRegisterSuccess] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Veterinary Facilities State
  const [selectedDoctor, setSelectedDoctor] = useState<VetDoctor | null>(null);
  const [bookingDate, setBookingDate] = useState("");
  const [bookingTime, setBookingTime] = useState("");
  const [bookingPetName, setBookingPetName] = useState("");
  const [bookingReason, setBookingReason] = useState("");
  const [isBookingConfirmed, setIsBookingConfirmed] = useState(false);
  const [vetAlert, setVetAlert] = useState<string | null>(null);

  // Shop state
  const [shopCategory, setShopCategory] = useState<"all" | "food" | "litter" | "accessories" | "toys">("all");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutSuccess, setIsCheckoutSuccess] = useState(false);
  const [checkoutName, setCheckoutName] = useState("");
  const [checkoutPhone, setCheckoutPhone] = useState("");
  const [checkoutAddress, setCheckoutAddress] = useState("");

  // Refs for camera stream
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Load pets on startup
  const fetchPets = async () => {
    setIsLoadingPets(true);
    try {
      const res = await fetch("/api/pets");
      const data = await res.json();
      if (data.success) {
        setPets(data.pets);
      }
    } catch (err) {
      console.error("Error loading pets:", err);
    } finally {
      setIsLoadingPets(false);
    }
  };

  useEffect(() => {
    fetchPets();
  }, []);

  // -----------------------------------------------------------------------------
  // Camera Handlers
  // -----------------------------------------------------------------------------
  const startCamera = async () => {
    setScanError(null);
    setCapturedImage(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" }
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      streamRef.current = stream;
      setIsCameraActive(true);
    } catch (err: any) {
      console.error("Camera access error:", err);
      setScanError("Could not access your camera. Please allow camera permissions or upload a pet photo directly.");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext("2d");
      if (context) {
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg");
        setCapturedImage(dataUrl);
        stopCamera();
      }
    }
  };

  // Image Upload handler (Base64)
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, type: "scan" | "register") => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          if (type === "scan") {
            setCapturedImage(reader.result);
            setScanResult(null);
            setScanError(null);
          } else {
            setFormImage(reader.result);
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Drag and drop handlers
  const [isDragOver, setIsDragOver] = useState(false);
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };
  const handleDragLeave = () => {
    setIsDragOver(false);
  };
  const handleDrop = (e: React.DragEvent, type: "scan" | "register") => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          if (type === "scan") {
            setCapturedImage(reader.result);
            setScanResult(null);
            setScanError(null);
          } else {
            setFormImage(reader.result);
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // -----------------------------------------------------------------------------
  // API Call Handlers
  // -----------------------------------------------------------------------------

  // 1. Scan and Match Pet
  const handleIdentifyPet = async () => {
    if (!capturedImage) return;

    setIsScanning(true);
    setScanResult(null);
    setScanError(null);
    setIsApiKeyMissing(false);

    try {
      const res = await fetch("/api/identify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: capturedImage })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        if (data.isApiKeyMissing) {
          setIsApiKeyMissing(true);
        }
        setScanError(data.error || "An error occurred during visual matching.");
      } else {
        setScanResult(data);
      }
    } catch (err: any) {
      console.error("Scan error:", err);
      setScanError("Failed to reach the visual identification server. Check your connection.");
    } finally {
      setIsScanning(false);
    }
  };

  // Mock scan fallback when API key is missing
  const handleMockIdentify = () => {
    if (pets.length === 0) {
      setScanError("No registered pets in database to simulate search. Please register a pet first!");
      return;
    }
    setIsScanning(true);
    setScanResult(null);
    setScanError(null);

    setTimeout(() => {
      const randomIndex = Math.floor(Math.random() * pets.length);
      const matchedPet = pets[randomIndex];
      setScanResult({
        success: true,
        match: matchedPet,
        confidence: 96,
        reasoning: `(Simulated AI Matching) The image you scanned has matching physical markers of ${matchedPet.name}. The fur texture, head size, and ear posture correspond beautifully with the profile in our system. Reconnection coordinates have been generated.`
      });
      setIsScanning(false);
    }, 2000);
  };

  // 2. Submit Register Pet
  const handleRegisterPet = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const finalVaccination = formVaccination === "Custom" ? formCustomVaccination : formVaccination;

    if (!formName.trim()) {
      setFormError("Pet Name is required.");
      return;
    }
    if (!formContactName.trim()) {
      setFormError("Guardian Name is required.");
      return;
    }
    if (!formContactPhone.trim()) {
      setFormError("Guardian Phone number is required.");
      return;
    }
    if (!formImage) {
      setFormError("Please provide a photo of your pet to enable matching.");
      return;
    }

    setIsRegistering(true);

    try {
      const res = await fetch("/api/pets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formName,
          age: formAge,
          vaccinationStatus: finalVaccination,
          favoriteFood: formFavoriteFood,
          tricks: formTricks,
          contactName: formContactName,
          contactPhone: formContactPhone,
          contactEmail: formContactEmail,
          imageUrl: formImage
        })
      });

      const data = await res.json();
      if (data.success) {
        setRegisterSuccess(true);
        // Clear form
        setFormName("");
        setFormAge("");
        setFormVaccination("Fully Vaccinated");
        setFormCustomVaccination("");
        setFormFavoriteFood("");
        setFormTricks("");
        setFormContactName("");
        setFormContactPhone("");
        setFormContactEmail("");
        setFormImage(null);
        // Reload list
        fetchPets();
      } else {
        setFormError(data.error || "Failed to register pet.");
      }
    } catch (err) {
      console.error("Register error:", err);
      setFormError("Error registering pet. Please try again.");
    } finally {
      setIsRegistering(false);
    }
  };

  // Delete registered pet
  const handleDeletePet = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Are you sure this pet is safe/reunited and you want to remove them from the registry?")) {
      return;
    }

    try {
      const res = await fetch(`/api/pets/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        setPets(pets.filter((p) => p.id !== id));
        if (selectedPet?.id === id) {
          setSelectedPet(null);
        }
      }
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  // -----------------------------------------------------------------------------
  // Vet Scheduling Handlers
  // -----------------------------------------------------------------------------
  const handleOpenBooking = (doc: VetDoctor) => {
    setSelectedDoctor(doc);
    setIsBookingConfirmed(false);
    setBookingDate("");
    setBookingTime("");
    setBookingPetName("");
    setBookingReason("");
  };

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingDate || !bookingTime || !bookingPetName) {
      alert("Please fill in the Pet Name, Date, and Time slots.");
      return;
    }
    setIsBookingConfirmed(true);
  };

  const handleCallVetHotline = (phone: string, name: string) => {
    setVetAlert(`Direct Call Initiated! Connecting you to ${name} at ${phone}...`);
    setTimeout(() => {
      setVetAlert(null);
    }, 5000);
  };

  // -----------------------------------------------------------------------------
  // Shop Handlers
  // -----------------------------------------------------------------------------
  const handleAddToCart = (item: ShopItem) => {
    const existing = cart.find((c) => c.item.id === item.id);
    if (existing) {
      setCart(
        cart.map((c) =>
          c.item.id === item.id ? { ...c, quantity: c.quantity + 1 } : c
        )
      );
    } else {
      setCart([...cart, { item, quantity: 1 }]);
    }
  };

  const handleUpdateQuantity = (itemId: string, amount: number) => {
    const existing = cart.find((c) => c.item.id === itemId);
    if (!existing) return;

    const newQty = existing.quantity + amount;
    if (newQty <= 0) {
      setCart(cart.filter((c) => c.item.id !== itemId));
    } else {
      setCart(
        cart.map((c) =>
          c.item.id === itemId ? { ...c, quantity: newQty } : c
        )
      );
    }
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutName || !checkoutPhone || !checkoutAddress) {
      alert("Please enter your Delivery Details to complete your order.");
      return;
    }
    setIsCheckoutSuccess(true);
  };

  const handleClearCart = () => {
    setCart([]);
    setIsCheckoutSuccess(false);
    setIsCartOpen(false);
    setCheckoutName("");
    setCheckoutPhone("");
    setCheckoutAddress("");
  };

  const cartTotal = cart.reduce((total, c) => total + c.item.price * c.quantity, 0);
  const cartItemCount = cart.reduce((count, c) => count + c.quantity, 0);

  // Filter shop items
  const filteredShopItems = SHOP_ITEMS.filter(
    (item) => shopCategory === "all" || item.category === shopCategory
  );

  // Search local directory
  const filteredPets = pets.filter((pet) => {
    const query = searchQuery.toLowerCase();
    return (
      pet.name.toLowerCase().includes(query) ||
      pet.tricks.toLowerCase().includes(query) ||
      pet.favoriteFood.toLowerCase().includes(query)
    );
  });

  return (
    <div className="min-h-screen bg-rose-50/30 text-slate-900 selection:bg-rose-400 selection:text-white pb-20">
      {/* -----------------------------------------------------------------------------
          Friendly, Welcoming Header
         ----------------------------------------------------------------------------- */}
      <header className="bg-white/85 backdrop-blur-md sticky top-0 z-40 border-b border-rose-100/60 py-4 px-4 md:px-8 shadow-sm">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Logo Brand Title */}
          <div className="flex items-center gap-2.5">
            <div className="bg-gradient-to-tr from-rose-400 via-pink-400 to-amber-300 p-2.5 rounded-2xl shadow-md text-white flex items-center justify-center animate-bounce-slow">
              <Heart className="w-6 h-6 fill-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-2xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500 font-sans">
                  faunia
                </h1>
                <span className="text-[9px] font-bold tracking-wider text-rose-500 bg-rose-50 px-2 py-0.5 rounded-full uppercase">
                  v2.0 Welcoming Edition
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium">
                Scanning Lost Pets • Booking Vets • Shopping Treats
              </p>
            </div>
          </div>

          {/* Main Round Navigation Tabs */}
          <div className="flex bg-slate-100/90 p-1 rounded-2xl border border-slate-200/60 shadow-inner flex-wrap justify-center gap-1">
            <button
              onClick={() => {
                setActiveTab("lost");
                stopCamera();
              }}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 ${
                activeTab === "lost"
                  ? "bg-gradient-to-r from-rose-400 to-pink-500 text-white shadow-md shadow-rose-400/20"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
              }`}
            >
              <BadgeAlert className="w-3.5 h-3.5" />
              Lost Pets
            </button>
            <button
              onClick={() => {
                setActiveTab("register");
                stopCamera();
                setRegisterSuccess(false);
              }}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 ${
                activeTab === "register"
                  ? "bg-gradient-to-r from-teal-400 to-emerald-500 text-white shadow-md shadow-teal-400/20"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
              }`}
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Register Your Pet
            </button>
            <button
              onClick={() => {
                setActiveTab("vet");
                stopCamera();
              }}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 ${
                activeTab === "vet"
                  ? "bg-gradient-to-r from-blue-400 to-indigo-500 text-white shadow-md shadow-blue-400/20"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
              }`}
            >
              <Stethoscope className="w-3.5 h-3.5" />
              Vet Facilities
            </button>
            <button
              onClick={() => {
                setActiveTab("shop");
                stopCamera();
              }}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 ${
                activeTab === "shop"
                  ? "bg-gradient-to-r from-amber-400 to-orange-500 text-white shadow-md shadow-amber-400/20"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Shop
              {cartItemCount > 0 && (
                <span className="bg-white text-orange-600 text-[10px] font-black h-4 px-1.5 min-w-4 rounded-full flex items-center justify-center animate-pulse">
                  {cartItemCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Vet facility alert popup */}
      {vetAlert && (
        <div className="fixed top-20 right-4 z-50 max-w-sm bg-slate-900 text-emerald-400 border border-emerald-500/30 p-4 rounded-2xl shadow-xl flex items-center gap-3 animate-slide-in">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <p className="text-xs font-medium text-slate-100">{vetAlert}</p>
        </div>
      )}

      {/* -----------------------------------------------------------------------------
          Main Content Stage
         ----------------------------------------------------------------------------- */}
      <main className="max-w-6xl mx-auto px-4 md:px-8 mt-6">
        <AnimatePresence mode="wait">

          {/* -----------------------------------------------------------------------------
              TAB: LOST PETS (Includes Visual Scanner & Directory Search)
             ----------------------------------------------------------------------------- */}
          {activeTab === "lost" && (
            <motion.div
              key="lost"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              {/* Lost Pet Sub-navigation switcher */}
              <div className="flex justify-center mb-4">
                <div className="flex bg-rose-50/80 p-1.5 rounded-2xl border border-rose-100 shadow-sm gap-2">
                  <button
                    onClick={() => setLostSubTab("scan")}
                    className={`flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      lostSubTab === "scan"
                        ? "bg-white text-rose-500 shadow-sm"
                        : "text-rose-700/70 hover:text-rose-700"
                    }`}
                  >
                    <Camera className="w-3.5 h-3.5" />
                    Scan Spotted Pet
                  </button>
                  <button
                    onClick={() => setLostSubTab("directory")}
                    className={`flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      lostSubTab === "directory"
                        ? "bg-white text-rose-500 shadow-sm"
                        : "text-rose-700/70 hover:text-rose-700"
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    Pet Directory ({pets.length})
                  </button>
                </div>
              </div>

              {/* Sub-tab 1: SCAN */}
              {lostSubTab === "scan" && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  
                  {/* Left Column: Cam and capture */}
                  <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-rose-100 shadow-md relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-rose-50 rounded-bl-full -z-0 opacity-40" />
                    
                    <div className="mb-4 relative z-10">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-rose-400 animate-pulse" />
                        <h2 className="text-lg font-extrabold text-slate-800">
                          Spotted a Lost Animal?
                        </h2>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        Use Gemini AI matching to instantly compare your photo with registered local pet records in the community.
                      </p>
                    </div>

                    {/* Camera Capture Screen (Playful frame) */}
                    <div className="relative rounded-3xl bg-slate-900 aspect-[4/3] overflow-hidden border-4 border-slate-100 flex flex-col items-center justify-center shadow-inner">
                      {isCameraActive && (
                        <video
                          ref={videoRef}
                          className="absolute inset-0 w-full h-full object-cover"
                          playsInline
                          muted
                        />
                      )}

                      <canvas ref={canvasRef} className="hidden" />

                      {capturedImage && (
                        <div className="absolute inset-0 w-full h-full">
                          <img
                            src={capturedImage}
                            alt="Spotted Pet preview"
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                          {isScanning && (
                            <div className="absolute left-0 right-0 h-1 bg-gradient-to-r from-rose-400 via-pink-400 to-amber-300 shadow-md shadow-rose-400/50 scanning-line" />
                          )}
                        </div>
                      )}

                      {!isCameraActive && !capturedImage && (
                        <div
                          onDragOver={handleDragOver}
                          onDragLeave={handleDragLeave}
                          onDrop={(e) => handleDrop(e, "scan")}
                          className={`absolute inset-0 flex flex-col items-center justify-center p-6 text-center transition-all ${
                            isDragOver ? "bg-rose-900/10 border-4 border-dashed border-rose-400" : ""
                          }`}
                        >
                          <div className="w-16 h-16 bg-rose-50 text-rose-400 rounded-3xl flex items-center justify-center mb-4 border border-rose-100/60 shadow-sm">
                            <Camera className="w-8 h-8" />
                          </div>
                          <p className="text-xs font-bold text-slate-300">
                            Snap or drag a picture of the spotted pet
                          </p>
                          <p className="text-[10px] text-slate-500 mt-1">
                            Supports local community pet identification
                          </p>

                          <div className="mt-6 flex flex-wrap gap-2.5 justify-center">
                            <button
                              onClick={startCamera}
                              className="px-4 py-2 bg-gradient-to-r from-rose-400 to-pink-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-rose-400/20 hover:scale-[1.02] transition-all"
                            >
                              <Camera className="w-4 h-4" />
                              Start Camera
                            </button>
                            <label className="px-4 py-2 bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:scale-[1.02] transition-all">
                              <Upload className="w-4 h-4 text-rose-300" />
                              Upload Image
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => handleImageUpload(e, "scan")}
                              />
                            </label>
                          </div>
                        </div>
                      )}

                      {/* Snap actions while live */}
                      {isCameraActive && (
                        <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-3 px-4 z-10">
                          <button
                            onClick={capturePhoto}
                            className="px-5 py-2.5 bg-gradient-to-r from-rose-400 to-pink-500 text-white rounded-full text-xs font-black flex items-center gap-2 shadow-lg shadow-rose-500/30 hover:scale-105 active:scale-95 transition-all"
                          >
                            <Camera className="w-4 h-4" />
                            Snap Photo
                          </button>
                          <button
                            onClick={stopCamera}
                            className="px-4 py-2.5 bg-slate-850 border border-slate-700 text-slate-300 rounded-full text-xs font-bold hover:bg-slate-800"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Loaded Actions */}
                    {capturedImage && !isScanning && (
                      <div className="mt-5 flex items-center justify-between gap-4 flex-wrap">
                        <div className="flex gap-2">
                          <button
                            onClick={startCamera}
                            className="p-2.5 bg-rose-50 hover:bg-rose-100 text-rose-500 rounded-xl transition-all"
                            title="Open Camera"
                          >
                            <RefreshCw className="w-4.5 h-4.5" />
                          </button>
                          <label className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all">
                            <Upload className="w-4 h-4 text-slate-500" />
                            Upload Another
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => handleImageUpload(e, "scan")}
                            />
                          </label>
                        </div>

                        <button
                          onClick={handleIdentifyPet}
                          className="px-6 py-2.5 bg-gradient-to-r from-rose-400 via-pink-400 to-amber-300 hover:opacity-95 text-white rounded-xl text-xs font-black flex items-center gap-2 shadow-md shadow-pink-400/20 hover:translate-y-[-1px] transition-all"
                        >
                          <Sparkles className="w-4 h-4" />
                          Compare & Search
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Right Column: Scan analysis results */}
                  <div className="lg:col-span-5 flex flex-col gap-6">
                    {/* Welcome guide when empty */}
                    {!isScanning && !scanResult && !scanError && (
                      <div className="bg-white p-6 rounded-3xl border border-rose-100 shadow-md text-center py-10">
                        <div className="w-14 h-14 bg-rose-50 text-rose-400 rounded-full flex items-center justify-center mx-auto mb-4 border border-rose-100 shadow-inner">
                          <Eye className="w-6 h-6 animate-pulse" />
                        </div>
                        <h3 className="font-extrabold text-slate-700 text-sm">Scanner Ready</h3>
                        <p className="text-xs text-slate-500 mt-2 leading-relaxed max-w-xs mx-auto">
                          Upload or snap a photograph of the pet. The model will analyze physical traits to match they are registered in the local community list.
                        </p>
                      </div>
                    )}

                    {/* Loader */}
                    {isScanning && (
                      <div className="bg-white p-6 rounded-3xl border border-rose-100 shadow-md flex flex-col items-center justify-center text-center py-16">
                        <Loader2 className="w-12 h-12 text-rose-400 animate-spin mb-4" />
                        <h3 className="font-extrabold text-slate-800 text-sm animate-pulse">Analyzing Physical Patterns...</h3>
                        <p className="text-xs text-slate-400 mt-2 max-w-xs leading-relaxed">
                          Gemini is examining fur patterns, nose color, markings and facial structures.
                        </p>
                      </div>
                    )}

                    {/* API Key Missing Overlay helper */}
                    {scanError && isApiKeyMissing && (
                      <div className="bg-amber-50 border border-amber-200 p-6 rounded-3xl shadow-sm">
                        <div className="flex items-start gap-3">
                          <div className="bg-amber-100 text-amber-700 p-2 rounded-xl">
                            <AlertCircle className="w-5 h-5" />
                          </div>
                          <div>
                            <h4 className="font-extrabold text-amber-800 text-sm">Gemini Key Needed</h4>
                            <p className="text-xs text-amber-700 mt-1 leading-relaxed">
                              Real-time animal matching requires a Gemini Key in secrets.
                            </p>
                            <div className="mt-4 flex flex-col gap-2">
                              <button
                                onClick={handleMockIdentify}
                                className="w-full px-4 py-2.5 bg-gradient-to-r from-amber-400 to-orange-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-md"
                              >
                                <Sparkles className="w-4 h-4 text-amber-200" />
                                Run Simulated Match
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Direct Error case */}
                    {scanError && !isApiKeyMissing && (
                      <div className="bg-rose-50 border border-rose-100 p-6 rounded-3xl text-center">
                        <div className="w-10 h-10 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-3">
                          <AlertTriangle className="w-5 h-5" />
                        </div>
                        <h4 className="font-extrabold text-rose-800 text-xs">Scanning Offline</h4>
                        <p className="text-xs text-rose-600 mt-1 leading-relaxed">{scanError}</p>
                      </div>
                    )}

                    {/* Identified Match Results block */}
                    {scanResult && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="space-y-4"
                      >
                        {scanResult.match ? (
                          <div className="bg-gradient-to-r from-rose-400 to-pink-500 text-white p-5 rounded-3xl shadow-md relative overflow-hidden">
                            <div className="absolute right-0 top-0 translate-x-4 translate-y-[-4px] text-white/10 select-none">
                              <ShieldCheck className="w-28 h-28" />
                            </div>
                            <div className="relative z-10">
                              <span className="text-[10px] bg-white/25 px-2.5 py-0.5 rounded-full font-bold uppercase">
                                Match Verified • {scanResult.confidence}%
                              </span>
                              <h3 className="text-2xl font-black mt-2">
                                {scanResult.match.name} Found!
                              </h3>
                              <p className="text-xs text-rose-50 mt-1 leading-relaxed">
                                An active match has been made. Retrieve their health and direct contact information below.
                              </p>
                            </div>
                          </div>
                        ) : (
                          <div className="bg-white p-6 rounded-3xl border border-slate-200 text-center py-8">
                            <h4 className="font-extrabold text-slate-800 text-sm">No Matching Profile</h4>
                            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed max-w-xs mx-auto">
                              This animal might be new to the area. Try listing search query in Pet Directory or register a new card.
                            </p>
                          </div>
                        )}

                        {/* Analysis Reasoning */}
                        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
                          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 font-mono flex items-center gap-1">
                            <Sparkle className="w-3.5 h-3.5 text-rose-400" />
                            Visual Diagnostic
                          </h4>
                          <p className="text-xs text-slate-600 leading-relaxed font-sans">
                            {scanResult.reasoning}
                          </p>
                        </div>

                        {/* Pet profile card summary */}
                        {scanResult.match && (
                          <div className="bg-white rounded-3xl border border-rose-100/60 shadow-md overflow-hidden">
                            <div className="p-4 bg-rose-50/20 flex gap-4 border-b border-rose-50/50">
                              <img
                                src={scanResult.match.imageUrl}
                                alt={scanResult.match.name}
                                className="w-16 h-16 rounded-2xl object-cover border-2 border-white shadow-sm"
                                referrerPolicy="no-referrer"
                              />
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <h4 className="font-extrabold text-slate-800 text-base">
                                    {scanResult.match.name}
                                  </h4>
                                  <span className="text-[10px] bg-rose-50 text-rose-500 px-2 py-0.5 rounded-full font-bold">
                                    {scanResult.match.age}
                                  </span>
                                </div>
                                <p className="text-[11px] text-emerald-600 font-bold flex items-center gap-1 mt-0.5">
                                  <ShieldCheck className="w-3.5 h-3.5" />
                                  {scanResult.match.vaccinationStatus}
                                </p>
                              </div>
                            </div>

                            {/* Details list */}
                            <div className="p-4 space-y-3.5 border-b border-slate-100 text-xs">
                              <div>
                                <span className="text-[10px] uppercase font-bold text-slate-400 font-mono tracking-wider block mb-0.5">
                                  Favorite Food
                                </span>
                                <p className="text-slate-800 font-bold flex items-center gap-1">
                                  <Bone className="w-3.5 h-3.5 text-amber-500" />
                                  {scanResult.match.favoriteFood}
                                </p>
                              </div>
                              <div>
                                <span className="text-[10px] uppercase font-bold text-slate-400 font-mono tracking-wider block mb-0.5">
                                  Tricks & Fun Facts
                                </span>
                                <p className="text-slate-600 leading-relaxed bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                                  {scanResult.match.tricks}
                                </p>
                              </div>
                            </div>

                            {/* Call button actions */}
                            <div className="p-4 bg-slate-50/80">
                              <div className="flex items-center gap-2 mb-3">
                                <User className="w-4 h-4 text-slate-500" />
                                <div>
                                  <p className="text-[10px] uppercase font-bold text-slate-400 font-mono">Registered Guardian</p>
                                  <p className="text-xs font-extrabold text-slate-800">{scanResult.match.contactName}</p>
                                </div>
                              </div>

                              <div className="grid grid-cols-2 gap-3 mt-3">
                                <a
                                  href={`tel:${scanResult.match.contactPhone}`}
                                  className="px-4 py-2.5 bg-rose-400 hover:bg-rose-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-md shadow-rose-400/10"
                                >
                                  <Phone className="w-4 h-4" />
                                  Call Owner
                                </a>
                                {scanResult.match.contactEmail ? (
                                  <a
                                    href={`mailto:${scanResult.match.contactEmail}`}
                                    className="px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                                  >
                                    <Mail className="w-4 h-4 text-slate-500" />
                                    Email Owner
                                  </a>
                                ) : (
                                  <a
                                    href={`sms:${scanResult.match.contactPhone}`}
                                    className="px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                                  >
                                    <Mail className="w-4 h-4 text-slate-500" />
                                    SMS Text
                                  </a>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </div>
                </div>
              )}

              {/* Sub-tab 2: DIRECTORY */}
              {lostSubTab === "directory" && (
                <div className="space-y-6">
                  {/* Search and filter bar */}
                  <div className="bg-white p-4 rounded-3xl border border-rose-100 shadow-sm flex flex-col md:flex-row gap-3 items-center">
                    <div className="relative w-full">
                      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search local pet names, behaviors, food preferences, tricks or markings..."
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200/80 rounded-2xl text-xs outline-none focus:bg-white focus:border-rose-400 transition-all font-medium"
                      />
                    </div>
                    <button
                      onClick={fetchPets}
                      className="p-2.5 bg-rose-50 text-rose-500 hover:bg-rose-100 rounded-xl transition-all"
                      title="Refresh Registry"
                    >
                      <RefreshCw className="w-4 h-4" />
                    </button>
                  </div>

                  {isLoadingPets ? (
                    <div className="text-center py-16">
                      <Loader2 className="w-10 h-10 animate-spin text-rose-400 mx-auto mb-2" />
                      <p className="text-xs text-slate-500">Loading local registered animals...</p>
                    </div>
                  ) : filteredPets.length === 0 ? (
                    <div className="bg-white rounded-3xl border border-slate-150 p-12 text-center max-w-md mx-auto">
                      <BookOpen className="w-12 h-12 text-rose-300 mx-auto mb-3" />
                      <h4 className="font-extrabold text-slate-700 text-sm">No Register Matches</h4>
                      <p className="text-xs text-slate-400 mt-1">
                        Try modifying your query or register a new pet card to expand coverage.
                      </p>
                    </div>
                  ) : (
                    /* Directory Grid */
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {filteredPets.map((pet) => (
                        <motion.div
                          key={pet.id}
                          layoutId={`pet-card-${pet.id}`}
                          onClick={() => setSelectedPet(pet)}
                          className="bg-white rounded-3xl border border-slate-100/80 shadow-sm overflow-hidden hover:shadow-md cursor-pointer group transition-all"
                        >
                          <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                            <img
                              src={pet.imageUrl}
                              alt={pet.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
                              referrerPolicy="no-referrer"
                            />
                            <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-full text-[10px] font-bold text-rose-500 shadow-sm border border-rose-50/50">
                              {pet.age}
                            </div>
                            
                            {/* Delete utility */}
                            <button
                              onClick={(e) => handleDeletePet(pet.id, e)}
                              className="absolute bottom-2 right-2 p-1.5 bg-slate-900/70 hover:bg-slate-950 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all shadow-md"
                              title="Delete registration"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="p-4">
                            <div className="flex items-center justify-between">
                              <h3 className="font-extrabold text-slate-800 text-base">{pet.name}</h3>
                              <span className="text-[9px] bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-full font-bold">
                                {pet.vaccinationStatus}
                              </span>
                            </div>

                            <p className="text-xs text-slate-500 mt-2 line-clamp-2">
                              {pet.tricks}
                            </p>

                            <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs">
                              <div className="flex items-center gap-1 text-slate-600">
                                <User className="w-3.5 h-3.5 text-rose-400" />
                                <span className="font-bold text-slate-700">{pet.contactName}</span>
                              </div>
                              <span className="text-[10px] text-rose-500 font-bold flex items-center gap-0.5">
                                View Profile
                                <ArrowRight className="w-3 h-3" />
                              </span>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          )}

          {/* -----------------------------------------------------------------------------
              TAB: REGISTER YOUR PET
             ----------------------------------------------------------------------------- */}
          {activeTab === "register" && (
            <motion.div
              key="register"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="max-w-2xl mx-auto"
            >
              <div className="bg-white rounded-3xl border border-teal-100 shadow-md p-6 md:p-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-28 h-28 bg-teal-50 rounded-bl-full -z-0 opacity-40" />

                <div className="mb-6 pb-6 border-b border-slate-100 relative z-10">
                  <div className="flex items-center gap-2">
                    <PlusCircle className="w-5 h-5 text-teal-400 animate-spin-slow" />
                    <h2 className="text-lg font-black text-slate-800">
                      Register Your Pet
                    </h2>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Keep your local community updated. Add your pet's photo and traits so scanning neighbors can contact you instantly.
                  </p>
                </div>

                {registerSuccess ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-12"
                  >
                    <div className="w-16 h-16 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-100 shadow-inner">
                      <Check className="w-8 h-8" />
                    </div>
                    <h3 className="text-lg font-black text-slate-800">Successful Registration!</h3>
                    <p className="text-xs text-slate-500 mt-2 max-w-sm mx-auto leading-relaxed">
                      Your pet profile has been saved successfully in the neighborhood network.
                    </p>
                    <div className="mt-8 flex justify-center gap-3">
                      <button
                        onClick={() => setRegisterSuccess(false)}
                        className="px-5 py-2.5 bg-gradient-to-r from-teal-400 to-emerald-500 text-white rounded-xl text-xs font-bold shadow-md shadow-teal-400/10"
                      >
                        Register Another
                      </button>
                      <button
                        onClick={() => {
                          setActiveTab("lost");
                          setLostSubTab("directory");
                        }}
                        className="px-5 py-2.5 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-bold"
                      >
                        View Directory
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <form onSubmit={handleRegisterPet} className="space-y-6">
                    {formError && (
                      <div className="bg-rose-50 border border-rose-100 p-4 rounded-2xl flex items-start gap-2.5 text-xs text-rose-700">
                        <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                        <p>{formError}</p>
                      </div>
                    )}

                    {/* Image Selector frame */}
                    <div>
                      <span className="block text-[10px] font-bold text-slate-400 mb-2 font-mono uppercase tracking-wider">
                        Pet Photo <span className="text-rose-500">*</span>
                      </span>

                      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                        <div className="md:col-span-4 aspect-square bg-slate-50 rounded-2xl overflow-hidden border border-slate-200 flex items-center justify-center relative shadow-inner">
                          {formImage ? (
                            <img
                              src={formImage}
                              alt="New pet preview"
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <div className="text-center p-4 text-slate-400">
                              <Bone className="w-8 h-8 mx-auto mb-1 text-slate-300" />
                              <span className="text-[9px]">Awaiting Portrait</span>
                            </div>
                          )}

                          {formImage && (
                            <button
                              type="button"
                              onClick={() => setFormImage(null)}
                              className="absolute top-2 right-2 p-1.5 bg-slate-900/80 text-white rounded-full hover:bg-slate-950 transition-all"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        <div className="md:col-span-8 space-y-3">
                          <div
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={(e) => handleDrop(e, "register")}
                            className={`border-2 border-dashed rounded-2xl p-4 text-center cursor-pointer transition-all ${
                              isDragOver
                                ? "border-teal-500 bg-teal-50/50"
                                : "border-slate-200 hover:border-slate-300 bg-slate-50/50"
                            }`}
                          >
                            <label className="cursor-pointer">
                              <Upload className="w-6 h-6 text-slate-400 mx-auto mb-1.5" />
                              <p className="text-xs font-bold text-slate-700">Upload or drag photo here</p>
                              <p className="text-[9px] text-slate-400 mt-0.5">JPEG, PNG formats supported</p>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => handleImageUpload(e, "register")}
                              />
                            </label>
                          </div>

                          <div className="flex items-center gap-2 justify-center">
                            <span className="h-px bg-slate-250 w-10" />
                            <span className="text-[10px] text-slate-400 uppercase font-bold font-mono">or</span>
                            <span className="h-px bg-slate-250 w-10" />
                          </div>

                          <div className="flex justify-center">
                            {isCameraActive ? (
                              <div className="flex flex-col items-center gap-2">
                                <video
                                  ref={videoRef}
                                  className="w-48 h-36 object-cover rounded-xl border border-slate-300 shadow-sm"
                                  playsInline
                                  muted
                                />
                                <div className="flex gap-2">
                                  <button
                                    type="button"
                                    onClick={capturePhoto}
                                    className="px-3 py-1.5 bg-teal-500 text-white rounded-lg text-xs font-bold shadow-md shadow-teal-500/10"
                                  >
                                    Snap Image
                                  </button>
                                  <button
                                    type="button"
                                    onClick={stopCamera}
                                    className="px-3 py-1.5 bg-slate-100 text-slate-600 rounded-lg text-xs font-bold"
                                  >
                                    Close
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={startCamera}
                                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm"
                              >
                                <Camera className="w-4 h-4 text-teal-400" />
                                Snap with Device Camera
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Details input forms */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 mb-1.5 font-mono uppercase tracking-wider">
                          Pet Name <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={formName}
                          onChange={(e) => setFormName(e.target.value)}
                          placeholder="e.g. Max, Luna, Bobby"
                          className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs outline-none focus:bg-white focus:border-teal-400 transition-all font-medium"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 mb-1.5 font-mono uppercase tracking-wider">
                          Age
                        </label>
                        <input
                          type="text"
                          value={formAge}
                          onChange={(e) => setFormAge(e.target.value)}
                          placeholder="e.g. 2 years, 6 months"
                          className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs outline-none focus:bg-white focus:border-teal-400 transition-all font-medium"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 mb-1.5 font-mono uppercase tracking-wider">
                          Vaccination Status
                        </label>
                        <select
                          value={formVaccination}
                          onChange={(e) => setFormVaccination(e.target.value)}
                          className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs outline-none focus:bg-white focus:border-teal-400 transition-all font-bold text-slate-700"
                        >
                          <option value="Fully Vaccinated">Fully Vaccinated</option>
                          <option value="Up to Date">Up to Date</option>
                          <option value="Partially Vaccinated">Partially Vaccinated</option>
                          <option value="Not Vaccinated">Not Vaccinated</option>
                          <option value="Custom">Custom...</option>
                        </select>
                        {formVaccination === "Custom" && (
                          <input
                            type="text"
                            value={formCustomVaccination}
                            onChange={(e) => setFormCustomVaccination(e.target.value)}
                            placeholder="Specify custom vaccination details"
                            className="w-full mt-2 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:border-teal-400 outline-none font-medium"
                          />
                        )}
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 mb-1.5 font-mono uppercase tracking-wider">
                          Favourite Food
                        </label>
                        <input
                          type="text"
                          value={formFavoriteFood}
                          onChange={(e) => setFormFavoriteFood(e.target.value)}
                          placeholder="e.g. Chicken breast, Salmon treats"
                          className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs outline-none focus:bg-white focus:border-teal-400 transition-all font-medium"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 mb-1.5 font-mono uppercase tracking-wider">
                        Tricks / Fun Facts or Marking Notes
                      </label>
                      <textarea
                        value={formTricks}
                        onChange={(e) => setFormTricks(e.target.value)}
                        placeholder="Can shake hands, high-five. Loves squeaky toys. Has a white patch on their left chest..."
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs min-h-[80px] outline-none focus:bg-white focus:border-teal-400 transition-all font-medium"
                      />
                    </div>

                    {/* Guardian Info frame */}
                    <div className="bg-slate-50/70 p-5 rounded-3xl border border-slate-100">
                      <span className="block text-[10px] font-bold text-slate-400 mb-4 font-mono uppercase tracking-wider">
                        Guardian Contact Details (Direct Reunification)
                      </span>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-600 mb-1.5 font-medium">
                            Full Name <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="text"
                            value={formContactName}
                            onChange={(e) => setFormContactName(e.target.value)}
                            placeholder="Sarah Connor"
                            className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-teal-500/10 focus:border-teal-400 transition-all font-semibold text-slate-700"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-slate-600 mb-1.5 font-medium">
                            Phone Number <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="tel"
                            value={formContactPhone}
                            onChange={(e) => setFormContactPhone(e.target.value)}
                            placeholder="+1 (555) 019-2834"
                            className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-teal-500/10 focus:border-teal-400 transition-all font-semibold text-slate-700"
                            required
                          />
                        </div>
                      </div>

                      <div className="mt-4">
                        <label className="block text-[10px] font-bold text-slate-600 mb-1.5 font-medium">
                          Email Address
                        </label>
                        <input
                          type="email"
                          value={formContactEmail}
                          onChange={(e) => setFormContactEmail(e.target.value)}
                          placeholder="sarah.connor@example.com"
                          className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-teal-500/10 focus:border-teal-400 transition-all font-semibold text-slate-700"
                        />
                      </div>
                    </div>

                    <div className="text-right">
                      <button
                        type="submit"
                        disabled={isRegistering}
                        className="w-full md:w-auto px-8 py-3 bg-gradient-to-r from-teal-400 to-emerald-500 text-white rounded-2xl text-xs font-black shadow-md shadow-teal-400/20 hover:opacity-95 active:scale-95 transition-all"
                      >
                        {isRegistering ? (
                          <span className="flex items-center gap-2 justify-center">
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Saving Profile...
                          </span>
                        ) : (
                          "Register Pet Card"
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </motion.div>
          )}

          {/* -----------------------------------------------------------------------------
              TAB: VET FACILITIES (Schedule, Call & Nearest Hospitals)
             ----------------------------------------------------------------------------- */}
          {activeTab === "vet" && (
            <motion.div
              key="vet"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-8"
            >
              {/* Emergency Header Banner */}
              <div className="bg-gradient-to-r from-red-400 via-pink-400 to-rose-500 p-6 rounded-3xl text-white shadow-md relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="absolute right-0 top-0 translate-x-4 translate-y-[-12px] text-white/10 select-none">
                  <BadgeAlert className="w-32 h-32" />
                </div>
                <div className="relative z-10">
                  <span className="text-[9px] font-bold bg-white/20 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                    Emergency Veterinary Line
                  </span>
                  <h2 className="text-2xl font-black mt-2">Urgent assistance needed?</h2>
                  <p className="text-xs text-rose-50 max-w-lg mt-1 leading-relaxed">
                    Connect instantly with our on-duty veterinary dispatch counselor. Access rapid consult advice 24 hours a day, 7 days a week.
                  </p>
                </div>
                <button
                  onClick={() => handleCallVetHotline("+1 (800) 555-PETS", "Emergency Care Dispatch")}
                  className="px-6 py-3 bg-white hover:bg-slate-50 text-red-500 rounded-2xl text-xs font-black shrink-0 shadow-lg hover:scale-105 transition-all flex items-center gap-2"
                >
                  <Phone className="w-4 h-4 fill-red-500" />
                  Call Emergency Hotline
                </button>
              </div>

              {/* Grid sections */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* 1. Schedule a Vet (Left Column) */}
                <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-blue-100 shadow-md">
                  <div className="mb-4">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-blue-500" />
                      <h3 className="text-lg font-black text-slate-800">
                        Schedule a Consultation
                      </h3>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Choose an expert local veterinarian and lock in an online video or in-clinic slot securely.
                    </p>
                  </div>

                  {/* Doctor selection cards */}
                  <div className="space-y-4">
                    {VET_DOCTORS.map((doc) => (
                      <div
                        key={doc.id}
                        className="p-4 rounded-3xl border border-slate-100 bg-slate-50/40 hover:bg-slate-50 transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                      >
                        <div className="flex gap-4">
                          <img
                            src={doc.imageUrl}
                            alt={doc.name}
                            className="w-16 h-16 rounded-2xl object-cover border border-slate-200 shadow-sm"
                            referrerPolicy="no-referrer"
                          />
                          <div>
                            <h4 className="font-extrabold text-slate-800 text-sm">{doc.name}</h4>
                            <p className="text-xs text-blue-500 font-semibold">{doc.specialty}</p>
                            <div className="flex items-center gap-2 mt-1.5 text-[11px] text-slate-500">
                              <span className="bg-slate-200/60 px-2 py-0.5 rounded-full font-bold">
                                Exp: {doc.experience}
                              </span>
                              <span className="text-amber-500 font-bold flex items-center gap-0.5">
                                ★ {doc.rating} ({doc.reviewsCount} reviews)
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-row md:flex-col items-center md:items-end justify-between w-full md:w-auto pt-3 md:pt-0 border-t md:border-t-0 border-slate-100/80 gap-2">
                          <div className="text-left md:text-right">
                            <span className="text-[10px] text-slate-400 block font-mono uppercase font-bold">Consult Fee</span>
                            <span className="text-sm font-black text-slate-800">${doc.fee}</span>
                          </div>
                          <button
                            onClick={() => handleOpenBooking(doc)}
                            className="px-4 py-2 bg-gradient-to-r from-blue-400 to-indigo-500 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-400/10 hover:scale-[1.02] transition-all"
                          >
                            Book Consultation
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 2. Nearest Hospitals List (Right Column) */}
                <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-blue-100 shadow-md">
                  <div className="mb-4">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-indigo-500" />
                      <h3 className="text-lg font-black text-slate-800">
                        Nearest hospitals (paid)
                      </h3>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Verified partner facilities for emergency triage, trauma care, and inpatient clinics in the region.
                    </p>
                  </div>

                  <div className="space-y-4">
                    {VET_HOSPITALS.map((hosp) => (
                      <div
                        key={hosp.id}
                        className="rounded-3xl border border-slate-100 bg-slate-50/50 overflow-hidden shadow-sm"
                      >
                        <div className="relative h-28 bg-slate-200">
                          <img
                            src={hosp.imageUrl}
                            alt={hosp.name}
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute top-2 left-2 bg-slate-900/80 backdrop-blur-sm px-2.5 py-0.5 rounded-full text-[10px] font-bold text-white flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-red-400" />
                            {hosp.distance}
                          </div>
                        </div>

                        <div className="p-4">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="font-extrabold text-slate-800 text-sm leading-tight">
                              {hosp.name}
                            </h4>
                            <span className="text-[10px] font-mono font-bold text-slate-400 shrink-0">
                              {hosp.priceLevel}
                            </span>
                          </div>

                          <p className="text-xs text-slate-500 mt-1.5">{hosp.address}</p>
                          
                          <div className="flex items-center gap-3 mt-3 text-[11px] font-semibold text-slate-600">
                            <span className="text-amber-500">★ {hosp.rating}</span>
                            <span className="h-3 w-px bg-slate-200" />
                            <span className="text-emerald-600">{hosp.hours}</span>
                          </div>

                          {/* Quick Hospital Dial button */}
                          <div className="mt-4 pt-3 border-t border-slate-100 flex gap-2">
                            <button
                              onClick={() => handleCallVetHotline(hosp.phone, hosp.name)}
                              className="w-full py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                            >
                              <Phone className="w-3.5 h-3.5" />
                              Call Clinic
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </motion.div>
          )}

          {/* -----------------------------------------------------------------------------
              TAB: SHOP (Interactive storefront and slide-out cart)
             ----------------------------------------------------------------------------- */}
          {activeTab === "shop" && (
            <motion.div
              key="shop"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              {/* Promo Banner */}
              <div className="bg-gradient-to-r from-amber-400 to-orange-400 p-6 rounded-3xl text-white shadow-md relative overflow-hidden flex items-center justify-between">
                <div className="absolute right-0 top-0 translate-x-4 translate-y-[-10px] text-white/10 select-none">
                  <ShoppingBag className="w-36 h-36" />
                </div>
                <div className="relative z-10 max-w-md">
                  <span className="text-[9px] font-bold bg-white/20 px-2.5 py-0.5 rounded-full uppercase">
                    Free Neighborhood Delivery
                  </span>
                  <h2 className="text-2xl font-black mt-2">Quality food & litter</h2>
                  <p className="text-xs text-orange-50 mt-1 leading-relaxed">
                    Same-day doorstep delivery within our neighborhood boundary. Proceeds support lost animal reunification services.
                  </p>
                </div>
                
                <button
                  onClick={() => setIsCartOpen(true)}
                  className="px-5 py-3 bg-white text-orange-500 rounded-2xl text-xs font-black hover:scale-105 shadow-md flex items-center gap-2 transition-all relative shrink-0"
                >
                  <ShoppingBag className="w-4 h-4 fill-orange-500" />
                  View Cart
                  {cartItemCount > 0 && (
                    <span className="bg-orange-500 text-white text-[10px] font-black h-5 w-5 rounded-full flex items-center justify-center">
                      {cartItemCount}
                    </span>
                  )}
                </button>
              </div>

              {/* Shopping Categorization & grid */}
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                
                {/* Filters sidebar */}
                <div className="lg:col-span-1 bg-white p-5 rounded-3xl border border-amber-100 shadow-sm space-y-4">
                  <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider font-mono">
                    Categories
                  </h3>
                  <div className="flex flex-row lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0">
                    {(["all", "food", "litter", "accessories", "toys"] as const).map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setShopCategory(cat)}
                        className={`px-4 py-2.5 rounded-xl text-xs font-bold text-left capitalize shrink-0 transition-all ${
                          shopCategory === cat
                            ? "bg-amber-500/10 text-amber-600 font-black"
                            : "text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Products Area */}
                <div className="lg:col-span-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredShopItems.map((item) => (
                      <div
                        key={item.id}
                        className="bg-white rounded-3xl border border-slate-100/80 shadow-sm overflow-hidden hover:shadow-md transition-all flex flex-col group"
                      >
                        <div className="h-44 bg-slate-50 relative overflow-hidden">
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
                            referrerPolicy="no-referrer"
                          />
                          <span className="absolute top-2 right-2 bg-white/95 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase text-slate-500 tracking-wider">
                            {item.category}
                          </span>
                        </div>

                        <div className="p-4 flex-1 flex flex-col justify-between">
                          <div>
                            <h4 className="font-extrabold text-slate-800 text-sm leading-snug">
                              {item.name}
                            </h4>
                            <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                              {item.description}
                            </p>
                          </div>

                          <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between">
                            <div>
                              <span className="text-[9px] uppercase font-bold text-slate-400 font-mono block">Price</span>
                              <span className="text-base font-black text-slate-800">${item.price.toFixed(2)}</span>
                            </div>

                            <button
                              onClick={() => handleAddToCart(item)}
                              className="px-4 py-2 bg-gradient-to-r from-amber-400 to-orange-400 text-white rounded-xl text-xs font-extrabold shadow-md shadow-orange-400/10 hover:scale-[1.02] active:scale-95 transition-all flex items-center gap-1"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              Add
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* -----------------------------------------------------------------------------
          MODAL 1: PET DETAIL DRAWER/MODAL
         ----------------------------------------------------------------------------- */}
      <AnimatePresence>
        {selectedPet && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white rounded-4xl max-w-lg w-full overflow-hidden shadow-2xl border border-rose-100"
            >
              <div className="relative h-64 bg-slate-200">
                <img
                  src={selectedPet.imageUrl}
                  alt={selectedPet.name}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <button
                  onClick={() => setSelectedPet(null)}
                  className="absolute top-4 right-4 p-2 bg-slate-900/80 hover:bg-slate-950 text-white rounded-full shadow-md transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
                <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-sm px-3.5 py-1 rounded-full text-xs font-black text-rose-500 shadow-sm">
                  {selectedPet.age}
                </div>
              </div>

              <div className="p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="text-2xl font-black text-slate-800">{selectedPet.name}</h3>
                    <p className="text-xs text-slate-400 font-medium">Community Registry ID: {selectedPet.id}</p>
                  </div>
                  <span className="text-xs bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full font-bold shadow-inner">
                    {selectedPet.vaccinationStatus}
                  </span>
                </div>

                <div className="space-y-4">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider font-mono block mb-1">
                      Favourite Food
                    </span>
                    <p className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Bone className="w-4 h-4 text-amber-500" />
                      {selectedPet.favoriteFood}
                    </p>
                  </div>

                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider font-mono block mb-1">
                      Tricks / Fun Facts or Marking Notes
                    </span>
                    <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-2xl border border-slate-100/60">
                      {selectedPet.tricks}
                    </p>
                  </div>
                </div>

                <div className="bg-slate-50 p-4 rounded-3xl border border-slate-100/60 mt-4">
                  <div className="flex items-center gap-2.5 mb-3">
                    <User className="w-5 h-5 text-rose-400" />
                    <div>
                      <p className="text-[9px] uppercase font-bold text-slate-400 font-mono">Owner / Guardian</p>
                      <h4 className="text-xs font-extrabold text-slate-800">{selectedPet.contactName}</h4>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mt-4">
                    <a
                      href={`tel:${selectedPet.contactPhone}`}
                      className="px-4 py-2.5 bg-rose-400 hover:bg-rose-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-md shadow-rose-400/10"
                    >
                      <Phone className="w-4 h-4" />
                      Call Owner
                    </a>
                    {selectedPet.contactEmail ? (
                      <a
                        href={`mailto:${selectedPet.contactEmail}`}
                        className="px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                      >
                        <Mail className="w-4 h-4 text-slate-500" />
                        Email Owner
                      </a>
                    ) : (
                      <a
                        href={`sms:${selectedPet.contactPhone}`}
                        className="px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                      >
                        <Mail className="w-4 h-4 text-slate-500" />
                        SMS Text
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* -----------------------------------------------------------------------------
          MODAL 2: VET BOOKING FORM MODAL
         ----------------------------------------------------------------------------- */}
      <AnimatePresence>
        {selectedDoctor && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white rounded-4xl max-w-md w-full overflow-hidden shadow-2xl border border-blue-100"
            >
              {/* Header */}
              <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-blue-50/10">
                <div className="flex items-center gap-3">
                  <img
                    src={selectedDoctor.imageUrl}
                    alt={selectedDoctor.name}
                    className="w-12 h-12 rounded-xl object-cover border border-slate-200 shadow-sm"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <h3 className="font-extrabold text-slate-800 text-sm">{selectedDoctor.name}</h3>
                    <p className="text-[11px] text-blue-500 font-bold">{selectedDoctor.specialty}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedDoctor(null)}
                  className="p-1.5 hover:bg-slate-100 rounded-full text-slate-400"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form body */}
              <div className="p-6">
                {isBookingConfirmed ? (
                  <div className="text-center py-6">
                    <div className="w-14 h-14 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-100 shadow-inner">
                      <Check className="w-7 h-7" />
                    </div>
                    <h4 className="text-base font-black text-slate-800">Booking Confirmed!</h4>
                    <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                      Your consultation appointment for <strong className="text-slate-800">{bookingPetName}</strong> on <strong className="text-slate-800">{bookingDate}</strong> at <strong className="text-slate-800">{bookingTime}</strong> has been secured with {selectedDoctor.name}.
                    </p>
                    <button
                      onClick={() => setSelectedDoctor(null)}
                      className="mt-6 w-full py-2.5 bg-gradient-to-r from-blue-400 to-indigo-500 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-400/10"
                    >
                      Done
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleConfirmBooking} className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 mb-1 font-mono uppercase tracking-wider">
                        Pet Name
                      </label>
                      <input
                        type="text"
                        value={bookingPetName}
                        onChange={(e) => setBookingPetName(e.target.value)}
                        placeholder="e.g. Buddy, Max"
                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:bg-white focus:border-blue-400 transition-all font-bold text-slate-700"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 mb-1 font-mono uppercase tracking-wider">
                          Select Date
                        </label>
                        <input
                          type="date"
                          value={bookingDate}
                          onChange={(e) => setBookingDate(e.target.value)}
                          className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:bg-white focus:border-blue-400 transition-all font-bold text-slate-700"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 mb-1 font-mono uppercase tracking-wider">
                          Select Slot
                        </label>
                        <select
                          value={bookingTime}
                          onChange={(e) => setBookingTime(e.target.value)}
                          className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:bg-white focus:border-blue-400 transition-all font-bold text-slate-700"
                          required
                        >
                          <option value="">Choose slot...</option>
                          {selectedDoctor.slots.map((slot) => (
                            <option key={slot} value={slot}>
                              {slot}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 mb-1 font-mono uppercase tracking-wider">
                        Brief symptoms / Check-up Reason
                      </label>
                      <textarea
                        value={bookingReason}
                        onChange={(e) => setBookingReason(e.target.value)}
                        placeholder="e.g. Skin rash, ear inspection, routing booster shot..."
                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs min-h-[60px] outline-none focus:bg-white focus:border-blue-400 transition-all font-medium text-slate-700"
                      />
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        className="w-full py-3 bg-gradient-to-r from-blue-400 to-indigo-500 text-white rounded-xl text-xs font-black shadow-md shadow-blue-400/10 hover:scale-[1.01] transition-all"
                      >
                        Confirm Appointment (${selectedDoctor.fee})
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* -----------------------------------------------------------------------------
          MODAL 3: SHOPPING CART DRAWER / CHECKOUT
         ----------------------------------------------------------------------------- */}
      <AnimatePresence>
        {isCartOpen && (
          <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-xs">
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="bg-white max-w-md w-full h-full flex flex-col justify-between shadow-2xl relative border-l border-amber-100"
            >
              {/* Drawer header */}
              <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-amber-50/10">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-amber-500" />
                  <h3 className="font-extrabold text-slate-800 text-base">Shopping Cart</h3>
                  <span className="bg-amber-100 text-amber-700 text-xs px-2 py-0.5 rounded-full font-black">
                    {cartItemCount} Items
                  </span>
                </div>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="p-1.5 hover:bg-slate-100 rounded-full text-slate-400"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer list */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {isCheckoutSuccess ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-100 shadow-inner">
                      <Check className="w-8 h-8" />
                    </div>
                    <h3 className="text-lg font-black text-slate-800">Order Dispatched!</h3>
                    <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                      Thank you <strong className="text-slate-800">{checkoutName}</strong>! Your items are loaded onto our neighborhood dispatch vehicle heading for <strong className="text-slate-800">{checkoutAddress}</strong>.
                    </p>
                    
                    <div className="mt-8 bg-slate-50 p-4 rounded-2xl border border-slate-100 text-left space-y-2">
                      <p className="text-[10px] uppercase font-bold text-slate-400 font-mono">Receipt Invoice</p>
                      {cart.map((c) => (
                        <div key={c.item.id} className="flex justify-between text-xs text-slate-600">
                          <span>{c.item.name} x{c.quantity}</span>
                          <span className="font-bold">${(c.item.price * c.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                      <div className="border-t border-slate-200/80 pt-2 flex justify-between text-xs font-black text-slate-800">
                        <span>Total Paid</span>
                        <span>${cartTotal.toFixed(2)}</span>
                      </div>
                    </div>

                    <button
                      onClick={handleClearCart}
                      className="mt-8 w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold shadow-md"
                    >
                      Continue Shopping
                    </button>
                  </div>
                ) : cart.length === 0 ? (
                  <div className="text-center py-20">
                    <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <h4 className="font-extrabold text-slate-600 text-sm">Cart is empty</h4>
                    <p className="text-xs text-slate-400 mt-1">Browse the shop to add some organic kibbles or custom toys!</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Cart Items list */}
                    <div className="space-y-3">
                      {cart.map((c) => (
                        <div
                          key={c.item.id}
                          className="flex gap-3 p-3 rounded-2xl border border-slate-100 bg-slate-50/40"
                        >
                          <img
                            src={c.item.imageUrl}
                            alt={c.item.name}
                            className="w-12 h-12 rounded-xl object-cover border border-slate-200"
                            referrerPolicy="no-referrer"
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-slate-800 text-xs truncate">
                              {c.item.name}
                            </h4>
                            <p className="text-xs text-amber-600 font-bold mt-0.5">
                              ${c.item.price.toFixed(2)}
                            </p>
                            
                            {/* Quantity buttons */}
                            <div className="flex items-center gap-2 mt-2">
                              <button
                                onClick={() => handleUpdateQuantity(c.item.id, -1)}
                                className="p-1 bg-white hover:bg-slate-100 rounded-md border border-slate-200"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="text-xs font-bold text-slate-700">{c.quantity}</span>
                              <button
                                onClick={() => handleUpdateQuantity(c.item.id, 1)}
                                className="p-1 bg-white hover:bg-slate-100 rounded-md border border-slate-200"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Delivery Form Checkout Frame */}
                    <form onSubmit={handleCheckoutSubmit} className="border-t border-slate-150 pt-5 mt-5 space-y-3.5 bg-slate-50 p-4 rounded-3xl">
                      <p className="text-[10px] uppercase font-bold text-slate-400 font-mono">Neighborhood Delivery Details</p>
                      
                      <div>
                        <input
                          type="text"
                          value={checkoutName}
                          onChange={(e) => setCheckoutName(e.target.value)}
                          placeholder="Your Full Name"
                          className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:border-amber-400 transition-all font-semibold"
                          required
                        />
                      </div>

                      <div>
                        <input
                          type="tel"
                          value={checkoutPhone}
                          onChange={(e) => setCheckoutPhone(e.target.value)}
                          placeholder="Direct Contact Phone"
                          className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:border-amber-400 transition-all font-semibold"
                          required
                        />
                      </div>

                      <div>
                        <input
                          type="text"
                          value={checkoutAddress}
                          onChange={(e) => setCheckoutAddress(e.target.value)}
                          placeholder="Delivery Address"
                          className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:border-amber-400 transition-all font-semibold"
                          required
                        />
                      </div>

                      <div className="pt-3 border-t border-slate-200/80 mt-2 flex justify-between items-center text-slate-800">
                        <span className="text-xs font-bold">Total Summary:</span>
                        <span className="text-base font-black">${cartTotal.toFixed(2)}</span>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-3 bg-gradient-to-r from-amber-400 to-orange-500 text-white rounded-xl text-xs font-black shadow-md shadow-orange-400/20 hover:opacity-95"
                      >
                        Place Same-Day Order (${cartTotal.toFixed(2)})
                      </button>
                    </form>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
