'use strict';

/**
 * Element toggle helper
 */
const elemToggleFunc = function (elem) { elem.classList.toggle("active"); };

/**
 * Navbar toggle & sticky header
 */
const navbar = document.querySelector("[data-navbar]");
const overlay = document.querySelector("[data-overlay]");
const navCloseBtn = document.querySelector("[data-nav-close-btn]");
const navOpenBtn = document.querySelector("[data-nav-open-btn]");
const navbarLinks = document.querySelectorAll("[data-nav-link]");
const navElemArr = [overlay, navCloseBtn, navOpenBtn, ...navbarLinks];

for (let i = 0; i < navElemArr.length; i++) {
  if (!navElemArr[i]) continue;
  navElemArr[i].addEventListener("click", function () {
    elemToggleFunc(navbar);
    elemToggleFunc(overlay);
  });
}

const header = document.querySelector("[data-header]");
window.addEventListener("scroll", function () {
  if (!header) return;
  window.scrollY >= 20 ? header.classList.add("active") : header.classList.remove("active");
}, { passive: true });

/**
 * Storage keys & helpers
 */
const STORAGE_KEYS = {
  saved: "homeverse_saved_properties",
  compare: "homeverse_compare_properties",
  custom: "homeverse_custom_listings",
  enquiries: "homeverse_enquiries"
};

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatCurrency(amount) {
  const num = Number(amount);
  if (isNaN(num)) return "₹0";

  if (num >= 10000000) {
    const cr = (num / 10000000).toFixed(2).replace(/\.00$/, "");
    return `₹${cr} Cr`;
  }
  if (num >= 100000) {
    const lakh = (num / 100000).toFixed(2).replace(/\.00$/, "");
    return `₹${lakh} Lakh`;
  }
  return `₹${num.toLocaleString("en-IN")}`;
}

/**
 * Default properties catalog — India Premier Listings
 */
const DEFAULT_PROPERTIES = [
  {
    id: "prop-1",
    title: "3 BHK Luxury Sky-Condo with Lake View",
    status: "For Sale",
    type: "Apartment",
    price: 18500000,
    priceUnit: "",
    location: "Whitefield, Bengaluru",
    lat: 12.9698,
    lng: 77.7499,
    bedrooms: 3,
    bathrooms: 3,
    sqft: 2150,
    yearBuilt: 2023,
    description: "Premium 3 BHK Vaastu-compliant high-rise residence in a 40-acre gated luxury township near ITPL. Features panoramic lake views, Italian marble flooring, high-speed elevators, and imported modular kitchen.",
    agent: { name: "Priya Nair", title: "Senior Luxury Consultant", avatar: "./assets/images/author.jpg", phone: "+91 98450 12345", email: "priya.nair@homeverse.in" },
    photos: [
      "./assets/images/property-1.jpg",
      "./assets/images/about-banner-1.png",
      "./assets/images/about-banner-2.jpg",
      "./assets/images/property-2.jpg"
    ],
    tourStops: [
      { label: "Living Foyer", caption: "Living Foyer — Italian marble flooring with private lakefront balcony", image: "./assets/images/property-1.jpg" },
      { label: "Master Suite", caption: "Master Suite — Laminated wooden floors and walk-in dressing space", image: "./assets/images/about-banner-1.png" },
      { label: "Balcony Deck", caption: "Balcony Deck — Unobstructed green skyline over Whitefield", image: "./assets/images/about-banner-2.jpg" }
    ],
    floorPlanSummary: "Spacious 3 BHK layout with formal living & dining hall, 3 en-suite bedrooms, modular kitchen with utility balcony, and expansive viewing deck (2,150 sq.ft. SBA).",
    rooms: [
      { name: "Drawing & Dining", size: "26' x 16'" },
      { name: "Master Bedroom", size: "16' x 14'" },
      { name: "Bedrooms 2 & 3", size: "14' x 12'" },
      { name: "Modular Kitchen & Utility", size: "12' x 10'" }
    ],
    amenities: ["100% Vaastu", "Clubhouse", "Swimming Pool", "24/7 Power Backup", "Covered Car Parking", "Smart Homes"]
  },
  {
    id: "prop-2",
    title: "2 BHK Sea-Breeze Designer Flat",
    status: "For Rent",
    type: "Apartment",
    price: 85000,
    priceUnit: "/Month",
    location: "Bandra West, Mumbai",
    lat: 19.0596,
    lng: 72.8295,
    bedrooms: 2,
    bathrooms: 2,
    sqft: 1280,
    yearBuilt: 2022,
    description: "Chic fully-furnished 2 BHK sea-view apartment steps away from Carter Road & Bandstand promenade. Fitted with smart climate automation, German kitchen appliances, and 2 designated puzzle parking slots.",
    agent: { name: "Rajesh Sharma", title: "Principal Property Advisor", avatar: "./assets/images/author.jpg", phone: "+91 98201 98765", email: "rajesh.sharma@homeverse.in" },
    photos: [
      "./assets/images/property-2.jpg",
      "./assets/images/property-1.jpg",
      "./assets/images/about-banner-2.jpg"
    ],
    tourStops: [
      { label: "Arabian Sea View", caption: "Arabian Sea View — Panoramic coastal breeze from living room", image: "./assets/images/property-2.jpg" },
      { label: "Designer Lounge", caption: "Designer Lounge — Custom teakwood millwork and ambient lighting", image: "./assets/images/property-1.jpg" }
    ],
    floorPlanSummary: "Optimized split two-bedroom layout, open European kitchen with island counter, 2 designer baths, and dedicated work-from-home alcove (1,280 sq.ft.).",
    rooms: [
      { name: "Main Lounge", size: "22' x 14'" },
      { name: "Master Suite", size: "14' x 12'" },
      { name: "Guest Bedroom", size: "12' x 11'" },
      { name: "Gourmet Kitchen", size: "10' x 8'" }
    ],
    amenities: ["Sea View", "Covered Car Parking", "Gymnasium", "24/7 Security", "Smart Homes", "Piped Gas"]
  },
  {
    id: "prop-3",
    title: "4 BHK Grand Royal Triplex Villa",
    status: "For Sale",
    type: "Villa",
    price: 47500000,
    priceUnit: "",
    location: "Golf Course Extension, Gurugram",
    lat: 28.4112,
    lng: 77.0689,
    bedrooms: 4,
    bathrooms: 5,
    sqft: 4600,
    yearBuilt: 2024,
    description: "Palatial 4 BHK triplex independent villa with private infinity plunge pool, personal elevator, double-height living foyer, landscaped rooftop terrace garden, and private 3-car basement parking.",
    agent: { name: "Ananya Sen", title: "Prime Residential Specialist", avatar: "./assets/images/author.jpg", phone: "+91 98110 54321", email: "ananya.sen@homeverse.in" },
    photos: [
      "./assets/images/property-3.jpg",
      "./assets/images/about-banner-1.png",
      "./assets/images/property-4.png"
    ],
    tourStops: [
      { label: "Double-Height Foyer", caption: "Grand Double-Height Foyer — Chandelier atrium and floating staircase", image: "./assets/images/property-3.jpg" },
      { label: "Rooftop Garden", caption: "Rooftop Garden — Landscaped terrace with private plunge pool", image: "./assets/images/about-banner-1.png" }
    ],
    floorPlanSummary: "Triplex estate layout with basement home theatre & recreation lounge, ground floor living & dining hall, 4 lavish bedroom suites with private walk-out balconies (4,600 sq.ft.).",
    rooms: [
      { name: "Grand Living Hall", size: "30' x 20'" },
      { name: "Master Suite with Deck", size: "20' x 16'" },
      { name: "3 En-suite Bedrooms", size: "Upper Wing" },
      { name: "Home Theatre & Gym", size: "Basement Level" }
    ],
    amenities: ["Private Swimming Pool", "Private Elevator", "Landscaped Garden", "3 Car Parking", "Clubhouse", "100% Vaastu"]
  },
  {
    id: "prop-4",
    title: "Premium Gated Community Villa Plot",
    status: "For Sale",
    type: "Plot / Land",
    price: 9500000,
    priceUnit: "",
    location: "Sarjapur Road, Bengaluru",
    lat: 12.8625,
    lng: 77.7782,
    bedrooms: 0,
    bathrooms: 0,
    sqft: 2400,
    yearBuilt: 2024,
    description: "BMRDA & RERA approved 2,400 sq.ft. (60x40) East-facing residential villa plot within a 100-acre tropical green township. Ready for immediate registration with underground cabling, Kaveri water connection, and wide asphalt tree-lined roads.",
    agent: { name: "Priya Nair", title: "Senior Luxury Consultant", avatar: "./assets/images/author.jpg", phone: "+91 98450 12345", email: "priya.nair@homeverse.in" },
    photos: [
      "./assets/images/about-banner-2.jpg",
      "./assets/images/property-1.jpg",
      "./assets/images/property-4.png"
    ],
    tourStops: [
      { label: "Plot Frontage", caption: "Plot Frontage — 40ft wide avenue with manicured sidewalks and curbs", image: "./assets/images/about-banner-2.jpg" },
      { label: "Clubhouse Campus", caption: "Clubhouse Campus — 5-acre recreational zone for township residents", image: "./assets/images/property-1.jpg" }
    ],
    floorPlanSummary: "60 ft x 40 ft rectangular East-facing residential corner plot, 100% Vaastu compliant, ideal for constructing a G+2 luxury independent villa.",
    rooms: [
      { name: "Plot Dimensions", size: "60 ft x 40 ft (2,400 sq.ft.)" },
      { name: "Facing", size: "100% East Facing" },
      { name: "Approvals", size: "BMRDA & RERA Approved" },
      { name: "Road Width", size: "40 ft Asphalt Boulevard" }
    ],
    amenities: ["Gated Township", "Underground Electricity", "Kaveri Water", "Clubhouse", "24/7 Security", "Children's Play Area"]
  },
  {
    id: "prop-5",
    title: "3 BHK High-Rise Flat near Financial District",
    status: "For Rent",
    type: "Apartment",
    price: 58000,
    priceUnit: "/Month",
    location: "Gachibowli, Hyderabad",
    lat: 17.4401,
    lng: 78.3489,
    bedrooms: 3,
    bathrooms: 3,
    sqft: 1950,
    yearBuilt: 2023,
    description: "East-facing semi-furnished 3 BHK flat on the 24th floor overlooking the financial district skyline. Features expansive sit-out balconies, piped natural gas connection, and access to a 50,000 sq.ft. clubhouse.",
    agent: { name: "Vikramaditya Reddy", title: "Head of Prime Estates", avatar: "./assets/images/author.jpg", phone: "+91 99887 65432", email: "vikram.reddy@homeverse.in" },
    photos: [
      "./assets/images/property-4.png",
      "./assets/images/property-2.jpg",
      "./assets/images/about-banner-1.png"
    ],
    tourStops: [
      { label: "Skyline Balcony", caption: "Skyline Balcony — 24th floor panoramic view of Gachibowli skyline", image: "./assets/images/property-4.png" },
      { label: "Living Hall", caption: "Living Hall — Vitrified tiles and false ceiling with cove lighting", image: "./assets/images/property-2.jpg" }
    ],
    floorPlanSummary: "Spacious 3 bedroom apartment with distinct living and dining zones, 3 attached modern bathrooms, large scenic sit-out balcony, and 2 basement car parking slots.",
    rooms: [
      { name: "Living & Dining", size: "24' x 15'" },
      { name: "Master Bedroom", size: "15' x 13'" },
      { name: "2 Guest Bedrooms", size: "13' x 11'" },
      { name: "Kitchen & Balcony", size: "12' x 9'" }
    ],
    amenities: ["Clubhouse", "Swimming Pool", "24/7 Power Backup", "Covered Car Parking", "Tennis Court", "Private Security"]
  },
  {
    id: "prop-6",
    title: "5 BHK Signature Mediterranean Beach Villa",
    status: "For Sale",
    type: "Villa",
    price: 82000000,
    priceUnit: "",
    location: "Candolim, North Goa",
    lat: 15.5178,
    lng: 73.7634,
    bedrooms: 5,
    bathrooms: 5,
    sqft: 5200,
    yearBuilt: 2022,
    description: "Exquisite Portuguese-Mediterranean luxury estate walking distance from Candolim beach. Boasts private swimming pool with jacuzzi, landscaped palm courtyards, staff quarters, and high rental yield history.",
    agent: { name: "Rajesh Sharma", title: "Principal Property Advisor", avatar: "./assets/images/author.jpg", phone: "+91 98201 98765", email: "rajesh.sharma@homeverse.in" },
    photos: [
      "./assets/images/property-1.jpg",
      "./assets/images/about-banner-2.jpg",
      "./assets/images/property-3.jpg",
      "./assets/images/property-4.png"
    ],
    tourStops: [
      { label: "Villa Exterior & Pool", caption: "Villa Exterior & Pool — Sunken deck, loungers, and tropical palm garden", image: "./assets/images/property-1.jpg" },
      { label: "Open-Plan Living", caption: "Open-Plan Living — Vaulted wooden ceilings with antique brass fittings", image: "./assets/images/about-banner-2.jpg" }
    ],
    floorPlanSummary: "Sprawling ground + 1 level Portuguese heritage villa featuring 5 ensuite bedrooms, private swimming pool, outdoor dining gazebo, and staff quarters (5,200 sq.ft.).",
    rooms: [
      { name: "Grand Living Pavilion", size: "32' x 22'" },
      { name: "Private Pool Deck", size: "36' x 20'" },
      { name: "5 Master Suites", size: "All En-suite" },
      { name: "Chef's Kitchen", size: "16' x 12'" }
    ],
    amenities: ["Swimming Pool", "Beach Access", "Private Garden", "Fully Furnished", "24/7 Security", "Covered Car Parking"]
  },
  {
    id: "prop-7",
    title: "Residential Freehold Land Parcel (1/2 Acre)",
    status: "For Sale",
    type: "Plot / Land",
    price: 26000000,
    priceUnit: "",
    location: "ECR Coastal Corridor, Chennai",
    lat: 12.8256,
    lng: 80.2435,
    bedrooms: 0,
    bathrooms: 0,
    sqft: 21780,
    yearBuilt: 2024,
    description: "Clear-title, DTCP-approved half-acre (21,780 sq.ft. / 20 Grounds) scenic beachside land parcel along the prestigious East Coast Road. Ideal for developing a signature resort, beach house, or gated luxury private enclave.",
    agent: { name: "Vikramaditya Reddy", title: "Head of Prime Estates", avatar: "./assets/images/author.jpg", phone: "+91 99887 65432", email: "vikram.reddy@homeverse.in" },
    photos: [
      "./assets/images/about-banner-1.png",
      "./assets/images/property-3.jpg",
      "./assets/images/property-2.jpg"
    ],
    tourStops: [
      { label: "Beach Corridor View", caption: "Beach Corridor View — Direct access road to high-tide shoreline", image: "./assets/images/about-banner-1.png" },
      { label: "Boundary Wall", caption: "Boundary Wall — Concrete gated compound with security gatehouse", image: "./assets/images/property-3.jpg" }
    ],
    floorPlanSummary: "20 Grounds (21,780 sq.ft.) level residential land parcel with 120 ft wide blacktop road frontage, 100% legal title clearance and groundwater availability.",
    rooms: [
      { name: "Total Land Extent", size: "21,780 Sq. Ft. (20 Grounds)" },
      { name: "Zoning", size: "DTCP Approved Residential / Resort" },
      { name: "Title Status", size: "Freehold & Clear Single Owner" },
      { name: "Frontage", size: "120 ft Wide Coastal Road Frontage" }
    ],
    amenities: ["Beach Access", "DTCP Approved", "Clear Title", "Compound Wall", "Water Connection", "24/7 Security"]
  },
  {
    id: "prop-8",
    title: "Grade-A Furnished IT Corporate Office",
    status: "For Rent",
    type: "Commercial",
    price: 320000,
    priceUnit: "/Month",
    location: "Koregaon Park, Pune",
    lat: 18.5362,
    lng: 73.8940,
    bedrooms: 0,
    bathrooms: 4,
    sqft: 3800,
    yearBuilt: 2021,
    description: "Plug-and-play corporate workspace on high-street Koregaon Park with 65 workstations, 3 executive cabins, conference hall with video conferencing setup, cafeteria, and 6 reserved basement car parks.",
    agent: { name: "Rajesh Sharma", title: "Principal Property Advisor", avatar: "./assets/images/author.jpg", phone: "+91 98201 98765", email: "rajesh.sharma@homeverse.in" },
    photos: [
      "./assets/images/property-2.jpg",
      "./assets/images/about-banner-1.png",
      "./assets/images/property-1.jpg"
    ],
    tourStops: [
      { label: "Workstation Floor", caption: "Workstation Floor — Ergonomic chairs, acoustic ceiling, and CAT6 cabling", image: "./assets/images/property-2.jpg" },
      { label: "Boardroom Suite", caption: "Boardroom Suite — 16-seater smart TV conference room", image: "./assets/images/about-banner-1.png" }
    ],
    floorPlanSummary: "Warm shell to plug-and-play commercial layout featuring reception foyer, 65 workstations, 3 director cabins, conference room, server room, and cafeteria.",
    rooms: [
      { name: "Open Floor Workstations", size: "65 Seats" },
      { name: "Executive Cabins", size: "3 Private Rooms" },
      { name: "Boardroom", size: "16-Seater Setup" },
      { name: "Cafeteria & Pantry", size: "25-Capacity" }
    ],
    amenities: ["100% Power Backup", "High-Speed Elevators", "Central AC", "Covered Car Parking", "Fire Safety", "24/7 Access"]
  }
];

