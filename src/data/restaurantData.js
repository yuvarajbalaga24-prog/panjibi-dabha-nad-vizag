export const RESTAURANT_INFO = {
  name: 'New Dhaba City Punjab',
  teluguName: 'న్యూ ధాబా సిటీ పంజాబ్',
  badge: 'Serving Delicious Punjabi Flavours',
  heroHeading: 'Authentic Punjabi Taste, Right Here in Vizag!',
  heroSubtitle:
    'Experience the rich flavours of Punjab with delicious biryanis, sizzling tandoori dishes and freshly baked naan.',
  address:
    'P6MJ+8CG, Vizag - Srikakulam Highway, Near Airport, Sakethapuram, Kakani Nagar, Visakhapatnam, Andhra Pradesh 530009, India',
  shortLocation: 'Near Old Airport, Kakani Nagar, Visakhapatnam',
  cuisine: 'Punjabi, North Indian, Biryani, Tandoori and Indian cuisine',
  googleRating: 4.1,
  googleReviewsCount: 11171,
  averagePrice: '₹200–₹400 per person',
  phoneDisplay: '+91 77993 34695',
  phoneE164: '917799334695',
  closingTimeDisplay: '12:00 AM',
  services: ['Dine-in', 'Drive-through', 'No-contact delivery'],
  mapsQueryUrl:
    'https://www.google.com/maps/search/?api=1&query=New+Dhaba+City+Punjab,+P6MJ%2B8CG,+Vizag+-+Srikakulam+Highway,+Near+Airport,+Sakethapuram,+Kakani+Nagar,+Visakhapatnam,+Andhra+Pradesh+530009',
  mapsEmbedUrl:
    'https://maps.google.com/maps?q=New%20Dhaba%20City%20Punjab%2C%20P6MJ%2B8CG%2C%20Sakethapuram%2C%20Kakani%20Nagar%2C%20Visakhapatnam%2C%20Andhra%20Pradesh%20530009&t=&z=16&ie=UTF8&iwloc=&output=embed',
  googleReviewUrl: import.meta.env.VITE_GOOGLE_REVIEW_URL || '',
};

export const DEFAULT_OPENING_HOURS = {
  monday: { open: '11:00', close: '00:00', closed: false },
  tuesday: { open: '11:00', close: '00:00', closed: false },
  wednesday: { open: '11:00', close: '00:00', closed: false },
  thursday: { open: '11:00', close: '00:00', closed: false },
  friday: { open: '11:00', close: '00:00', closed: false },
  saturday: { open: '11:00', close: '00:00', closed: false },
  sunday: { open: '11:00', close: '00:00', closed: false },
  holidayNotice: '',
};

export const MENU_CATEGORIES = [
  'All',
  'Biryani',
  'Tandoori and Starters',
  'Indian Breads',
  'Main Course',
  'Beverages and Desserts',
];

/**
 * Editable sample menu items. Prices are clearly marked as editable sample estimates
 * until confirmed by the restaurant administrator in the Admin Dashboard.
 */
