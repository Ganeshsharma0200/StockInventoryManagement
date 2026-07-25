export const STORAGE_KEYS = {
  niches: "jle_niches",
  markets: "jle_markets",
  leads: "jle_leads",
  settings: "jle_settings",
  dailySelection: "jle_daily_selection",
  stats: "jle_stats"
};

export const DEFAULT_SETTINGS = {
  geminiApiKey: "",
  geoapifyApiKey: "",
  yelpApiKey: "",
  foursquareApiKey: "",
  dailyLeadLimit: 25,
  delayMs: 1500,
  delayBetweenRequestsMs: 1500,
  defaultLeadSource: "overpass",
  preferredLeadSource: "overpass",
  enableGeminiValidation: true,
  geminiModel: "gemini-2.5-flash",
  useLocalServerFallback: true,
  localHelperUrl: "http://localhost:8787"
};

export const LEAD_SOURCES = [
  { id: "overpass", label: "Overpass API Free", requiresApiKey: false },
  { id: "geoapify", label: "Geoapify API", requiresApiKey: true },
  { id: "yelp", label: "Yelp API", requiresApiKey: true },
  { id: "foursquare", label: "Foursquare API", requiresApiKey: true },
  { id: "googleMapsManual", label: "Manual Google Maps Capture", requiresApiKey: false }
];

export const API_LEAD_SOURCE_IDS = ["overpass", "geoapify", "yelp", "foursquare"];

export const STATUS_PRIORITY = [
  "Sent",
  "Email Draft Ready",
  "Payment Link Ready",
  "Gumroad Product Created",
  "Payment Draft Ready",
  "Final Audio Ready",
  "Watermarked",
  "WAV Converted",
  "MP3 Created",
  "Jingle Lyrics Ready",
  "Business Description Ready",
  "Validated",
  "Email Found",
  "Website Found",
  "No Email Found",
  "Website Missing",
  "CORS Failed - Use Local Helper Server",
  "Website Failed",
  "Failed"
];

export const JINGLE_LYRICS_STATUS = [
  "Not Started",
  "Generating",
  "Jingle Lyrics Ready",
  "Jingle Lyrics Failed",
  "Business Description Missing",
  "Gemini API Key Missing"
];

export const AUDIO_STATUS = [
  "Not Started",
  "Lyrics Ready",
  "MP3 Created",
  "WAV Converted",
  "Watermark Added",
  "Final Audio Ready",
  "Audio Workflow Failed"
];

export const AUDIO_TOOL_URLS = {
  aiStudio: "https://aistudio.google.com/prompts",
  mp3ToWav: "https://cloudconvert.com/mp3-to-wav",
  watermarkTool: "https://theghostproduction.com/audio-watermark-tool/"
};

export const DEFAULT_WATERMARK_TEXT = "Made by Ganesh Sharma";

export const DEFAULT_WATERMARK_REPEAT_SECONDS = 5;

export const PAYMENT_STATUS = [
  "Not Started",
  "Payment Draft Ready",
  "Gumroad Product Created",
  "Payment Link Ready",
  "Payment Failed"
];

export const PAYMENT_CURRENCIES = [
  "USD",
  "INR",
  "GBP",
  "CAD",
  "AUD",
  "NZD",
  "EUR"
];

export const PAYMENT_TOOL_URLS = {
  gumroad: "https://gumroad.com/"
};

export const DEFAULT_PAYMENT_PRICE = "49";

export const DEFAULT_PAYMENT_CURRENCY = "USD";

export const SOCIAL_DIRECTORY_DOMAINS = [
  "facebook.com",
  "instagram.com",
  "twitter.com",
  "x.com",
  "linkedin.com",
  "yelp.com",
  "tripadvisor.com",
  "maps.google.com",
  "google.com",
  "googleusercontent.com"
];

export const COMMON_CONTACT_PATHS = [
  "",
  "/contact",
  "/contact-us",
  "/about",
  "/about-us",
  "/support",
  "/team",
  "/privacy",
  "/privacy-policy"
];

export const FAKE_EMAIL_BLACKLIST = [
  "example@example.com",
  "test@test.com",
  "admin@example.com",
  "email@example.com",
  "name@example.com",
  "name@domain.com",
  "yourname@example.com",
  "user@example.com",
  "info@example.com",
  "hello@example.com",
  "contact@example.com",
  "support@example.com",
  "sales@example.com",
  "no-reply@example.com",
  "noreply@example.com",
  "example@domain.com",
  "test@domain.com",
  "info@domain.com",
  "user@domain.com"
];

export const PLACEHOLDER_DOMAINS = [
  "example.com",
  "example.org",
  "example.net",
  "domain.com",
  "yourdomain.com",
  "test.com",
  "localhost"
];

export const BAD_EMAIL_PREFIXES = [
  "noreply",
  "no-reply",
  "donotreply",
  "do-not-reply",
  "privacy",
  "legal",
  "abuse",
  "webmaster",
  "postmaster"
];

export const GOOD_EMAIL_PREFIXES = [
  "sales",
  "marketing",
  "hello",
  "info",
  "contact",
  "office",
  "support",
  "bookings",
  "booking",
  "catering",
  "service",
  "admin"
];

export const FILE_EXTENSION_BLACKLIST = [
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".gif",
  ".svg",
  ".css",
  ".js"
];