/**
 * Application state
 */
const state = {
  customListings: loadJSON(STORAGE_KEYS.custom, []),
  savedIds: loadJSON(STORAGE_KEYS.saved, []),
  compareIds: loadJSON(STORAGE_KEYS.compare, []),
  enquiries: loadJSON(STORAGE_KEYS.enquiries, []),
  propertyFilter: "all",
  propertySort: "featured",
  amenityFilter: null,
  activeModal: null,
  qvPropertyId: null,
  qvSlideIndex: 0
};

/**
 * Theme Toggle (Light / Dark)
 */
const themeToggleBtn = document.querySelector("[data-theme-toggle]");

function applyTheme(theme) {
  if (theme === "dark") {
    document.documentElement.setAttribute("data-theme", "dark");
    if (themeToggleBtn) {
      themeToggleBtn.innerHTML = `<ion-icon name="sunny-outline"></ion-icon><span>Theme</span>`;
    }
  } else {
    document.documentElement.removeAttribute("data-theme");
    if (themeToggleBtn) {
      themeToggleBtn.innerHTML = `<ion-icon name="moon-outline"></ion-icon><span>Theme</span>`;
    }
  }
  localStorage.setItem("homeverse_theme", theme);
}

const savedTheme = localStorage.getItem("homeverse_theme") || "light";
applyTheme(savedTheme);

themeToggleBtn?.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  const next = current === "dark" ? "light" : "dark";
  applyTheme(next);
  showToast(`Switched to ${next} mode.`, "info");
});

function getAllProperties() {
  return [...state.customListings, ...DEFAULT_PROPERTIES];
}

function getFilteredSortedProperties() {
  let list = getAllProperties();

  // Tab filter
  if (state.propertyFilter && state.propertyFilter !== "all") {
    if (state.propertyFilter === "For Sale" || state.propertyFilter === "For Rent") {
      list = list.filter((p) => p.status === state.propertyFilter);
    } else {
      const f = state.propertyFilter.toLowerCase();
      list = list.filter((p) => p.type.toLowerCase().includes(f));
    }
  }

  // Amenity filter
  if (state.amenityFilter) {
    list = list.filter((p) => p.amenities && p.amenities.some((a) => a.toLowerCase().includes(state.amenityFilter.toLowerCase())));
  }

  // Sorting
  if (state.propertySort === "price-asc") {
    list.sort((a, b) => a.price - b.price);
  } else if (state.propertySort === "price-desc") {
    list.sort((a, b) => b.price - a.price);
  } else if (state.propertySort === "sqft-desc") {
    list.sort((a, b) => b.sqft - a.sqft);
  }

  return list;
}

function getPropertyById(id) {
  return getAllProperties().find((p) => p.id === id) || null;
}

/**
 * Toast feedback
 */
const toastContainer = document.querySelector("[data-toast-container]");

function showToast(message, variant = "info") {
  if (!toastContainer) return;
  const toast = document.createElement("div");
  toast.className = `hv-toast ${variant === "success" ? "success" : ""}`;
  toast.innerHTML = `
    <ion-icon name="${variant === "success" ? "checkmark-circle-outline" : "information-circle-outline"}"></ion-icon>
    <span>${escapeHtml(message)}</span>
  `;
  toastContainer.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 3200);
}

/**
 * Render Featured Listings
 */
const propertyListEl = document.querySelector("[data-property-list]");

