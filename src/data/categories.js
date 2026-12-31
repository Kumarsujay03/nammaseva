import {
  MdAcUnit,
  MdBackHand,
  MdBrush,
  MdCake,
  MdCarpenter,
  MdCelebration,
  MdCleaningServices,
  MdConstruction,
  MdContentCut,
  MdDryCleaning,
  MdElectricalServices,
  MdFace,
  MdFormatPaint,
  MdHandyman,
  MdHomeRepairService,
  MdLocalCarWash,
  MdPestControl,
  MdPets,
  MdPhoneAndroid,
  MdPhotoCamera,
  MdPlumbing,
  MdRestaurant,
  MdSchool,
  MdSelfImprovement,
  MdSpa,
  MdTwoWheeler,
} from "react-icons/md";

// `en` is also the value stored as a worker's profession and a job post's
// service, so existing records keep matching; never store `kn`.
// Latin terms match whole words (an optional plural "s" is allowed);
// Kannada terms match anywhere in the text.
export const categories = [
  {
    id: "electrician", en: "Electricians", kn: "ಎಲೆಕ್ಟ್ರಿಷಿಯನ್", icon: MdElectricalServices,
    descriptionEn: "Wiring, fans, switchboards and lights.", descriptionKn: "ವೈರಿಂಗ್, ಫ್ಯಾನ್, ಸ್ವಿಚ್‌ಬೋರ್ಡ್ ಮತ್ತು ದೀಪಗಳು.",
    terms: ["electrician", "electrical", "electric", "wiring", "rewiring", "switchboard", "switch board", "fan", "mcb", "inverter", "lighting", "led", "ಎಲೆಕ್ಟ್ರಿಷಿಯನ್", "ವಿದ್ಯುತ್", "ವೈರಿಂಗ್", "ಸ್ವಿಚ್"],
  },
  {
    id: "plumber", en: "Plumbers", kn: "ಪ್ಲಂಬರ್", icon: MdPlumbing,
    descriptionEn: "Leaks, taps, pipes and bathroom fittings.", descriptionKn: "ಸೋರಿಕೆ, ನಲ್ಲಿ, ಪೈಪ್ ಮತ್ತು ಸ್ನಾನಗೃಹದ ಫಿಟ್ಟಿಂಗ್.",
    terms: ["plumber", "plumbing", "pipe", "pipe fitting", "tap", "leak", "leak detection", "drain", "drainage", "water tank", "bathroom fitting", "bathroom repair", "ಪ್ಲಂಬರ್", "ಕೊಳಾಯಿ", "ನಲ್ಲಿ", "ಪೈಪ್"],
  },
  {
    id: "ac-repair", en: "AC Repair", kn: "ಎಸಿ ದುರಸ್ತಿ", icon: MdAcUnit,
    descriptionEn: "Service, gas charging and installation.", descriptionKn: "ಸರ್ವೀಸ್, ಗ್ಯಾಸ್ ತುಂಬಿಸುವುದು ಮತ್ತು ಅಳವಡಿಕೆ.",
    terms: ["ac", "ac repair", "ac service", "ac servicing", "air conditioner", "air conditioning", "gas charging", "cooling", "ಎಸಿ", "ಏಸಿ", "ಹವಾನಿಯಂತ್ರಕ"],
  },
  {
    id: "home-cleaning", en: "Home Cleaning", kn: "ಮನೆ ಸ್ವಚ್ಛತೆ", icon: MdCleaningServices,
    descriptionEn: "Deep cleaning for kitchen, bathroom and sofa.", descriptionKn: "ಅಡುಗೆಮನೆ, ಸ್ನಾನಗೃಹ, ಸೋಫಾ ಆಳವಾದ ಸ್ವಚ್ಛತೆ.",
    terms: ["home cleaning", "house cleaning", "deep cleaning", "kitchen cleaning", "bathroom cleaning", "sofa cleaning", "move-in cleaning", "home cleaner", "house cleaner", "cleaner", "housekeeping", "ಮನೆ ಸ್ವಚ್ಛತೆ", "ಸ್ವಚ್ಛತೆ", "ಸ್ವಚ್ಛಗೊಳಿಸುವ"],
  },
  {
    id: "carpenter", en: "Carpenters", kn: "ಕಾರ್ಪೆಂಟರ್", icon: MdCarpenter,
    descriptionEn: "Furniture, doors, wardrobes and repairs.", descriptionKn: "ಪೀಠೋಪಕರಣ, ಬಾಗಿಲು, ವಾರ್ಡ್‌ರೋಬ್ ಮತ್ತು ದುರಸ್ತಿ.",
    terms: ["carpenter", "carpentry", "furniture", "wood", "wooden", "wardrobe", "cabinet", "door", "plywood", "ಕಾರ್ಪೆಂಟರ್", "ಮರಗೆಲಸ", "ಬಡಗಿ", "ಪೀಠೋಪಕರಣ"],
  },
  {
    id: "painter", en: "Painters", kn: "ಪೇಂಟರ್", icon: MdFormatPaint,
    descriptionEn: "Interior, exterior and waterproofing.", descriptionKn: "ಒಳಾಂಗಣ, ಹೊರಾಂಗಣ ಬಣ್ಣ ಮತ್ತು ವಾಟರ್‌ಪ್ರೂಫಿಂಗ್.",
    terms: ["painter", "painting", "paint", "wall painting", "waterproofing", "texture", "distemper", "enamel", "ಪೇಂಟರ್", "ಬಣ್ಣ", "ಪೇಂಟಿಂಗ್"],
  },
  {
    id: "appliance-repair", en: "Appliance repair", kn: "ಉಪಕರಣ ದುರಸ್ತಿ", icon: MdHomeRepairService,
    descriptionEn: "Washing machine, fridge, geyser and TV.", descriptionKn: "ವಾಷಿಂಗ್ ಮಷೀನ್, ಫ್ರಿಜ್, ಗೀಸರ್ ಮತ್ತು ಟಿವಿ.",
    terms: ["appliance", "appliance repair", "washing machine", "refrigerator", "fridge", "microwave", "geyser", "water heater", "tv repair", "television", "mixer", "grinder", "water purifier", "ಉಪಕರಣ", "ವಾಷಿಂಗ್ ಮಷೀನ್", "ಫ್ರಿಜ್", "ಗೀಸರ್", "ಮಿಕ್ಸಿ"],
  },
  {
    id: "salon", en: "Salon & Grooming", kn: "ಸಲೂನ್ ಮತ್ತು ಗ್ರೂಮಿಂಗ್", icon: MdContentCut,
    descriptionEn: "Haircut, shave and grooming at home.", descriptionKn: "ಮನೆಯಲ್ಲೇ ಕ್ಷೌರ, ಶೇವಿಂಗ್ ಮತ್ತು ಗ್ರೂಮಿಂಗ್.",
    terms: ["salon", "salon for men", "salon for women", "barber", "haircut", "hair cut", "hair colour", "hair color", "beard", "shave", "shaving", "men's grooming", "ಸಲೂನ್", "ಕ್ಷೌರ", "ಗ್ರೂಮಿಂಗ್", "ಹೇರ್‌ಕಟ್"],
  },
  {
    id: "pest-control", en: "Pest Control", kn: "ಕೀಟ ನಿಯಂತ್ರಣ", icon: MdPestControl,
    descriptionEn: "Cockroaches, termites and mosquitoes.", descriptionKn: "ಜಿರಳೆ, ಗೆದ್ದಲು ಮತ್ತು ಸೊಳ್ಳೆ ನಿಯಂತ್ರಣ.",
    terms: ["pest control", "pest", "termite", "cockroach", "bed bug", "bedbug", "mosquito", "rodent", "ಕೀಟ ನಿಯಂತ್ರಣ", "ಕೀಟ", "ಗೆದ್ದಲು", "ಜಿರಳೆ", "ಸೊಳ್ಳೆ"],
  },
  {
    id: "mechanic", en: "Mechanics", kn: "ಮೆಕ್ಯಾನಿಕ್", icon: MdTwoWheeler,
    descriptionEn: "Two-wheeler and car repairs.", descriptionKn: "ದ್ವಿಚಕ್ರ ಮತ್ತು ಕಾರು ದುರಸ್ತಿ.",
    terms: ["mechanic", "two-wheeler", "two wheeler", "bike repair", "bike service", "car repair", "vehicle repair", "engine", "brake", "puncture", "oil change", "ಮೆಕ್ಯಾನಿಕ್", "ವಾಹನ ದುರಸ್ತಿ", "ಬೈಕ್ ದುರಸ್ತಿ"],
  },
  {
    id: "mason", en: "Masons", kn: "ಮೇಸ್ತ್ರಿ", icon: MdConstruction,
    descriptionEn: "Brickwork, plastering, tiles and flooring.", descriptionKn: "ಇಟ್ಟಿಗೆ ಕೆಲಸ, ಗಾರೆ, ಟೈಲ್ಸ್ ಮತ್ತು ನೆಲಹಾಸು.",
    terms: ["mason", "masonry", "brick", "brick laying", "plaster", "plastering", "tile", "tile work", "flooring", "construction", "ಮೇಸ್ತ್ರಿ", "ಗಾರೆ", "ಕಟ್ಟಡ", "ಇಟ್ಟಿಗೆ"],
  },
  {
    id: "other", en: "Other skilled workers", kn: "ಇತರ ನುರಿತ ಕೆಲಸಗಾರರು", icon: MdHandyman,
    descriptionEn: "Welding, grills and other skilled work.", descriptionKn: "ವೆಲ್ಡಿಂಗ್, ಗ್ರಿಲ್ ಮತ್ತು ಇತರ ಕೌಶಲ್ಯದ ಕೆಲಸ.",
    terms: ["other skilled worker", "skilled worker", "handyman", "welder", "welding", "fabrication", "grill", "railing", "ಇತರ ನುರಿತ", "ನುರಿತ ಕೆಲಸಗಾರ", "ವೆಲ್ಡರ್", "ವೆಲ್ಡಿಂಗ್"],
  },
  {
    id: "mehendi-artist", en: "Mehendi Artist", kn: "ಮೆಹೆಂದಿ ಕಲಾವಿದ", icon: MdBackHand, shortTerm: true,
    descriptionEn: "Mehendi designs for weddings and festivals.", descriptionKn: "ಮದುವೆ ಮತ್ತು ಹಬ್ಬಗಳಿಗೆ ಮೆಹೆಂದಿ ವಿನ್ಯಾಸಗಳು.",
    terms: ["mehendi", "mehndi", "henna", "mehendi artist", "mehndi artist", "ಮೆಹೆಂದಿ", "ಮೆಹಂದಿ", "ಗೋರಂಟಿ"],
  },
  {
    id: "home-baker", en: "Home Baker", kn: "ಮನೆ ಬೇಕರಿ", icon: MdCake, shortTerm: true,
    descriptionEn: "Cakes, cupcakes and cookies made to order.", descriptionKn: "ಆರ್ಡರ್‌ಗೆ ಕೇಕ್, ಕಪ್‌ಕೇಕ್ ಮತ್ತು ಕುಕೀಸ್ ತಯಾರಿ.",
    terms: ["baker", "baking", "bakes", "home baker", "cake", "cupcake", "cookies", "ಬೇಕರ್", "ಕೇಕ್", "ಬೇಕರಿ"],
  },
  {
    id: "photographer", en: "Photographer", kn: "ಛಾಯಾಗ್ರಾಹಕ", icon: MdPhotoCamera, shortTerm: true,
    descriptionEn: "Photos for birthdays and small events.", descriptionKn: "ಜನ್ಮದಿನ ಮತ್ತು ಸಣ್ಣ ಕಾರ್ಯಕ್ರಮಗಳಿಗೆ ಫೋಟೋ ಸೇವೆ.",
    terms: ["photographer", "photography", "photo", "portrait", "ಛಾಯಾಗ್ರಾಹಕ", "ಫೋಟೋಗ್ರಫಿ", "ಫೋಟೋ"],
  },
  {
    id: "makeup-artist", en: "Makeup Artist", kn: "ಮೇಕಪ್ ಕಲಾವಿದ", icon: MdFace, shortTerm: true,
    descriptionEn: "Makeup for functions and celebrations.", descriptionKn: "ಸಮಾರಂಭ ಮತ್ತು ಆಚರಣೆಗಳಿಗೆ ಮೇಕಪ್ ಸೇವೆ.",
    terms: ["makeup artist", "makeup", "bridal makeup", "ಮೇಕಪ್", "ಮೇಕಪ್ ಕಲಾವಿದ"],
  },
  {
    id: "tailoring-service", en: "Tailoring Service", kn: "ಟೈಲರಿಂಗ್ ಸೇವೆ", icon: MdDryCleaning, shortTerm: true,
    descriptionEn: "Clothing stitching and alterations.", descriptionKn: "ಬಟ್ಟೆ ಹೊಲಿಗೆ ಮತ್ತು ಅಳತೆ ಬದಲಾವಣೆ.",
    terms: ["tailor", "tailoring", "stitching", "alteration", "blouse", "ಟೈಲರ್", "ಹೊಲಿಗೆ", "ಬಟ್ಟೆ ಹೊಲಿಗೆ"],
  },
  {
    id: "tuition-teacher", en: "Tuition Teacher", kn: "ಟ್ಯೂಷನ್ ಶಿಕ್ಷಕ", icon: MdSchool, shortTerm: true,
    descriptionEn: "Short-term tuition for school students.", descriptionKn: "ಶಾಲಾ ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ಅಲ್ಪಾವಧಿ ಟ್ಯೂಷನ್.",
    terms: ["tutor", "tuition teacher", "tuition", "school teacher", "coaching", "ಟ್ಯೂಷನ್", "ಶಿಕ್ಷಕ", "ಬೋಧಕ"],
  },
  {
    id: "rangoli-artist", en: "Rangoli Artist", kn: "ರಂಗೋಲಿ ಕಲಾವಿದ", icon: MdBrush, shortTerm: true,
    descriptionEn: "Rangoli for festivals and functions.", descriptionKn: "ಹಬ್ಬ ಮತ್ತು ಸಮಾರಂಭಗಳಿಗೆ ರಂಗೋಲಿ.",
    terms: ["rangoli", "rangoli artist", "kolam", "ರಂಗೋಲಿ", "ರಂಗೋಲಿ ಕಲಾವಿದ"],
  },
  {
    id: "pet-sitter", en: "Pet Sitter", kn: "ಸಾಕುಪ್ರಾಣಿ ಆರೈಕೆದಾರ", icon: MdPets, shortTerm: true,
    descriptionEn: "Care for pets while owners are away.", descriptionKn: "ಮಾಲೀಕರು ಹೊರಗಿರುವಾಗ ಸಾಕುಪ್ರಾಣಿಗಳ ಆರೈಕೆ.",
    terms: ["pet sitter", "pet sitting", "pet care", "dog sitter", "dog walking", "cat care", "ಬೆಕ್ಕಿನ ಆರೈಕೆ", "ನಾಯಿ ಆರೈಕೆ", "ಸಾಕುಪ್ರಾಣಿ"],
  },
  {
    id: "car-washing", en: "Car Washing Service", kn: "ವಾಹನ ತೊಳೆಯುವ ಸೇವೆ", icon: MdLocalCarWash, shortTerm: true,
    descriptionEn: "Vehicle washing and cleaning at home.", descriptionKn: "ಮನೆಯಲ್ಲೇ ವಾಹನ ತೊಳೆಯುವ ಮತ್ತು ಸ್ವಚ್ಛಗೊಳಿಸುವ ಸೇವೆ.",
    terms: ["car wash", "car washing", "vehicle cleaning", "bike washing", "foam wash", "ವಾಹನ ತೊಳೆಯುವ", "ಕಾರು ತೊಳೆಯುವುದು"],
  },
  {
    id: "home-cook", en: "Home Cook", kn: "ಮನೆ ಅಡುಗೆಗಾರ", icon: MdRestaurant, shortTerm: true,
    descriptionEn: "Meals prepared for families on selected days.", descriptionKn: "ಆಯ್ದ ದಿನಗಳಲ್ಲಿ ಕುಟುಂಬಗಳಿಗೆ ಊಟ ತಯಾರಿಕೆ.",
    terms: ["home cook", "cook", "cooking", "meal preparation", "tiffin", "ಮನೆ ಅಡುಗೆ", "ಅಡುಗೆಗಾರ", "ಅಡುಗೆ"],
  },
  {
    id: "event-decorator", en: "Event Decorator", kn: "ಕಾರ್ಯಕ್ರಮ ಅಲಂಕಾರಕಾರ", icon: MdCelebration, shortTerm: true,
    descriptionEn: "Décor for birthdays and celebrations.", descriptionKn: "ಜನ್ಮದಿನ ಮತ್ತು ಆಚರಣೆಗಳಿಗೆ ಅಲಂಕಾರ.",
    terms: ["event decorator", "event decoration", "party decorator", "decorator", "decoration", "balloon", "ಕಾರ್ಯಕ್ರಮ ಅಲಂಕಾರ", "ಅಲಂಕಾರ"],
  },
  {
    id: "beauty-service", en: "Beauty Service Provider", kn: "ಸೌಂದರ್ಯ ಸೇವಾ ಪೂರೈಕೆದಾರ", icon: MdSpa, shortTerm: true,
    descriptionEn: "Permitted basic beauty services.", descriptionKn: "ಅನುಮತಿಸಲಾದ ಮೂಲ ಸೌಂದರ್ಯ ಸೇವೆಗಳು.",
    terms: ["beautician", "beauty service", "beauty provider", "facial", "threading", "waxing", "manicure", "pedicure", "ಸೌಂದರ್ಯ ಸೇವೆ", "ಸೌಂದರ್ಯ ತಜ್ಞ", "ಸೌಂದರ್ಯ"],
  },
  {
    id: "mobile-repair", en: "Mobile Repair Service", kn: "ಮೊಬೈಲ್ ದುರಸ್ತಿ ಸೇವೆ", icon: MdPhoneAndroid, shortTerm: true,
    descriptionEn: "Phone repairs by trained providers.", descriptionKn: "ತರಬೇತಿ ಪಡೆದ ಪೂರೈಕೆದಾರರಿಂದ ಫೋನ್ ದುರಸ್ತಿ.",
    terms: ["mobile repair", "phone repair", "mobile technician", "screen replacement", "ಮೊಬೈಲ್ ದುರಸ್ತಿ", "ಫೋನ್ ದುರಸ್ತಿ"],
  },
  {
    id: "yoga-instructor", en: "Yoga Instructor", kn: "ಯೋಗ ತರಬೇತುದಾರ", icon: MdSelfImprovement, shortTerm: true,
    descriptionEn: "Beginner yoga sessions with suitable qualifications.", descriptionKn: "ಸೂಕ್ತ ಅರ್ಹತೆಯೊಂದಿಗೆ ಆರಂಭಿಕ ಯೋಗ ತರಗತಿಗಳು.",
    terms: ["yoga instructor", "yoga teacher", "yoga", "pranayama", "meditation", "ಯೋಗ ತರಬೇತುದಾರ", "ಯೋಗ ಶಿಕ್ಷಕ", "ಯೋಗ"],
  },
];