// Each OSM criterion can be a single tag { key, value } or an AND group:
// { tags: [{ key, value }, { key, value }] }.
export const NICHES_TO_OSM_TAGS = {
  "coffee shops & cafes": [{ key: "amenity", value: "cafe" }],
  "fast food chains": [{ key: "amenity", value: "fast_food" }],
  "restaurants": [{ key: "amenity", value: "restaurant" }],
  "pizza delivery services": [
    { tags: [{ key: "amenity", value: "restaurant" }, { key: "cuisine", value: "pizza" }] },
    { tags: [{ key: "amenity", value: "fast_food" }, { key: "cuisine", value: "pizza" }] },
    { key: "cuisine", value: "pizza" }
  ],
  "bakeries & cake shops": [{ key: "shop", value: "bakery" }],
  "ice cream parlors": [{ key: "amenity", value: "ice_cream" }],
  "supermarkets": [{ key: "shop", value: "supermarket" }],
  "pharmacies": [{ key: "amenity", value: "pharmacy" }],
  "dental clinics": [{ key: "amenity", value: "dentist" }],
  "gyms & fitness centers": [{ key: "leisure", value: "fitness_centre" }],
  "auto repair shops": [{ key: "shop", value: "car_repair" }],
  "car wash services": [{ key: "amenity", value: "car_wash" }],
  "hair salons & barbershops": [{ key: "shop", value: "hairdresser" }],
  "hair salons": [{ key: "shop", value: "hairdresser" }],
  "jewelry stores": [{ key: "shop", value: "jewelry" }],
  "hotels": [{ key: "tourism", value: "hotel" }],
  "driving schools": [{ key: "amenity", value: "driving_school" }],
  "plumbing services": [{ key: "craft", value: "plumber" }],
  "electrician services": [{ key: "craft", value: "electrician" }],
  "roofing services": [{ key: "craft", value: "roofer" }],
  "cleaning & maid services": [{ key: "shop", value: "cleaning" }],
  "lawn care & landscaping": [{ key: "shop", value: "garden_centre" }, { key: "craft", value: "landscaper" }],
  "moving & relocation companies": [{ key: "office", value: "moving_company" }],
  "real estate agencies": [{ key: "office", value: "estate_agent" }],
  "travel agencies & tour operators": [{ key: "shop", value: "travel_agency" }],
  "furniture stores": [{ key: "shop", value: "furniture" }],
  "toy stores": [{ key: "shop", value: "toys" }],
  "pet supply stores": [{ key: "shop", value: "pet" }],
  "hardware & tools stores": [{ key: "shop", value: "hardware" }],
  "clothing brands & boutiques": [{ key: "shop", value: "clothes" }],
  "footwear & shoe brands": [{ key: "shop", value: "shoes" }],
  "electronics retailers": [{ key: "shop", value: "electronics" }],
  "office supply stores": [{ key: "shop", value: "stationery" }],
  "car dealerships": [{ key: "shop", value: "car" }],
  "tire shops": [{ key: "shop", value: "tyres" }],
  "towing services": [{ key: "amenity", value: "towing" }],
  "car rental agencies": [{ key: "amenity", value: "car_rental" }],
  "optometrists / vision centers": [{ key: "healthcare", value: "optometrist" }],
  "yoga studios": [{ key: "leisure", value: "fitness_centre" }],
  "chiropractic clinics": [{ key: "healthcare", value: "chiropractor" }],
  "spa & massage centers": [{ key: "shop", value: "massage" }],
  "daycare centers": [{ key: "amenity", value: "childcare" }],
  "private schools & kindergartens": [{ key: "amenity", value: "school" }],
  "internet service providers": [{ key: "office", value: "telecommunication" }]
};

export const OSM_NICHE_TAGS = NICHES_TO_OSM_TAGS;

export const GEOAPIFY_CATEGORY_MAP = {
  "coffee shops & cafes": "catering.cafe",
  "fast food chains": "catering.fast_food",
  "restaurants": "catering.restaurant",
  "pizza delivery services": "catering.restaurant",
  "bakeries & cake shops": "commercial.food_and_drink.bakery",
  "ice cream parlors": "catering.ice_cream",
  "supermarkets": "commercial.supermarket",
  "pharmacies": "healthcare.pharmacy",
  "dental clinics": "healthcare.dentist",
  "gyms & fitness centers": "sport.fitness",
  "auto repair shops": "commercial.vehicle.repair",
  "car wash services": "commercial.vehicle.car_wash",
  "hair salons & barbershops": "commercial.hairdresser",
  "hair salons": "commercial.hairdresser",
  "jewelry stores": "commercial.jewelry",
  "hotels": "tourism.hotel",
  "driving schools": "education.driving_school",
  "plumbing services": "service",
  "electrician services": "service",
  "roofing services": "service",
  "cleaning & maid services": "service.cleaning",
  "lawn care & landscaping": "commercial.garden",
  "moving & relocation companies": "service",
  "real estate agencies": "service.real_estate",
  "travel agencies & tour operators": "tourism.travel_agency",
  "furniture stores": "commercial.furniture",
  "toy stores": "commercial.toy_and_game",
  "pet supply stores": "commercial.pet",
  "hardware & tools stores": "commercial.hardware",
  "clothing brands & boutiques": "commercial.clothing",
  "footwear & shoe brands": "commercial.shoes",
  "electronics retailers": "commercial.electronics",
  "office supply stores": "commercial.stationery",
  "car dealerships": "commercial.vehicle",
  "tire shops": "commercial.vehicle",
  "car rental agencies": "rental.car",
  "optometrists / vision centers": "healthcare.optometrist",
  "yoga studios": "sport.fitness",
  "chiropractic clinics": "healthcare",
  "spa & massage centers": "commercial.health_and_beauty",
  "daycare centers": "education.childcare",
  "private schools & kindergartens": "education.school",
  "internet service providers": "service"
};

export const COUNTRY_NAME_ALIASES = {
  usa: "United States",
  "u.s.a.": "United States",
  us: "United States",
  "u.s.": "United States",
  uk: "United Kingdom",
  "u.k.": "United Kingdom"
};