function renderPropertyCard(prop) {
  const isSaved = state.savedIds.includes(prop.id);
  const isCompared = state.compareIds.includes(prop.id);
  const badgeClass = prop.status === "For Rent" ? "green" : "orange";
  const coverImg = prop.photos[0] || "./assets/images/property-1.jpg";

  return `
    <li>
      <div class="property-card" data-property-id="${escapeHtml(prop.id)}">
        <figure class="card-banner">
          <a href="#property" data-action="quick-view" data-tab="gallery" aria-label="View ${escapeHtml(prop.title)}">
            <img src="${escapeHtml(coverImg)}" alt="${escapeHtml(prop.title)}" class="w-100">
          </a>

          <div class="card-badge ${badgeClass}">${escapeHtml(prop.status)}</div>

          <div class="banner-actions">
            <button class="banner-actions-btn" type="button" data-action="filter-location" data-location="${escapeHtml(prop.location)}" aria-label="Filter by ${escapeHtml(prop.location)}">
              <ion-icon name="location"></ion-icon>
              <address>${escapeHtml(prop.location)}</address>
            </button>

            <button class="banner-actions-btn" type="button" data-action="quick-view" data-tab="gallery" aria-label="View ${prop.photos.length} photos">
              <ion-icon name="camera"></ion-icon>
              <span>${prop.photos.length}</span>
            </button>

            <button class="banner-actions-btn" type="button" data-action="quick-view" data-tab="tour" aria-label="View virtual tour (${prop.tourStops.length} stops)">
              <ion-icon name="film"></ion-icon>
              <span>${prop.tourStops.length}</span>
            </button>
          </div>
        </figure>

        <div class="card-content">
          <div class="card-price">
            <strong>${formatCurrency(prop.price)}</strong>${escapeHtml(prop.priceUnit)}
          </div>

          <h3 class="h3 card-title">
            <a href="#property" data-action="quick-view" data-tab="gallery">${escapeHtml(prop.title)}</a>
          </h3>

          <p class="card-text">${escapeHtml(prop.description)}</p>

          <ul class="card-list">
            ${prop.bedrooms > 0 ? `
              <li class="card-item">
                <strong>${prop.bedrooms} BHK</strong>
                <ion-icon name="bed-outline"></ion-icon>
                <span>Config</span>
              </li>
              <li class="card-item">
                <strong>${prop.bathrooms}</strong>
                <ion-icon name="water-outline"></ion-icon>
                <span>Baths</span>
              </li>
            ` : `
              <li class="card-item">
                <strong>${escapeHtml(prop.type)}</strong>
                <ion-icon name="business-outline"></ion-icon>
                <span>Type</span>
              </li>
              <li class="card-item">
                <strong>Verified</strong>
                <ion-icon name="shield-checkmark-outline"></ion-icon>
                <span>RERA Appr.</span>
              </li>
            `}
            <li class="card-item">
              <strong>${Number(prop.sqft).toLocaleString("en-IN")}</strong>
              <ion-icon name="square-outline"></ion-icon>
              <span>Sq. Ft.</span>
            </li>
          </ul>
        </div>

        <div class="card-footer">
          <div class="card-author">
            <figure class="author-avatar">
              <img src="${escapeHtml(prop.agent.avatar)}" alt="${escapeHtml(prop.agent.name)}" class="w-100">
            </figure>
            <div>
              <p class="author-name">
                <a href="#property" data-action="quick-view" data-tab="gallery">${escapeHtml(prop.agent.name)}</a>
              </p>
              <p class="author-title">${escapeHtml(prop.agent.title)}</p>
            </div>
          </div>

          <div class="card-footer-actions">
            <button class="card-footer-actions-btn" type="button" data-action="quick-view" data-tab="floorplan" aria-label="Quick view details and floor plan">
              <ion-icon name="resize-outline"></ion-icon>
            </button>

            <button class="card-footer-actions-btn ${isSaved ? "is-saved" : ""}" type="button" data-action="toggle-save" aria-label="${isSaved ? "Remove from saved" : "Save property"}" aria-pressed="${isSaved}">
              <ion-icon name="${isSaved ? "heart" : "heart-outline"}"></ion-icon>
            </button>

            <button class="card-footer-actions-btn ${isCompared ? "is-compared" : ""}" type="button" data-action="toggle-compare" aria-label="${isCompared ? "Remove from comparison" : "Add to comparison"}" aria-pressed="${isCompared}">
              <ion-icon name="${isCompared ? "checkmark-circle" : "add-circle-outline"}"></ion-icon>
            </button>
          </div>
        </div>
      </div>
    </li>
  `;
}

function getSkeletonCardsMarkup(count = 3) {
  return Array.from({ length: count }).map(() => `
    <li class="property-card-skeleton">
      <div class="skeleton-box skeleton-img"></div>
      <div class="skeleton-content">
        <div class="skeleton-box skeleton-badge"></div>
        <div class="skeleton-box skeleton-title"></div>
        <div class="skeleton-box skeleton-text"></div>
        <div class="skeleton-footer">
          <div class="skeleton-box skeleton-price"></div>
          <div class="skeleton-box skeleton-actions"></div>
        </div>
      </div>
    </li>
  `).join("");
}

function renderPropertyList(withSkeleton = false) {
  if (!propertyListEl) return;

  const renderActual = () => {
    const list = getFilteredSortedProperties();
    if (list.length === 0) {
      propertyListEl.innerHTML = `
        <li style="width: 100%;">
          <div class="hv-empty-state">
            <ion-icon name="home-outline"></ion-icon>
            <p>No properties match the selected criteria. <button class="hv-text-btn" type="button" data-reset-prop-filter>Reset Filters</button></p>
          </div>
        </li>
      `;
    } else {
      propertyListEl.innerHTML = list.map(renderPropertyCard).join("");
    }
    updatePropertyMap();
    updateCarouselDots("property");
    if (typeof initMagneticButtons === "function") initMagneticButtons();
  };

  if (withSkeleton) {
    propertyListEl.innerHTML = getSkeletonCardsMarkup(3);
    setTimeout(renderActual, 140);
  } else {
    renderActual();
  }
}

function updateCardStates() {
  if (!propertyListEl) return;
  propertyListEl.querySelectorAll("[data-property-id]").forEach((card) => {
    const id = card.dataset.propertyId;
    const isSaved = state.savedIds.includes(id);
    const isCompared = state.compareIds.includes(id);

    const saveBtn = card.querySelector('[data-action="toggle-save"]');
    if (saveBtn) {
      saveBtn.classList.toggle("is-saved", isSaved);
      saveBtn.setAttribute("aria-pressed", String(isSaved));
      saveBtn.setAttribute("aria-label", isSaved ? "Remove from saved" : "Save property");
      const icon = saveBtn.querySelector("ion-icon");
      if (icon) icon.setAttribute("name", isSaved ? "heart" : "heart-outline");
    }

    const compareBtn = card.querySelector('[data-action="toggle-compare"]');
    if (compareBtn) {
      compareBtn.classList.toggle("is-compared", isCompared);
      compareBtn.setAttribute("aria-pressed", String(isCompared));
      compareBtn.setAttribute("aria-label", isCompared ? "Remove from comparison" : "Add to comparison");
      const icon = compareBtn.querySelector("ion-icon");
      if (icon) icon.setAttribute("name", isCompared ? "checkmark-circle" : "add-circle-outline");
    }
  });
}

/**
 * Saved Properties & Live Badge
 */
const savedCountBadges = document.querySelectorAll("[data-saved-count]");
const savedDrawerCount = document.querySelector("[data-saved-drawer-count]");
const savedListEl = document.querySelector("[data-saved-list]");
const savedFooterEl = document.querySelector("[data-saved-footer]");

function updateSavedUI() {
  const validIds = state.savedIds.filter((id) => Boolean(getPropertyById(id)));
  if (validIds.length !== state.savedIds.length) {
    state.savedIds = validIds;
    saveJSON(STORAGE_KEYS.saved, state.savedIds);
  }

  savedCountBadges.forEach((badge) => {
    badge.textContent = String(state.savedIds.length);
    badge.hidden = state.savedIds.length === 0;
  });

  if (savedDrawerCount) {
    savedDrawerCount.textContent = String(state.savedIds.length);
  }

  if (savedListEl && savedFooterEl) {
    if (state.savedIds.length === 0) {
      savedFooterEl.hidden = true;
      savedListEl.innerHTML = `
        <div class="hv-empty-state">
          <ion-icon name="heart-outline"></ion-icon>
          <p>You haven't saved any properties yet. Tap the heart icon on any listing to build your shortlist.</p>
        </div>
      `;
    } else {
      savedFooterEl.hidden = false;
      savedListEl.innerHTML = state.savedIds
        .map((id) => getPropertyById(id))
        .filter(Boolean)
        .map((prop) => `
          <div class="hv-result-item" data-property-id="${escapeHtml(prop.id)}">
            <img src="${escapeHtml(prop.photos[0])}" alt="${escapeHtml(prop.title)}" class="hv-result-thumb">
            <div>
              <div class="hv-result-meta">
                <span class="hv-status-tag ${prop.status === "For Rent" ? "green" : ""}">${escapeHtml(prop.status)}</span>
                <strong>${formatCurrency(prop.price)}${escapeHtml(prop.priceUnit)}</strong>
              </div>
              <p class="hv-result-title">${escapeHtml(prop.title)}</p>
              <p class="hv-result-sub">${escapeHtml(prop.location)} · ${prop.bedrooms} bd · ${prop.bathrooms} ba</p>
              <div class="hv-result-actions">
                <button class="hv-pill-btn" type="button" data-action="quick-view" data-tab="gallery">Quick View</button>
                <button class="hv-pill-btn" type="button" data-action="toggle-compare">
                  ${state.compareIds.includes(prop.id) ? "Comparing" : "Compare"}
                </button>
                <button class="hv-text-btn" type="button" data-action="toggle-save">Remove</button>
              </div>
            </div>
          </div>
        `).join("");
    }
  }
}

function triggerHeartBurst(btn) {
  if (!btn) return;
  btn.classList.add("heart-burst");
  setTimeout(() => btn.classList.remove("heart-burst"), 550);

  // Spawn mini confetti particles around button
  try {
    const rect = btn.getBoundingClientRect();
    const particleContainer = document.createElement("div");
    particleContainer.className = "hv-heart-particles";
    particleContainer.style.left = `${rect.left + rect.width / 2}px`;
    particleContainer.style.top = `${rect.top + rect.height / 2}px`;
    document.body.appendChild(particleContainer);

    const colors = ["#ff5a3c", "#ff8a73", "#ff3366", "#8ec63f", "#ffa502", "#48dbfb"];
    const count = 12;
    for (let i = 0; i < count; i++) {
      const p = document.createElement("span");
      p.className = "hv-particle";
      const angle = (i / count) * 2 * Math.PI;
      const distance = 24 + Math.random() * 26;
      const x = Math.cos(angle) * distance;
      const y = Math.sin(angle) * distance;
      const size = 5 + Math.random() * 5;
      p.style.width = `${size}px`;
      p.style.height = `${size}px`;
      p.style.backgroundColor = colors[i % colors.length];
      p.style.setProperty("--tx", `${x}px`);
      p.style.setProperty("--ty", `${y}px`);
      particleContainer.appendChild(p);
    }

    setTimeout(() => particleContainer.remove(), 650);
  } catch (err) {
    // Graceful fallback
  }
}