export const INITIAL_MENU_ITEMS = [
  // Biryani
  {
    id: 'biryani-tandoori-joint',
    name: 'Tandoori Joint Biryani',
    category: 'Biryani',
    price: 340,
    isSamplePrice: true,
    isVeg: false,
    description:
      'Fragrant basmati rice layered with smoky tandoor-roasted chicken joint, saffron, and signature Punjabi spices.',
    image: '/images/chicken-biryani.jpg',
    available: true,
  },
  {
    id: 'biryani-veg',
    name: 'Veg Biryani',
    category: 'Biryani',
    price: 220,
    isSamplePrice: true,
    isVeg: true,
    description:
      'Aromatic long-grain basmati rice cooked with garden vegetables, whole spices, mint, and caramelized onions.',
    image: '/images/chicken-biryani.jpg',
    available: true,
  },
  {
    id: 'biryani-special-chicken',
    name: 'Special Chicken Biryani',
    category: 'Biryani',
    price: 310,
    isSamplePrice: true,
    isVeg: false,
    description:
      'Our house-favourite chicken biryani slow-cooked on dum with tender spiced chicken and rich masala.',
    image: '/images/chicken-biryani.jpg',
    available: true,
  },
  {
    id: 'biryani-mutton',
    name: 'Mutton Biryani',
    category: 'Biryani',
    price: 380,
    isSamplePrice: true,
    isVeg: false,
    description:
      'Succulent slow-braised mutton pieces layered with saffron basmati rice and roasted whole spices.',
    image: '/images/chicken-biryani.jpg',
    available: true,
  },
  {
    id: 'biryani-keema',
    name: 'Keema Biryani',
    category: 'Biryani',
    price: 360,
    isSamplePrice: true,
    isVeg: false,
    description:
      'Spiced minced mutton folded into flavourful dum biryani rice with fresh coriander and ghee.',
    image: '/images/chicken-biryani.jpg',
    available: true,
  },

  // Tandoori and Starters
  {
    id: 'starter-tandoori-chicken',
    name: 'Tandoori Chicken',
    category: 'Tandoori and Starters',
    price: 320,
    isSamplePrice: true,
    isVeg: false,
    description:
      'Classic bone-in chicken marinated in yogurt, Kashmiri chilli, and Punjabi spices, roasted in a clay tandoor.',
    image: '/images/tandoori-chicken.jpg',
    available: true,
  },
  {
    id: 'starter-chicken-lollipop',
    name: 'Chicken Lollipop (6 pieces)',
    category: 'Tandoori and Starters',
    price: 270,
    isSamplePrice: true,
    isVeg: false,
    description:
      'Six crispy, juicy chicken winglets tossed in spiced Indo-Punjabi glaze, served hot with mint chutney.',
    image: '/images/tandoori-chicken.jpg',
    available: true,
  },
  {
    id: 'starter-chicken-555',
    name: 'Chicken 555',
    category: 'Tandoori and Starters',
    price: 290,
    isSamplePrice: true,
    isVeg: false,
    description:
      'Tender boneless chicken strips tossed with curry leaves, garlic, green chillies, and aromatic spices.',
    image: '/images/tandoori-chicken.jpg',
    available: true,
  },
  {
    id: 'starter-chicken-wings',
    name: 'Chicken Wings',
    category: 'Tandoori and Starters',
    price: 260,
    isSamplePrice: true,
    isVeg: false,
    description:
      'Char-grilled spiced chicken wings with smoky tandoori crust and tangy house dip.',
    image: '/images/tandoori-chicken.jpg',
    available: true,
  },

  // Indian Breads
  {
    id: 'bread-tandoori-roti',
    name: 'Tandoori Roti',
    category: 'Indian Breads',
    price: 35,
    isSamplePrice: true,
    isVeg: true,
    description: 'Whole wheat flatbread slapped onto the hot clay tandoor wall for a crisp, smoky finish.',
    image: '/images/naan-dal-makhani.jpg',
    available: true,
  },
  {
    id: 'bread-garlic-naan',
    name: 'Garlic Naan',
    category: 'Indian Breads',
    price: 70,
    isSamplePrice: true,
    isVeg: true,
    description: 'Soft, blistered leavened naan topped with roasted minced garlic, coriander, and melted butter.',
    image: '/images/naan-dal-makhani.jpg',
    available: true,
  },
  {
    id: 'bread-butter-naan',
    name: 'Butter Naan',
    category: 'Indian Breads',
    price: 60,
    isSamplePrice: true,
    isVeg: true,
    description: 'Pillowy tandoor-baked naan generously brushed with golden butter.',
    image: '/images/naan-dal-makhani.jpg',
    available: true,
  },
  {
    id: 'bread-rumali-roti',
    name: 'Rumali Roti',
    category: 'Indian Breads',
    price: 55,
    isSamplePrice: true,
    isVeg: true,
    description: 'Paper-thin, soft handkerchief-style roti cooked on an inverted tawa.',
    image: '/images/naan-dal-makhani.jpg',
    available: true,
  },
  {
    id: 'bread-masala-kulcha',
    name: 'Masala Kulcha',
    category: 'Indian Breads',
    price: 85,
    isSamplePrice: true,
    isVeg: true,
    description: 'Stuffed Punjabi kulcha filled with spiced potatoes, onions, herbs, and butter.',
    image: '/images/naan-dal-makhani.jpg',
    available: true,
  },

  // Main Course
  {
    id: 'main-dal-makhani',
    name: 'Dal Makhani',
    category: 'Main Course',
    price: 240,
    isSamplePrice: true,
    isVeg: true,
    description:
      'Whole black lentils simmered overnight with tomatoes, ginger, butter, and fresh cream for authentic dhaba richness.',
    image: '/images/naan-dal-makhani.jpg',
    available: true,
  },
  {
    id: 'main-mutton-keema-curry',
    name: 'Mutton Keema Curry',
    category: 'Main Course',
    price: 350,
    isSamplePrice: true,
    isVeg: false,
    description:
      'Slow-cooked minced mutton in a robust onion-tomato Punjabi gravy finished with garam masala.',
    image: '/images/hero-feast.jpg',
    available: true,
  },

  // Beverages and Desserts
  {
    id: 'bev-special-lassi',
    name: 'Special Lassi',
    category: 'Beverages and Desserts',
    price: 90,
    isSamplePrice: true,
    isVeg: true,
    description: 'Thick, chilled Punjabi sweet yogurt lassi topped with malai, pistachios, and saffron.',
    image: '/images/lassi-kheer.jpg',
    available: true,
  },
  {
    id: 'des-kheer',
    name: 'Kheer',
    category: 'Beverages and Desserts',
    price: 110,
    isSamplePrice: true,
    isVeg: true,
    description: 'Traditional slow-simmered milk and rice pudding infused with cardamom, saffron, and almonds.',
    image: '/images/lassi-kheer.jpg',
    available: true,
  },
];