export const mainCategories = categories.filter((category) => !category.shortTerm);
export const shortTermCategories = categories.filter((category) => category.shortTerm);

const LATIN = /^[\x20-\x7e]+$/;
const matchers = new Map();

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function termMatcher(term) {
  const lower = term.toLocaleLowerCase();
  if (!matchers.has(lower)) {
    matchers.set(lower, LATIN.test(lower)
      ? (() => {
        const pattern = new RegExp(`(^|[^a-z0-9])${escapeRegExp(lower)}s?(?=$|[^a-z0-9])`);
        return (text) => pattern.test(text);
      })()
      : (text) => text.includes(lower));
  }
  return matchers.get(lower);
}

function asList(value) {
  return Array.isArray(value) ? value : typeof value === "string" && value ? [value] : [];
}

export function getCategory(id) {
  return categories.find((category) => category.id === id) || null;
}

export function categoryLabel(category, language) {
  return language === "kn" ? category.kn : category.en;
}

// The label to show for a stored profession, in the page language.
export function professionLabel(profession, language) {
  const text = String(profession || "").trim();
  const category = categories.find((item) => item.en === text || item.kn === text);
  return category ? categoryLabel(category, language) : text;
}

export function workerMatchesCategory(worker, category) {
  if (!worker || !category) return false;
  const text = [worker.profession, ...asList(worker.skills)]
    .filter(Boolean)
    .join(" | ")
    .toLocaleLowerCase();
  if (!text) return false;
  return [category.en, category.kn, ...category.terms].some((term) => termMatcher(term)(text));
}

// The category a free-text search names, if any: "cleaning", "Electrician",
// "ಪ್ಲಂಬರ್". Exact names and terms win over a word inside a category name.
export function findCategoryForQuery(query) {
  const text = String(query || "").trim().toLocaleLowerCase();
  if (text.length < 2) return null;
  const exact = categories.find((category) => (
    category.id === text ||
    category.en.toLocaleLowerCase() === text ||
    category.kn === text ||
    category.terms.some((term) => term.toLocaleLowerCase() === text)
  ));
  if (exact) return exact;
  const singular = text.replace(/s$/, "");
  return categories.find((category) => (
    category.en.toLocaleLowerCase().split(/[^a-z0-9]+/).some((word) => word && (word === text || word === singular)) ||
    category.terms.some((term) => term.toLocaleLowerCase() === singular)
  )) || null;
}