function toggleSaveProperty(id, triggerBtn = null) {
  const prop = getPropertyById(id);
  if (!prop) return;
  const idx = state.savedIds.indexOf(id);
  if (idx === -1) {
    state.savedIds.push(id);
    showToast(`Saved "${prop.title}" to your shortlist.`, "success");
    if (triggerBtn) {
      triggerHeartBurst(triggerBtn);
    }
  } else {
    state.savedIds.splice(idx, 1);
    showToast(`Removed "${prop.title}" from saved properties.`);
  }
  saveJSON(STORAGE_KEYS.saved, state.savedIds);
  syncAllViews();
}

/**
 * Property Comparison Tool (2-3 properties)
 */
const compareBarEl = document.querySelector("[data-compare-bar]");
const comparePillsEl = document.querySelector("[data-compare-pills]");
const compareCountEl = document.querySelector("[data-compare-count]");
const compareTableWrapEl = document.querySelector("[data-compare-table-wrap]");

function toggleCompareProperty(id) {
  const prop = getPropertyById(id);
  if (!prop) return;
  const idx = state.compareIds.indexOf(id);
  if (idx === -1) {
    if (state.compareIds.length >= 3) {
      showToast("You can compare up to 3 properties at a time.");
      return;
    }
    state.compareIds.push(id);
    showToast(`Added "${prop.title}" to comparison (${state.compareIds.length}/3).`, "success");
  } else {
    state.compareIds.splice(idx, 1);
    showToast(`Removed "${prop.title}" from comparison.`);
  }
  saveJSON(STORAGE_KEYS.compare, state.compareIds);
  syncAllViews();
}

function updateCompareUI() {
  state.compareIds = state.compareIds.filter((id) => Boolean(getPropertyById(id)));
  saveJSON(STORAGE_KEYS.compare, state.compareIds);

  if (compareBarEl && comparePillsEl && compareCountEl) {
    compareCountEl.textContent = String(state.compareIds.length);
    compareBarEl.hidden = state.compareIds.length === 0;

    comparePillsEl.innerHTML = state.compareIds
      .map((id) => getPropertyById(id))
      .filter(Boolean)
      .map((prop) => `
        <span class="hv-compare-pill">
          <img src="${escapeHtml(prop.photos[0])}" alt="">
          <span>${escapeHtml(prop.title)}</span>
          <button type="button" data-remove-compare="${escapeHtml(prop.id)}" aria-label="Remove ${escapeHtml(prop.title)}">
            <ion-icon name="close-outline"></ion-icon>
          </button>
        </span>
      `).join("");
  }

  if (compareTableWrapEl) {
    const props = state.compareIds.map((id) => getPropertyById(id)).filter(Boolean);
    if (props.length < 2) {
      compareTableWrapEl.innerHTML = `
        <div class="hv-empty-state">
          <ion-icon name="git-compare-outline"></ion-icon>
          <p>Select 2 to 3 properties using the <strong>+</strong> button on any listing to compare them side by side.</p>
        </div>
      `;
    } else {
      const headers = props.map((p) => `
        <td>
          <div class="hv-compare-prop-head">
            <img src="${escapeHtml(p.photos[0])}" alt="${escapeHtml(p.title)}">
            <strong>${escapeHtml(p.title)}</strong>
          </div>
        </td>
      `).join("");

      const row = (label, fn) => `
        <tr>
          <th>${label}</th>
          ${props.map((p) => `<td>${fn(p)}</td>`).join("")}
        </tr>
      `;

      compareTableWrapEl.innerHTML = `
        <div class="hv-compare-scroll">
          <table class="hv-compare-table">
            <thead>
              <tr>
                <th>Property</th>
                ${headers}
              </tr>
            </thead>
            <tbody>
              ${row("Status", (p) => `<span class="hv-status-tag ${p.status === "For Rent" ? "green" : ""}">${escapeHtml(p.status)}</span>`)}
              ${row("Price", (p) => `<strong>${formatCurrency(p.price)}${escapeHtml(p.priceUnit)}</strong>`)}
              ${row("Neighborhood", (p) => escapeHtml(p.location))}
              ${row("Category", (p) => escapeHtml(p.type))}
              ${row("Square Feet", (p) => `${Number(p.sqft).toLocaleString("en-US")} sq ft`)}
              ${row("Bedrooms", (p) => String(p.bedrooms))}
              ${row("Bathrooms", (p) => String(p.bathrooms))}
              ${row("Amenities", (p) => p.amenities.map((a) => `<span class="hv-tag">${escapeHtml(a)}</span>`).join(" "))}
              ${row("Actions", (p) => `
                <div class="hv-result-actions" data-property-id="${escapeHtml(p.id)}">
                  <button class="hv-pill-btn" type="button" data-action="quick-view" data-tab="gallery">Quick View</button>
                  <button class="hv-text-btn" type="button" data-remove-compare="${escapeHtml(p.id)}">Remove</button>
                </div>
              `)}
            </tbody>
          </table>
        </div>
      `;
    }
  }
}

/**
 * Search Modal
 */
const searchInputEl = document.querySelector("[data-search-input]");
const searchNeighborhoodEl = document.querySelector("[data-search-neighborhood]");
const searchStatusEl = document.querySelector("[data-search-status]");
const searchMinPriceEl = document.querySelector("[data-search-min-price]");
const searchMaxPriceEl = document.querySelector("[data-search-max-price]");
const searchBedroomsEl = document.querySelector("[data-search-bedrooms]");
const searchBathroomsEl = document.querySelector("[data-search-bathrooms]");
const searchCountEl = document.querySelector("[data-search-count]");
const searchResultsEl = document.querySelector("[data-search-results]");

function populateNeighborhoodOptions() {
  if (!searchNeighborhoodEl) return;
  const current = searchNeighborhoodEl.value;
  const locations = Array.from(new Set(getAllProperties().map((p) => p.location)));
  searchNeighborhoodEl.innerHTML = `<option value="">All Neighborhoods</option>` +
    locations.map((loc) => `<option value="${escapeHtml(loc)}">${escapeHtml(loc)}</option>`).join("");
  if (locations.includes(current)) {
    searchNeighborhoodEl.value = current;
  }
}

function runSearch() {
  if (!searchResultsEl || !searchCountEl) return;

  const keyword = (searchInputEl?.value || "").trim().toLowerCase();
  const neighborhood = searchNeighborhoodEl?.value || "";
  const status = searchStatusEl?.value || "";
  const minPrice = Number(searchMinPriceEl?.value || 0);
  const maxPrice = Number(searchMaxPriceEl?.value || 0);
  const minBeds = Number(searchBedroomsEl?.value || 0);
  const minBaths = Number(searchBathroomsEl?.value || 0);

  const matches = getAllProperties().filter((prop) => {
    if (keyword) {
      const haystack = `${prop.title} ${prop.location} ${prop.description} ${prop.type} ${prop.amenities.join(" ")}`.toLowerCase();
      if (!haystack.includes(keyword)) return false;
    }
    if (neighborhood && prop.location !== neighborhood) return false;
    if (status && prop.status !== status) return false;
    if (minPrice > 0 && prop.price < minPrice) return false;
    if (maxPrice > 0 && prop.price > maxPrice) return false;
    if (minBeds > 0 && prop.bedrooms < minBeds) return false;
    if (minBaths > 0 && prop.bathrooms < minBaths) return false;
    return true;
  });

  searchCountEl.textContent = `${matches.length} ${matches.length === 1 ? "property" : "properties"} found`;

  if (matches.length === 0) {
    searchResultsEl.innerHTML = `
      <div class="hv-empty-state">
        <ion-icon name="search-outline"></ion-icon>
        <p>No properties match your current filters. Try broadening your price range or clearing filters.</p>
      </div>
    `;
    return;
  }

  searchResultsEl.innerHTML = matches.map((prop) => {
    const isSaved = state.savedIds.includes(prop.id);
    const isCompared = state.compareIds.includes(prop.id);
    return `
      <div class="hv-result-item" data-property-id="${escapeHtml(prop.id)}">
        <img src="${escapeHtml(prop.photos[0])}" alt="${escapeHtml(prop.title)}" class="hv-result-thumb">
        <div>
          <div class="hv-result-meta">
            <span class="hv-status-tag ${prop.status === "For Rent" ? "green" : ""}">${escapeHtml(prop.status)}</span>
            <strong>${formatCurrency(prop.price)}${escapeHtml(prop.priceUnit)}</strong>
          </div>
          <p class="hv-result-title">${escapeHtml(prop.title)}</p>
          <p class="hv-result-sub">${escapeHtml(prop.location)} · ${prop.bedrooms} bd · ${prop.bathrooms} ba · ${Number(prop.sqft).toLocaleString("en-US")} sq ft</p>
          <div class="hv-result-actions">
            <button class="hv-pill-btn" type="button" data-action="quick-view" data-tab="gallery">Quick View</button>
            <button class="hv-pill-btn ${isSaved ? "active" : ""}" type="button" data-action="toggle-save">
              <ion-icon name="${isSaved ? "heart" : "heart-outline"}"></ion-icon>
              <span>${isSaved ? "Saved" : "Save"}</span>
            </button>
            <button class="hv-pill-btn ${isCompared ? "active" : ""}" type="button" data-action="toggle-compare">
              <ion-icon name="${isCompared ? "checkmark-circle" : "add-circle-outline"}"></ion-icon>
              <span>${isCompared ? "Compared" : "Compare"}</span>
            </button>
          </div>
        </div>
      </div>
    `;
  }).join("");
}

[searchInputEl, searchNeighborhoodEl, searchStatusEl, searchMinPriceEl, searchMaxPriceEl, searchBedroomsEl, searchBathroomsEl]
  .forEach((el) => {
    if (!el) return;
    el.addEventListener("input", runSearch);
    el.addEventListener("change", runSearch);
  });

document.querySelector("[data-search-reset]")?.addEventListener("click", () => {
  document.querySelector("[data-search-form]")?.reset();
  runSearch();
});