export const DEFAULT_TODAYS_SPECIAL = {
  dishName: 'Today’s Special – Special Chicken Biryani',
  description:
    'Freshly prepared dum biryani with succulent spiced chicken, saffron basmati rice, raita, and salan.',
  price: 310,
  offerBadge: 'Chef’s Daily Recommendation',
  image: '/images/chicken-biryani.jpg',
  available: true,
  startDate: '',
  endDate: '',
};

export const DEFAULT_GALLERY_ITEMS = [
  {
    id: 'gal-1',
    title: 'Authentic Punjabi Feast',
    category: 'Punjabi Food',
    image: '/images/hero-feast.jpg',
  },
  {
    id: 'gal-2',
    title: 'Sizzling Tandoori Chicken',
    category: 'Tandoori',
    image: '/images/tandoori-chicken.jpg',
  },
  {
    id: 'gal-3',
    title: 'Special Chicken Biryani',
    category: 'Biryani',
    image: '/images/chicken-biryani.jpg',
  },
  {
    id: 'gal-4',
    title: 'Garlic Naan & Dal Makhani',
    category: 'Breads & Curries',
    image: '/images/naan-dal-makhani.jpg',
  },
  {
    id: 'gal-5',
    title: 'Family Dining Interior',
    category: 'Restaurant Interior',
    image: '/images/restaurant-interior.jpg',
  },
  {
    id: 'gal-6',
    title: 'Special Punjabi Lassi & Kheer',
    category: 'Beverages & Desserts',
    image: '/images/lassi-kheer.jpg',
  },
];

export const FESTIVAL_LIST = [
  {
    name: 'Sankranti',
    template:
      '🎉 Happy Sankranti from New Dhaba City Punjab! 🌾\n\nCelebrate this festive season with delicious Punjabi food and special offers.\n\nVisit us and enjoy your favourite biryani and tandoori dishes!\n\n📍 Near Old Airport, Visakhapatnam.\n📞 +91 77993 34695',
  },
  {
    name: 'New Year',
    template:
      '✨ Happy New Year from New Dhaba City Punjab! 🍽️\n\nRing in the new year with sizzling tandoori platters, biryanis, and fresh butter naan with your family.\n\n📍 Near Old Airport, Visakhapatnam.\n📞 +91 77993 34695',
  },
  {
    name: 'Republic Day',
    template:
      '🇮🇳 Happy Republic Day from New Dhaba City Punjab!\n\nCelebrate with authentic North Indian & Punjabi flavours in Visakhapatnam.\n\n📍 Near Old Airport, Visakhapatnam.\n📞 +91 77993 34695',
  },
  {
    name: "Valentine's Day",
    template:
      '❤️ Happy Valentine’s Day from New Dhaba City Punjab!\n\nTreat someone special to our signature Tandoori Chicken, Garlic Naan, and Special Lassi.\n\n📍 Near Old Airport, Visakhapatnam.\n📞 +91 77993 34695',
  },
  {
    name: 'Holi',
    template:
      '🎨 Happy Holi from New Dhaba City Punjab! ✨\n\nAdd vibrant flavours to your celebrations with our Special Lassi, Tandoori Starters & Biryani.\n\n📍 Near Old Airport, Visakhapatnam.\n📞 +91 77993 34695',
  },
  {
    name: 'Ugadi',
    template:
      '🌸 Ugadi Subhakankshalu from New Dhaba City Punjab (న్యూ ధాబా సిటీ పంజాబ్)!\n\nCelebrate the Telugu New Year with a delicious family feast.\n\n📍 Near Old Airport, Visakhapatnam.\n📞 +91 77993 34695',
  },
  {
    name: 'Ramzan / Eid',
    template:
      '🌙 Eid Mubarak from New Dhaba City Punjab!\n\nEnjoy our Special Chicken Biryani, Mutton Biryani, and Keema Biryani with loved ones.\n\n📍 Near Old Airport, Visakhapatnam.\n📞 +91 77993 34695',
  },
  {
    name: 'Independence Day',
    template:
      '🇮🇳 Happy Independence Day from New Dhaba City Punjab!\n\nVisit us for dine-in, drive-through, or no-contact delivery in Vizag.\n\n📍 Near Old Airport, Visakhapatnam.\n📞 +91 77993 34695',
  },
  {
    name: 'Dussehra',
    template:
      '🪔 Happy Dussehra from New Dhaba City Punjab!\n\nCelebrate the festive season with authentic Punjabi curries, tandoori dishes, and kheer.\n\n📍 Near Old Airport, Visakhapatnam.\n📞 +91 77993 34695',
  },
  {
    name: 'Diwali',
    template:
      '🪔 Happy Diwali from New Dhaba City Punjab! ✨\n\nMay your celebrations shine bright with great food and family warmth.\n\n📍 Near Old Airport, Visakhapatnam.\n📞 +91 77993 34695',
  },
  {
    name: 'Christmas',
    template:
      '🎄 Merry Christmas from New Dhaba City Punjab!\n\nGather with friends and family for sizzling tandoori platters and fresh naan.\n\n📍 Near Old Airport, Visakhapatnam.\n📞 +91 77993 34695',
  },
];