/**
 * Quick-View & Gallery Modal
 */
const qvModal = document.querySelector('[data-modal="quick-view"]');
const qvStatusEl = document.querySelector("[data-qv-status]");
const qvTitleEl = document.querySelector("[data-qv-title]");
const qvSaveBtn = document.querySelector("[data-qv-save]");
const qvCompareBtn = document.querySelector("[data-qv-compare]");
const qvSlideImgEl = document.querySelector("[data-qv-slide-img]");
const qvCounterEl = document.querySelector("[data-qv-counter]");
const qvThumbsEl = document.querySelector("[data-qv-thumbs]");
const qvTourImgEl = document.querySelector("[data-qv-tour-img]");
const qvTourCaptionEl = document.querySelector("[data-qv-tour-caption]");
const qvTourStopsEl = document.querySelector("[data-qv-tour-stops]");
const qvBlueprintEl = document.querySelector("[data-qv-blueprint]");
const qvFloorplanTextEl = document.querySelector("[data-qv-floorplan-text]");
const qvPriceEl = document.querySelector("[data-qv-price]");
const qvLocationEl = document.querySelector("[data-qv-location]");
const qvDescEl = document.querySelector("[data-qv-desc]");
const qvSpecsEl = document.querySelector("[data-qv-specs]");
const qvAmenitiesEl = document.querySelector("[data-qv-amenities]");
const qvAgentAvatarEl = document.querySelector("[data-qv-agent-avatar]");
const qvAgentNameEl = document.querySelector("[data-qv-agent-name]");
const qvAgentRoleEl = document.querySelector("[data-qv-agent-role]");
const qvMessageEl = document.querySelector("[data-qv-message]");

function setQuickViewTab(tabName) {
  document.querySelectorAll("[data-qv-tab]").forEach((btn) => {
    const active = btn.dataset.qvTab === tabName;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-selected", String(active));
  });
  document.querySelectorAll("[data-qv-panel]").forEach((panel) => {
    const active = panel.dataset.qvPanel === tabName;
    panel.classList.toggle("active", active);
    panel.hidden = !active;
  });
}

function renderQuickViewSlide() {
  const prop = getPropertyById(state.qvPropertyId);
  if (!prop || !qvSlideImgEl || !qvCounterEl || !qvThumbsEl) return;
  const total = prop.photos.length;
  state.qvSlideIndex = ((state.qvSlideIndex % total) + total) % total;

  qvSlideImgEl.src = prop.photos[state.qvSlideIndex];
  qvSlideImgEl.alt = `${prop.title} — Photo ${state.qvSlideIndex + 1}`;
  qvCounterEl.textContent = `${state.qvSlideIndex + 1} / ${total}`;

  qvThumbsEl.innerHTML = prop.photos.map((src, idx) => `
    <button class="hv-thumb-btn ${idx === state.qvSlideIndex ? "active" : ""}" type="button" data-slide-index="${idx}" aria-label="View photo ${idx + 1}">
      <img src="${escapeHtml(src)}" alt="">
    </button>
  `).join("");
}

function syncQuickViewButtons() {
  const id = state.qvPropertyId;
  if (!id) return;
  const isSaved = state.savedIds.includes(id);
  const isCompared = state.compareIds.includes(id);

  if (qvSaveBtn) {
    qvSaveBtn.classList.toggle("active", isSaved);
    qvSaveBtn.innerHTML = `<ion-icon name="${isSaved ? "heart" : "heart-outline"}"></ion-icon><span>${isSaved ? "Saved" : "Save"}</span>`;
  }
  if (qvCompareBtn) {
    qvCompareBtn.classList.toggle("active", isCompared);
    qvCompareBtn.innerHTML = `<ion-icon name="${isCompared ? "checkmark-circle" : "add-circle-outline"}"></ion-icon><span>${isCompared ? "Compared" : "Compare"}</span>`;
  }
}

function openQuickView(propertyId, initialTab = "gallery") {
  const prop = getPropertyById(propertyId);
  if (!prop) return;

  state.qvPropertyId = prop.id;
  state.qvSlideIndex = 0;

  if (qvStatusEl) qvStatusEl.textContent = `${prop.status} · ${prop.type}`;
  if (qvTitleEl) qvTitleEl.textContent = prop.title;
  if (qvPriceEl) qvPriceEl.innerHTML = `<strong>${formatCurrency(prop.price)}</strong>${escapeHtml(prop.priceUnit)}`;
  if (qvLocationEl) qvLocationEl.textContent = prop.location;
  if (qvDescEl) qvDescEl.textContent = prop.description;

  if (qvSpecsEl) {
    qvSpecsEl.innerHTML = `
      <li>${prop.bedrooms} Bedrooms</li>
      <li>${prop.bathrooms} Bathrooms</li>
      <li>${Number(prop.sqft).toLocaleString("en-US")} Sq Ft</li>
      <li>${escapeHtml(prop.type)}</li>
    `;
  }

  if (qvAmenitiesEl) {
    qvAmenitiesEl.innerHTML = prop.amenities.map((a) => `<span class="hv-tag">${escapeHtml(a)}</span>`).join("");
  }

  if (qvAgentAvatarEl) qvAgentAvatarEl.src = prop.agent.avatar;
  if (qvAgentNameEl) qvAgentNameEl.textContent = prop.agent.name;
  if (qvAgentRoleEl) qvAgentRoleEl.textContent = prop.agent.title;
  if (qvMessageEl) {
    qvMessageEl.value = `Hi ${prop.agent.name}, I would like to schedule a viewing for "${prop.title}" (${prop.location}).`;
  }

  // Virtual tour stops
  const stops = prop.tourStops || [{ label: "Main View", caption: prop.title, image: prop.photos[0] }];
  if (qvTourImgEl) qvTourImgEl.src = stops[0].image;
  if (qvTourCaptionEl) qvTourCaptionEl.textContent = stops[0].caption;
  if (qvTourStopsEl) {
    qvTourStopsEl.innerHTML = stops.map((stop, idx) => `
      <button class="hv-pill-btn ${idx === 0 ? "active" : ""}" type="button" data-tour-stop="${idx}">${escapeHtml(stop.label)}</button>
    `).join("");
  }

  // Floor plan rooms
  if (qvBlueprintEl) {
    const rooms = prop.rooms || [];
    qvBlueprintEl.innerHTML = rooms.map((r) => `
      <div class="hv-room-cell">
        <strong>${escapeHtml(r.name)}</strong>
        <span>${escapeHtml(r.size)}</span>
      </div>
    `).join("");
  }
  if (qvFloorplanTextEl) qvFloorplanTextEl.textContent = prop.floorPlanSummary || "";

  renderQuickViewSlide();
  syncQuickViewButtons();
  setQuickViewTab(initialTab);
  openModal("quick-view");
}

document.querySelectorAll("[data-qv-tab]").forEach((btn) => {
  btn.addEventListener("click", () => setQuickViewTab(btn.dataset.qvTab));
});

document.querySelector("[data-qv-prev]")?.addEventListener("click", () => {
  state.qvSlideIndex -= 1;
  renderQuickViewSlide();
});

document.querySelector("[data-qv-next]")?.addEventListener("click", () => {
  state.qvSlideIndex += 1;
  renderQuickViewSlide();
});

qvThumbsEl?.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-slide-index]");
  if (!btn) return;
  state.qvSlideIndex = Number(btn.dataset.slideIndex);
  renderQuickViewSlide();
});

qvTourStopsEl?.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-tour-stop]");
  if (!btn) return;
  const prop = getPropertyById(state.qvPropertyId);
  const stop = prop?.tourStops?.[Number(btn.dataset.tourStop)];
  if (!stop) return;
  if (qvTourImgEl) qvTourImgEl.src = stop.image;
  if (qvTourCaptionEl) qvTourCaptionEl.textContent = stop.caption;
  qvTourStopsEl.querySelectorAll("[data-tour-stop]").forEach((b) => b.classList.toggle("active", b === btn));
});

qvSaveBtn?.addEventListener("click", () => {
  if (state.qvPropertyId) toggleSaveProperty(state.qvPropertyId, qvSaveBtn);
});

qvCompareBtn?.addEventListener("click", () => {
  if (state.qvPropertyId) toggleCompareProperty(state.qvPropertyId);
});

/**
 * Profile / Activity Modal
 */
const profileSummaryEl = document.querySelector("[data-profile-summary]");

function updateProfileUI() {
  if (!profileSummaryEl) return;
  const recentEnquiries = state.enquiries.slice(0, 5);
  profileSummaryEl.innerHTML = `
    <div class="hv-profile-stats">
      <div class="hv-stat-card">
        <strong>${state.savedIds.length}</strong>
        <span>Saved Homes</span>
      </div>
      <div class="hv-stat-card">
        <strong>${state.compareIds.length}</strong>
        <span>In Comparison</span>
      </div>
      <div class="hv-stat-card">
        <strong>${state.customListings.length}</strong>
        <span>Your Listings</span>
      </div>
      <div class="hv-stat-card">
        <strong>${state.enquiries.length}</strong>
        <span>Enquiries Sent</span>
      </div>
    </div>

    <div class="hv-result-actions" style="margin-bottom: 18px;">
      <button class="hv-pill-btn" type="button" data-open-modal="saved">View Saved</button>
      <button class="hv-pill-btn" type="button" data-open-modal="compare">Open Comparison</button>
      <button class="hv-pill-btn" type="button" data-open-modal="add-listing">Add Listing</button>
    </div>

    <p class="hv-sublabel">Recent Enquiries</p>
    ${recentEnquiries.length === 0
      ? `<p class="hv-result-sub">No enquiries sent yet. Click "Make An Enquiry" or message an agent from any property.</p>`
      : `<div class="hv-enquiry-list">${recentEnquiries.map((item) => `
          <div class="hv-enquiry-item">
            <strong>${escapeHtml(item.subject)}</strong>
            <p>${escapeHtml(item.message)}</p>
            <small>${escapeHtml(item.dateLabel)}</small>
          </div>
        `).join("")}</div>`
    }
  `;
}

/**
 * Modal Manager
 */
const backdropEl = document.querySelector("[data-modal-backdrop]");
const allModals = document.querySelectorAll("[data-modal]");

function closeAllModals() {
  allModals.forEach((m) => { m.hidden = true; });
  if (backdropEl) backdropEl.hidden = true;
  document.body.style.overflow = "";
  state.activeModal = null;
}

function openModal(name) {
  allModals.forEach((m) => {
    m.hidden = m.dataset.modal !== name;
  });
  if (backdropEl) backdropEl.hidden = false;
  document.body.style.overflow = "hidden";
  state.activeModal = name;

  // Close mobile drawer if open
  navbar?.classList.remove("active");
  overlay?.classList.remove("active");

  if (name === "search") {
    populateNeighborhoodOptions();
    runSearch();
    setTimeout(() => {
      try {
        searchInputEl?.focus({ preventScroll: true });
      } catch {
        searchInputEl?.focus();
      }
    }, 60);
  } else if (name === "saved") {
    updateSavedUI();
  } else if (name === "compare") {
    updateCompareUI();
  } else if (name === "profile") {
    updateProfileUI();
  }
}

backdropEl?.addEventListener("click", closeAllModals);

document.addEventListener("click", (e) => {
  const closeTrigger = e.target.closest("[data-close-modal]");
  if (closeTrigger) {
    closeAllModals();
    return;
  }

  const openTrigger = e.target.closest("[data-open-modal]");
  if (openTrigger) {
    openModal(openTrigger.dataset.openModal);
    return;
  }

  const openCompareBtn = e.target.closest("[data-open-compare]");
  if (openCompareBtn) {
    if (state.compareIds.length < 2) {
      showToast("Select at least 2 properties to compare side by side.");
    }
    openModal("compare");
    return;
  }

  const removeCompareBtn = e.target.closest("[data-remove-compare]");
  if (removeCompareBtn) {
    toggleCompareProperty(removeCompareBtn.dataset.removeCompare);
    return;
  }

  const clearCompareBtn = e.target.closest("[data-clear-compare]");
  if (clearCompareBtn) {
    state.compareIds = [];
    saveJSON(STORAGE_KEYS.compare, state.compareIds);
    syncAllViews();
    showToast("Cleared comparison list.");
    return;
  }

  const actionEl = e.target.closest("[data-action]");
  if (!actionEl) return;
  const card = actionEl.closest("[data-property-id]");
  const propertyId = card?.dataset.propertyId;
  const action = actionEl.dataset.action;

  if (action === "quick-view" && propertyId) {
    e.preventDefault();
    openQuickView(propertyId, actionEl.dataset.tab || "gallery");
  } else if (action === "toggle-save" && propertyId) {
    e.preventDefault();
    toggleSaveProperty(propertyId, actionEl);
  } else if (action === "toggle-compare" && propertyId) {
    e.preventDefault();
    toggleCompareProperty(propertyId);
  } else if (action === "filter-location") {
    e.preventDefault();
    openModal("search");
    if (searchNeighborhoodEl) {
      searchNeighborhoodEl.value = actionEl.dataset.location || "";
      runSearch();
    }
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && state.activeModal) {
    closeAllModals();
  }
});

document.querySelector("[data-clear-saved]")?.addEventListener("click", () => {
  state.savedIds = [];
  saveJSON(STORAGE_KEYS.saved, state.savedIds);
  syncAllViews();
  showToast("Cleared all saved properties.");
});

document.querySelector("[data-compare-saved]")?.addEventListener("click", () => {
  if (state.savedIds.length < 2) {
    showToast("Save at least 2 properties to compare them.");
    return;
  }
  state.compareIds = state.savedIds.slice(0, 3);
  saveJSON(STORAGE_KEYS.compare, state.compareIds);
  syncAllViews();
  openModal("compare");
});

/**
 * Validated Forms: Agent Contact, General Enquiry, Add Listing
 */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function setFormError(form, message) {
  const errEl = form.querySelector("[data-form-error]");
  if (!errEl) return;
  if (message) {
    errEl.textContent = message;
    errEl.hidden = false;
  } else {
    errEl.textContent = "";
    errEl.hidden = true;
  }
}

function recordEnquiry(subject, message) {
  state.enquiries.unshift({
    subject,
    message,
    dateLabel: new Date().toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })
  });
  saveJSON(STORAGE_KEYS.enquiries, state.enquiries.slice(0, 20));
}

// Quick-View Agent Contact Form
document.querySelector("[data-qv-contact-form]")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.currentTarget;
  const data = new FormData(form);
  const name = String(data.get("name") || "").trim();
  const email = String(data.get("email") || "").trim();
  const phone = String(data.get("phone") || "").trim();
  const message = String(data.get("message") || "").trim();

  if (name.length < 2) return setFormError(form, "Please enter your full name.");
  if (!isValidEmail(email)) return setFormError(form, "Please enter a valid email address.");
  if (phone.replace(/\D/g, "").length < 7) return setFormError(form, "Please enter a valid phone number.");
  if (message.length < 8) return setFormError(form, "Please enter a short message (at least 8 characters).");

  setFormError(form, "");
  const prop = getPropertyById(state.qvPropertyId);
  recordEnquiry(`Viewing Request: ${prop ? prop.title : "Property"}`, `${name} (${email}) — ${message}`);
  form.reset();
  if (qvMessageEl && prop) {
    qvMessageEl.value = `Hi ${prop.agent.name}, I would like to schedule a viewing for "${prop.title}" (${prop.location}).`;
  }
  showToast("Your message was sent to the agent!", "success");
});

// General Enquiry Form
document.querySelector("[data-enquiry-form]")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.currentTarget;
  const data = new FormData(form);
  const name = String(data.get("name") || "").trim();
  const email = String(data.get("email") || "").trim();
  const phone = String(data.get("phone") || "").trim();
  const interest = String(data.get("interest") || "General Advice");
  const message = String(data.get("message") || "").trim();

  if (name.length < 2) return setFormError(form, "Please enter your full name.");
  if (!isValidEmail(email)) return setFormError(form, "Please enter a valid email address.");
  if (phone.replace(/\D/g, "").length < 7) return setFormError(form, "Please enter a valid phone number.");
  if (message.length < 10) return setFormError(form, "Please describe what you are looking for (at least 10 characters).");

  setFormError(form, "");
  recordEnquiry(`Enquiry: ${interest}`, `${name} (${email}) — ${message}`);
  form.reset();
  closeAllModals();
  showToast("Thank you! Your enquiry has been submitted.", "success");
});

// Add Listing Form
document.querySelector("[data-add-listing-form]")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.currentTarget;
  const data = new FormData(form);
  const title = String(data.get("title") || "").trim();
  const status = String(data.get("status") || "For Rent");
  const type = String(data.get("type") || "Apartment");
  const price = Number(data.get("price") || 0);
  const location = String(data.get("location") || "").trim();
  const bedrooms = Number(data.get("bedrooms") || 0);
  const bathrooms = Number(data.get("bathrooms") || 0);
  const sqft = Number(data.get("sqft") || 0);
  const image = String(data.get("image") || "./assets/images/property-1.jpg");
  const description = String(data.get("description") || "").trim();
  const amenities = data.getAll("amenities").map(String);

  if (title.length < 4) return setFormError(form, "Please enter a property title (at least 4 characters).");
  if (!Number.isFinite(price) || price < 100) return setFormError(form, "Please enter a valid price of at least $100.");
  if (location.length < 3) return setFormError(form, "Please enter a neighborhood or city.");
  if (bedrooms < 1 || bathrooms < 1 || sqft < 200) return setFormError(form, "Please enter valid bedrooms, bathrooms, and square footage.");
  if (description.length < 15) return setFormError(form, "Please provide a description (at least 15 characters).");

  setFormError(form, "");

  const newProp = {
    id: `custom-${Date.now()}`,
    title,
    status,
    type,
    price,
    priceUnit: status === "For Rent" ? "/Month" : "",
    location,
    bedrooms,
    bathrooms,
    sqft,
    description,
    agent: { name: "Priya Nair", title: "Senior Luxury Consultant", avatar: "./assets/images/author.jpg", phone: "+91 98450 12345", email: "priya.nair@homeverse.in" },
    photos: [image, "./assets/images/about-banner-1.png", "./assets/images/about-banner-2.jpg"],
    tourStops: [
      { label: "Main View", caption: `${title} — Featured residence view`, image },
      { label: "Interior", caption: `${title} — Interior finishes`, image: "./assets/images/about-banner-1.png" }
    ],
    floorPlanSummary: `${bedrooms} bedrooms, ${bathrooms} bathrooms across ${sqft.toLocaleString("en-US")} sq ft in ${location}.`,
    rooms: [
      { name: "Living Area", size: "Open Plan" },
      { name: `${bedrooms} Bedrooms`, size: "Private Wing" },
      { name: `${bathrooms} Bathrooms`, size: "Modern Fixtures" }
    ],
    amenities: amenities.length ? amenities : ["Smart Home"]
  };

  state.customListings.unshift(newProp);
  saveJSON(STORAGE_KEYS.custom, state.customListings);
  form.reset();
  closeAllModals();
  renderPropertyList();
  syncAllViews();
  document.getElementById("property")?.scrollIntoView({ behavior: "smooth" });
  showToast(`Published "${newProp.title}" to Featured Listings!`, "success");
});

function syncAllViews() {
  updateCardStates();
  populateNeighborhoodOptions();
  updateSavedUI();
  updateCompareUI();
  syncQuickViewButtons();
  if (state.activeModal === "search") runSearch();
  if (state.activeModal === "profile") updateProfileUI();
}

/**
 * Interactive Leaflet Map variables
 */
let propertyMapInstance = null;
let propertyMarkers = [];

// Initialize app
renderPropertyList();
syncAllViews();

/**
 * Filter Tabs, Sorting & Amenity Filters
 */
document.querySelectorAll("[data-prop-filter]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-prop-filter]").forEach((b) => b.classList.toggle("active", b === btn));
    state.propertyFilter = btn.dataset.propFilter;
    state.amenityFilter = null;
    renderPropertyList(true);
    updateCardStates();
  });
});

const propSortSelect = document.querySelector("[data-prop-sort]");
propSortSelect?.addEventListener("change", (e) => {
  state.propertySort = e.target.value;
  renderPropertyList(true);
  updateCardStates();
});

document.querySelectorAll("[data-amenity-filter]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const amenity = btn.dataset.amenityFilter;
    state.amenityFilter = amenity;
    document.querySelectorAll("[data-prop-filter]").forEach((b) => b.classList.remove("active"));
    showToast(`Filtering listings with "${amenity}"`, "info");
    renderPropertyList(true);
    updateCardStates();
    document.getElementById("property")?.scrollIntoView({ behavior: "smooth" });
  });
});

document.addEventListener("click", (e) => {
  if (e.target.closest("[data-reset-prop-filter]")) {
    state.propertyFilter = "all";
    state.amenityFilter = null;
    document.querySelector('[data-prop-filter="all"]')?.classList.add("active");
    renderPropertyList(true);
    updateCardStates();
  }
});

/**
 * Interactive Leaflet Map
 */
const mapToggleBtn = document.querySelector("[data-toggle-map]");
const mapWrapper = document.querySelector("[data-property-map-wrap]");

mapToggleBtn?.addEventListener("click", () => {
  if (!mapWrapper) return;
  const isHidden = mapWrapper.hidden;
  mapWrapper.hidden = !isHidden;
  mapToggleBtn.classList.toggle("active", isHidden);
  if (isHidden) {
    setTimeout(() => {
      initPropertyMap();
      propertyMapInstance?.invalidateSize();
    }, 100);
  }
});

function initPropertyMap() {
  if (propertyMapInstance || !window.L || !document.getElementById("propertyMap")) return;

  propertyMapInstance = L.map("propertyMap").setView([20.5937, 78.9629], 5);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
  }).addTo(propertyMapInstance);

  updatePropertyMap();
}

function updatePropertyMap() {
  if (!propertyMapInstance || !window.L) return;

  propertyMarkers.forEach((m) => propertyMapInstance.removeLayer(m));
  propertyMarkers = [];

  const list = getFilteredSortedProperties();
  const bounds = [];

  list.forEach((prop) => {
    const lat = prop.lat || 12.9716;
    const lng = prop.lng || 77.5946;
    bounds.push([lat, lng]);

    const marker = L.marker([lat, lng]).addTo(propertyMapInstance);
    marker.bindPopup(`
      <div style="font-size: 0.85rem; max-width: 180px;">
        <img src="${escapeHtml(prop.photos[0])}" alt="" style="width: 100%; height: 80px; object-fit: cover; border-radius: 4px; margin-bottom: 4px;">
        <strong>${escapeHtml(prop.title)}</strong><br>
        <span style="color: #ff5a3c; font-weight: 700;">${formatCurrency(prop.price)}${escapeHtml(prop.priceUnit || "")}</span><br>
        <a href="property.html?id=${escapeHtml(prop.id)}" style="color: #0d263b; font-weight: 600; text-decoration: underline;">View Full Details &rarr;</a>
      </div>
    `);

    // Hover sync with card
    const cardEl = propertyListEl?.querySelector(`[data-property-id="${prop.id}"]`);
    if (cardEl) {
      cardEl.addEventListener("mouseenter", () => marker.openPopup());
    }

    propertyMarkers.push(marker);
  });

  if (bounds.length > 0) {
    propertyMapInstance.fitBounds(bounds, { padding: [40, 40], maxZoom: 13 });
  }
}

/**
 * Mortgage & Rent Affordability Calculator (INR Standards)
 */
const calcPriceInput = document.getElementById("calcPrice");
const calcDownInput = document.getElementById("calcDownPayment");
const calcInterestInput = document.getElementById("calcInterest");
const calcTenureInput = document.getElementById("calcTenure");

const calcPriceVal = document.getElementById("calcPriceVal");
const calcDownVal = document.getElementById("calcDownVal");
const calcInterestVal = document.getElementById("calcInterestVal");
const calcTenureVal = document.getElementById("calcTenureVal");

const calcMonthlyTotal = document.getElementById("calcMonthlyTotal");
const calcPrincipalInterest = document.getElementById("calcPrincipalInterest");
const calcPropertyTax = document.getElementById("calcPropertyTax");
const calcInsurance = document.getElementById("calcInsurance");

function calculateMortgage() {
  if (!calcPriceInput || !calcMonthlyTotal) return;

  const price = Number(calcPriceInput.value);
  const downPct = Number(calcDownInput.value);
  const interestRate = Number(calcInterestInput.value);
  const tenureYears = Number(calcTenureInput.value);

  const downAmount = price * (downPct / 100);
  const loanPrincipal = price - downAmount;

  calcPriceVal.textContent = formatCurrency(price);
  calcDownVal.textContent = `${downPct}% (${formatCurrency(Math.round(downAmount))})`;
  calcInterestVal.textContent = `${interestRate}% p.a.`;
  calcTenureVal.textContent = `${tenureYears} Years`;

  const monthlyRate = interestRate / 100 / 12;
  const numPayments = tenureYears * 12;

  let monthlyPAndI = 0;
  if (monthlyRate > 0) {
    monthlyPAndI = (loanPrincipal * (monthlyRate * Math.pow(1 + monthlyRate, numPayments))) /
      (Math.pow(1 + monthlyRate, numPayments) - 1);
  } else {
    monthlyPAndI = loanPrincipal / numPayments;
  }

  const estTax = (price * 0.005) / 12; // Standard Indian property tax & maintenance estimate
  const estInsurance = (price * 0.0015) / 12;
  const totalMonthly = monthlyPAndI + estTax + estInsurance;

  calcMonthlyTotal.textContent = `₹${Math.round(totalMonthly).toLocaleString("en-IN")}/mo`;
  calcPrincipalInterest.textContent = `₹${Math.round(monthlyPAndI).toLocaleString("en-IN")}`;
  calcPropertyTax.textContent = `₹${Math.round(estTax).toLocaleString("en-IN")}`;
  calcInsurance.textContent = `₹${Math.round(estInsurance).toLocaleString("en-IN")}`;
}

document.querySelectorAll("[data-calc-input]").forEach((input) => {
  input.addEventListener("input", calculateMortgage);
  input.addEventListener("change", calculateMortgage);
});
calculateMortgage();

/**
 * Carousel Navigation & Dots Controls
 */
function setupCarousels() {
  document.querySelectorAll("[data-carousel-nav]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.carouselTarget;
      const container = target === "property"
        ? document.querySelector("[data-property-list]")
        : document.querySelector("[data-blog-list]");
      if (!container) return;
      const scrollAmount = container.clientWidth * 0.8;
      container.scrollBy({
        left: btn.dataset.carouselNav === "next" ? scrollAmount : -scrollAmount,
        behavior: "smooth"
      });
      setTimeout(() => updateCarouselDots(target), 300);
    });
  });
}

function updateCarouselDots(target) {
  const container = target === "property"
    ? document.querySelector("[data-property-list]")
    : document.querySelector("[data-blog-list]");
  const dotsContainer = document.querySelector(`[data-carousel-dots="${target}"]`);
  if (!container || !dotsContainer) return;

  const items = container.querySelectorAll("li");
  const count = Math.min(items.length, 6);
  if (count <= 1) {
    dotsContainer.innerHTML = "";
    return;
  }

  dotsContainer.innerHTML = Array.from({ length: count }, (_, i) => `
    <button class="carousel-dot ${i === 0 ? "active" : ""}" type="button" data-dot-index="${i}" aria-label="Go to slide ${i + 1}"></button>
  `).join("");

  dotsContainer.querySelectorAll(".carousel-dot").forEach((dot) => {
    dot.addEventListener("click", () => {
      const idx = Number(dot.dataset.dotIndex);
      const scrollPos = (container.scrollWidth / count) * idx;
      container.scrollTo({ left: scrollPos, behavior: "smooth" });
      dotsContainer.querySelectorAll(".carousel-dot").forEach((d) => d.classList.toggle("active", d === dot));
    });
  });
}
setupCarousels();

/**
 * Dynamic Blog Feeds Loader
 */
async function loadBlogFeeds() {
  const blogListEl = document.querySelector("[data-blog-list]");
  if (!blogListEl) return;

  try {
    const res = await fetch("./assets/data/blogs.json");
    const blogs = await res.json();
    blogListEl.innerHTML = blogs.map((b) => `
      <li>
        <div class="blog-card">
          <figure class="card-banner">
            <a href="blog.html?id=${escapeHtml(b.id)}">
              <img src="${escapeHtml(b.image)}" alt="${escapeHtml(b.title)}" class="w-100">
            </a>
          </figure>

          <div class="blog-content">
            <div class="blog-content-top">
              <ul class="card-meta-list">
                <li>
                  <a href="agent.html" class="card-meta-link">
                    <ion-icon name="person"></ion-icon>
                    <span>by: ${escapeHtml(b.author)}</span>
                  </a>
                </li>
                <li>
                  <a href="blog.html?id=${escapeHtml(b.id)}" class="card-meta-link">
                    <ion-icon name="pricetags"></ion-icon>
                    <span>${escapeHtml(b.category)}</span>
                  </a>
                </li>
              </ul>

              <h3 class="h3 blog-title">
                <a href="blog.html?id=${escapeHtml(b.id)}">${escapeHtml(b.title)}</a>
              </h3>
            </div>

            <div class="blog-content-bottom">
              <div class="publish-date">
                <ion-icon name="calendar"></ion-icon>
                <time datetime="${escapeHtml(b.date)}">${escapeHtml(b.dateFormatted)}</time>
              </div>

              <a href="blog.html?id=${escapeHtml(b.id)}" class="read-more-btn">Read More</a>
            </div>
          </div>
        </div>
      </li>
    `).join("");
    updateCarouselDots("blog");
  } catch (err) {
    // Keep fallback markup if fetch fails
  }
}
loadBlogFeeds();

/**
 * Animated Counters & Scroll Reveal
 */
function setupScrollAnimations() {
  const counters = document.querySelectorAll(".counter[data-counter-target]");
  if (counters.length > 0 && "IntersectionObserver" in window) {
    const counterObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const target = Number(entry.target.dataset.counterTarget);
        let current = 0;
        const step = Math.ceil(target / 40);
        const timer = setInterval(() => {
          current += step;
          if (current >= target) {
            entry.target.textContent = target.toLocaleString();
            clearInterval(timer);
          } else {
            entry.target.textContent = current.toLocaleString();
          }
        }, 25);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.3 });

    counters.forEach((c) => counterObserver.observe(c));
  }

  // Back to top button
  const backToTopBtn = document.querySelector("[data-back-to-top]");
  window.addEventListener("scroll", () => {
    if (!backToTopBtn) return;
    backToTopBtn.hidden = window.scrollY < 450;
  });

  backToTopBtn?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // Reveal elements on scroll
  const revealElements = document.querySelectorAll("section:not(.hero)");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
        }
      });
    }, { threshold: 0.1 });

    revealElements.forEach((el) => {
      el.classList.add("reveal-on-scroll");
      revealObserver.observe(el);
    });
  }
}
setupScrollAnimations();

/**
 * Magnetic Buttons Micro-Interaction
 */
function initMagneticButtons() {
  const magneticSelector = ".btn, .header-add-btn, .header-top-btn, .cta-btn, .cmd-palette-btn, [data-magnetic]";
  const buttons = document.querySelectorAll(magneticSelector);

  buttons.forEach((btn) => {
    if (btn.dataset.magneticBound) return;
    btn.dataset.magneticBound = "true";
    btn.classList.add("magnetic-btn");
    let rafId = null;

    btn.addEventListener("mousemove", (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - (rect.left + rect.width / 2);
      const y = e.clientY - (rect.top + rect.height / 2);

      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const moveX = (x / (rect.width / 2)) * 4.5;
        const moveY = (y / (rect.height / 2)) * 3.5;
        btn.style.transform = `translate3d(${moveX.toFixed(1)}px, ${moveY.toFixed(1)}px, 0)`;
      });
    }, { passive: true });

    btn.addEventListener("mouseleave", () => {
      if (rafId) cancelAnimationFrame(rafId);
      btn.style.transform = "translate3d(0, 0, 0)";
    });
  });
}
initMagneticButtons();

/**
 * Command Palette (Ctrl+K / Cmd+K)
 */
function initCommandPalette() {
  let backdrop = document.querySelector("[data-cmd-backdrop]");
  let palette = document.querySelector("[data-cmd-palette]");

  if (!palette) {
    backdrop = document.createElement("div");
    backdrop.className = "hv-cmd-backdrop";
    backdrop.dataset.cmdBackdrop = "true";
    backdrop.hidden = true;

    palette = document.createElement("div");
    palette.className = "hv-cmd-palette";
    palette.dataset.cmdPalette = "true";
    palette.setAttribute("role", "dialog");
    palette.setAttribute("aria-modal", "true");
    palette.setAttribute("aria-label", "Command Palette");
    palette.hidden = true;
    palette.innerHTML = `
      <div class="hv-cmd-header">
        <ion-icon name="search-outline" class="hv-cmd-icon"></ion-icon>
        <input type="search" class="hv-cmd-input" data-cmd-input placeholder="Search properties, jump to sections, or toggle theme..." autocomplete="off" spellcheck="false">
        <kbd class="hv-cmd-badge">ESC</kbd>
      </div>
      <div class="hv-cmd-body" data-cmd-results></div>
      <div class="hv-cmd-footer">
        <span><kbd>↑</kbd> <kbd>↓</kbd> navigate</span>
        <span><kbd>↵</kbd> select</span>
        <span><kbd>esc</kbd> close</span>
      </div>
    `;

    document.body.appendChild(backdrop);
    document.body.appendChild(palette);
  }

  const input = palette.querySelector("[data-cmd-input]");
  const resultsContainer = palette.querySelector("[data-cmd-results]");
  let activeIndex = 0;
  let currentFilteredItems = [];

  function getCommandItems() {
    const isHomePage = window.location.pathname.endsWith("index.html") || window.location.pathname.endsWith("/") || !window.location.pathname.includes(".html");
    const prefix = isHomePage ? "" : "index.html";

    const baseItems = [
      { group: "Navigation", title: "Featured Properties", subtitle: "Browse luxury rental and purchase listings", icon: "home-outline", tag: "Section", action: () => { window.location.href = `${prefix}#property`; } },
      { group: "Navigation", title: "Mortgage & Affordability Calculator", subtitle: "Estimate monthly mortgage, tax, & insurance payments", icon: "calculator-outline", tag: "Tool", action: () => { window.location.href = `${prefix}#calculator`; } },
      {
        group: "Navigation", title: "Interactive Leaflet Property Map", subtitle: "View listings pinned on dynamic OpenStreetMap", icon: "map-outline", tag: "Map", action: () => {
          window.location.href = `${prefix}#property`;
          const mapWrap = document.querySelector("[data-property-map-wrap]");
          if (mapWrap && mapWrap.hidden) {
            document.querySelector("[data-toggle-map]")?.click();
          }
        }
      },
      { group: "Navigation", title: "Our Services & Agency Focus", subtitle: "Buy a home, rent a home, and sell properties", icon: "layers-outline", tag: "Section", action: () => { window.location.href = `${prefix}#service`; } },
      { group: "Navigation", title: "About Homeverse Agency", subtitle: "Learn about our 39,000+ experts across 70 countries", icon: "information-circle-outline", tag: "Section", action: () => { window.location.href = `${prefix}#about`; } },
      { group: "Navigation", title: "Contact Support & Inquiries", subtitle: "Get in touch with customer support 24/7", icon: "mail-outline", tag: "Contact", action: () => { window.location.href = `${prefix}#contact`; } },

      { group: "Pages", title: "Agent Profile — Priya Nair", subtitle: "Senior Luxury Consultant (14+ Years, ₹450 Cr+ Sold)", icon: "person-outline", tag: "Agent", action: () => { window.location.href = "agent.html"; } },
      { group: "Pages", title: "Blog: Emerging Tech Corridors", subtitle: "Investing in Bengaluru & Hyderabad IT hubs", icon: "newspaper-outline", tag: "Article", action: () => { window.location.href = "blog.html?id=blog-1"; } },
      { group: "Pages", title: "Blog: RERA Verification Guide", subtitle: "Essential legal checklist for Indian land & flat buyers", icon: "trending-up-outline", tag: "Article", action: () => { window.location.href = "blog.html?id=blog-2"; } },
      { group: "Pages", title: "Blog: Modern Vaastu Architecture", subtitle: "Blending biophilic design with Indian traditions", icon: "color-wand-outline", tag: "Article", action: () => { window.location.href = "blog.html?id=blog-3"; } },
      { group: "Pages", title: "Frequently Asked Questions (FAQ)", subtitle: "Listing verification, booking tours, and calculators", icon: "help-circle-outline", tag: "Help", action: () => { window.location.href = "faq.html"; } },

      { group: "Actions", title: "Add New Property Listing", subtitle: "Publish a custom property to the catalogue", icon: "add-circle-outline", tag: "Action", action: () => { if (typeof openModal === "function") openModal("add-listing"); } },
      { group: "Actions", title: "Open Saved Properties Shortlist", subtitle: `View your ${state.savedIds.length} bookmarked properties`, icon: "heart-outline", tag: "Wishlist", action: () => { if (typeof openModal === "function") openModal("saved"); } },
      { group: "Actions", title: "Compare Selected Properties", subtitle: "Side-by-side comparison matrix", icon: "git-compare-outline", tag: "Compare", action: () => { if (typeof openModal === "function") openModal("compare"); } },
      {
        group: "Actions", title: "Toggle Light / Dark Theme", subtitle: "Switch between modern dark & clean light mode", icon: "contrast-outline", tag: "Theme", action: () => {
          const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
          const next = current === "dark" ? "light" : "dark";
          applyTheme(next);
          showToast(`Switched to ${next} mode.`, "info");
        }
      }
    ];

    const props = getAllProperties().map((p) => ({
      group: "Properties",
      title: p.title,
      subtitle: `${formatCurrency(p.price)}${p.priceUnit || ""} • ${p.location} • ${p.bedrooms} Beds, ${p.bathrooms} Baths (${p.sqft} sqft)`,
      icon: "business-outline",
      tag: p.status,
      action: () => {
        if (typeof openQuickView === "function" && document.querySelector('[data-modal="quick-view"]')) {
          openQuickView(p.id);
        } else {
          window.location.href = `property.html?id=${p.id}`;
        }
      }
    }));

    return [...baseItems, ...props];
  }

  function renderResults(query = "") {
    const items = getCommandItems();
    const q = query.trim().toLowerCase();

    if (!q) {
      currentFilteredItems = items.slice(0, 10);
    } else {
      currentFilteredItems = items.filter((item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        item.tag.toLowerCase().includes(q)
      ).slice(0, 15);
    }

    if (currentFilteredItems.length === 0) {
      resultsContainer.innerHTML = `
        <div style="padding: 30px 20px; text-align: center; color: var(--cadet);">
          <ion-icon name="search-outline" style="font-size: 2rem; margin-bottom: 8px; opacity: 0.5;"></ion-icon>
          <p>No results found for "<strong>${escapeHtml(query)}</strong>"</p>
        </div>
      `;
      activeIndex = -1;
      return;
    }

    activeIndex = 0;
    let html = "";
    let lastGroup = "";

    currentFilteredItems.forEach((item, idx) => {
      if (item.group !== lastGroup) {
        lastGroup = item.group;
        html += `<div class="hv-cmd-group-title">${escapeHtml(lastGroup)}</div>`;
      }
      html += `
        <div class="hv-cmd-item ${idx === activeIndex ? "is-active" : ""}" data-cmd-idx="${idx}">
          <div class="hv-cmd-item-left">
            <ion-icon name="${escapeHtml(item.icon)}" class="hv-cmd-item-icon"></ion-icon>
            <div>
              <div class="hv-cmd-item-title">${escapeHtml(item.title)}</div>
              <div class="hv-cmd-item-subtitle">${escapeHtml(item.subtitle)}</div>
            </div>
          </div>
          <span class="hv-cmd-item-tag">${escapeHtml(item.tag)}</span>
        </div>
      `;
    });

    resultsContainer.innerHTML = html;
  }

  function updateActiveHighlight() {
    const itemEls = resultsContainer.querySelectorAll(".hv-cmd-item");
    itemEls.forEach((el, idx) => {
      const isActive = idx === activeIndex;
      el.classList.toggle("is-active", isActive);
      if (isActive) el.scrollIntoView({ block: "nearest" });
    });
  }

  function openPalette() {
    backdrop.hidden = false;
    palette.hidden = false;
    input.value = "";
    renderResults("");
    setTimeout(() => input.focus(), 50);
  }

  function closePalette() {
    backdrop.hidden = true;
    palette.hidden = true;
  }

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (palette.hidden) {
        openPalette();
      } else {
        closePalette();
      }
    } else if (e.key === "Escape" && !palette.hidden) {
      closePalette();
    }
  });

  input.addEventListener("input", (e) => {
    renderResults(e.target.value);
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (currentFilteredItems.length > 0) {
        activeIndex = (activeIndex + 1) % currentFilteredItems.length;
        updateActiveHighlight();
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (currentFilteredItems.length > 0) {
        activeIndex = (activeIndex - 1 + currentFilteredItems.length) % currentFilteredItems.length;
        updateActiveHighlight();
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (currentFilteredItems[activeIndex]) {
        const chosen = currentFilteredItems[activeIndex];
        closePalette();
        chosen.action();
      }
    }
  });

  resultsContainer.addEventListener("click", (e) => {
    const itemEl = e.target.closest("[data-cmd-idx]");
    if (!itemEl) return;
    const idx = Number(itemEl.dataset.cmdIdx);
    if (currentFilteredItems[idx]) {
      const chosen = currentFilteredItems[idx];
      closePalette();
      chosen.action();
    }
  });

  backdrop.addEventListener("click", closePalette);

  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-cmd-trigger]")) {
      e.preventDefault();
      openPalette();
    }
  });
}
initCommandPalette();

