
import { Crop, Disease } from './types';

const DEFAULT_API_PORT = 5001;
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || `http://localhost:${DEFAULT_API_PORT}`;

export const CROP_DATA: Crop[] = [
  // --- FRUITS (20) ---
  { id: 'fr1', name: 'Apple', type: 'fruit', image: '/assets/images/crops/fr1.jpg', season: 'Late Summer', tips: ['Thin out fruit for size', 'Prune in winter'], yieldEstimate: '100-200 kg/tree', growthTimeline: '3-5 Years' },
  { id: 'fr2', name: 'Banana', type: 'fruit', image: '/assets/images/crops/fr2.jpg', season: 'Year-round', tips: ['Keep soil moist', 'Protect from wind'], yieldEstimate: '20-30 kg/bunch', growthTimeline: '9-12 Months' },
  { id: 'fr3', name: 'Mango', type: 'fruit', image: '/assets/images/crops/fr3.jpg', season: 'Summer', tips: ['Avoid overwatering during flowering'], yieldEstimate: '15 tons/ha', growthTimeline: '4-6 Years' },
  { id: 'fr4', name: 'Orange', type: 'fruit', image: '/assets/images/crops/fr4.jpg', season: 'Winter', tips: ['Needs full sun', 'Well-drained soil'], yieldEstimate: '50-80 kg/tree', growthTimeline: '3-4 Years' },
  { id: 'fr5', name: 'Papaya', type: 'fruit', image: '/assets/images/crops/fr5.jpg', season: 'Year-round', tips: ['Needs high nitrogen', 'Frost sensitive'], yieldEstimate: '30-50 kg/tree', growthTimeline: '7-10 Months' },
  { id: 'fr6', name: 'Pineapple', type: 'fruit', image: '/assets/images/crops/fr6.jpg', season: 'Summer', tips: ['Acidic soil is best', 'Minimal water'], yieldEstimate: '2 kg/plant', growthTimeline: '18-24 Months' },
  { id: 'fr7', name: 'Watermelon', type: 'fruit', image: '/assets/images/crops/fr7.jpg', season: 'Summer', tips: ['Lots of space needed', 'Heat lover'], yieldEstimate: '20-30 tons/ha', growthTimeline: '80-90 Days' },
  { id: 'fr8', name: 'Muskmelon', type: 'fruit', image: '/assets/images/crops/fr8.jpg', season: 'Summer', tips: ['Pollination is key', 'Sweetness needs sun'], yieldEstimate: '15 tons/ha', growthTimeline: '70-80 Days' },
  { id: 'fr9', name: 'Grapes', type: 'fruit', image: '/assets/images/crops/fr9.jpg', season: 'Spring', tips: ['Regular pruning required', 'Trellis support'], yieldEstimate: '10-15 tons/ha', growthTimeline: '2-3 Years' },
  { id: 'fr10', name: 'Kiwi', type: 'fruit', image: '/assets/images/crops/fr10.jpg', season: 'Autumn', tips: ['Shelter from wind', 'High moisture'], yieldEstimate: '25 kg/vine', growthTimeline: '3-5 Years' },
  { id: 'fr11', name: 'Pomegranate', type: 'fruit', image: '/assets/images/crops/fr11.jpg', season: 'Autumn', tips: ['Drought tolerant once established'], yieldEstimate: '20 kg/tree', growthTimeline: '2-3 Years' },
  { id: 'fr12', name: 'Strawberry', type: 'fruit', image: '/assets/images/crops/fr12.jpg', season: 'Spring', tips: ['Mulch with straw', 'Morning sun'], yieldEstimate: '500g/plant', growthTimeline: '3-4 Months' },
  { id: 'fr13', name: 'Blueberry', type: 'fruit', image: '/assets/images/crops/fr13.jpg', season: 'Summer', tips: ['Highly acidic soil required'], yieldEstimate: '2-4 kg/bush', growthTimeline: '2-3 Years' },
  { id: 'fr14', name: 'Peach', type: 'fruit', image: '/assets/images/crops/fr14.jpg', season: 'Summer', tips: ['Thin fruit to avoid branch break'], yieldEstimate: '30-50 kg/tree', growthTimeline: '3-4 Years' },
  { id: 'fr15', name: 'Plum', type: 'fruit', image: '/assets/images/crops/fr15.jpg', season: 'Summer', tips: ['Good drainage essential'], yieldEstimate: '20-40 kg/tree', growthTimeline: '3-5 Years' },
  { id: 'fr16', name: 'Cherry', type: 'fruit', image: '/assets/images/crops/fr16.jpg', season: 'Early Summer', tips: ['Birds love these, use netting'], yieldEstimate: '15-30 kg/tree', growthTimeline: '4-6 Years' },
  { id: 'fr17', name: 'Guava', type: 'fruit', image: '/assets/images/crops/fr17.jpg', season: 'Winter', tips: ['Prune for bushy growth'], yieldEstimate: '40 kg/tree', growthTimeline: '2-3 Years' },
  { id: 'fr18', name: 'Custard Apple', type: 'fruit', image: '/assets/images/crops/fr18.jpg', season: 'Winter', tips: ['Hand pollination improves yield'], yieldEstimate: '50-100 fruits/tree', growthTimeline: '3-4 Years' },
  { id: 'fr19', name: 'Dragon Fruit', type: 'fruit', image: '/assets/images/crops/fr19.jpg', season: 'Summer', tips: ['Needs trellis support', 'Dry climate'], yieldEstimate: '10-20 tons/ha', growthTimeline: '12-18 Months' },
  { id: 'fr20', name: 'Lychee', type: 'fruit', image: '/assets/images/crops/fr20.jpg', season: 'Summer', tips: ['Needs consistent moisture'], yieldEstimate: '40-80 kg/tree', growthTimeline: '5-7 Years' },

  // --- VEGETABLES (20) ---
  { id: 'vg1', name: 'Potato', type: 'vegetable', image: '/assets/images/crops/vg1.jpg', season: 'Winter', tips: ['Hill soil around stems'], yieldEstimate: '20 tons/ha', growthTimeline: '90-120 Days' },
  { id: 'vg2', name: 'Tomato', type: 'vegetable', image: '/assets/images/crops/vg2.jpg', season: 'Spring', tips: ['Needs staking', 'Prune suckers'], yieldEstimate: '15-25 kg/plant', growthTimeline: '60-80 Days' },
  { id: 'vg3', name: 'Onion', type: 'vegetable', image: '/assets/images/crops/vg3.jpg', season: 'Winter', tips: ['Loose soil is best'], yieldEstimate: '25-30 tons/ha', growthTimeline: '100-150 Days' },
  { id: 'vg4', name: 'Carrot', type: 'vegetable', image: '/assets/images/crops/vg4.jpg', season: 'Winter', tips: ['Sandy soil prevents splitting'], yieldEstimate: '20 tons/ha', growthTimeline: '70-80 Days' },
  { id: 'vg5', name: 'Cabbage', type: 'vegetable', image: '/assets/images/crops/vg5.jpg', season: 'Winter', tips: ['Watch for worms', 'Steady watering'], yieldEstimate: '25-40 tons/ha', growthTimeline: '70-100 Days' },
  { id: 'vg6', name: 'Cauliflower', type: 'vegetable', image: '/assets/images/crops/vg6.jpg', season: 'Winter', tips: ['Blanching leaves keeps it white'], yieldEstimate: '15-20 tons/ha', growthTimeline: '90-120 Days' },
  { id: 'vg7', name: 'Spinach', type: 'vegetable', image: '/assets/images/crops/vg7.jpg', season: 'Winter', tips: ['Cool weather crop', 'Harvest often'], yieldEstimate: '5 tons/ha', growthTimeline: '40-50 Days' },
  { id: 'vg8', name: 'Brinjal', type: 'vegetable', image: '/assets/images/crops/vg8.jpg', season: 'Year-round', tips: ['Warm soil needed', 'Full sun'], yieldEstimate: '20 tons/ha', growthTimeline: '60-70 Days' },
  { id: 'vg9', name: 'Capsicum', type: 'vegetable', image: '/assets/images/crops/vg9.jpg', season: 'Spring', tips: ['Needs warm soil', 'Consistent humidity'], yieldEstimate: '15 tons/ha', growthTimeline: '70-90 Days' },
  { id: 'vg10', name: 'Lady Finger', type: 'vegetable', image: '/assets/images/crops/vg10.jpg', season: 'Summer', tips: ['Very heat tolerant', 'Pick daily'], yieldEstimate: '10 tons/ha', growthTimeline: '50-60 Days' },
  { id: 'vg11', name: 'Bottle Gourd', type: 'vegetable', image: '/assets/images/crops/vg11.jpg', season: 'Rainy', tips: ['Provide strong support'], yieldEstimate: '20 tons/ha', growthTimeline: '60-70 Days' },
  { id: 'vg12', name: 'Bitter Gourd', type: 'vegetable', image: '/assets/images/crops/vg12.jpg', season: 'Summer', tips: ['Very healthy, heat lover'], yieldEstimate: '15 tons/ha', growthTimeline: '50-60 Days' },
  { id: 'vg13', name: 'Ridge Gourd', type: 'vegetable', image: '/assets/images/crops/vg13.jpg', season: 'Rainy', tips: ['Trellis required'], yieldEstimate: '10 tons/ha', growthTimeline: '60-70 Days' },
  { id: 'vg14', name: 'Pumpkin', type: 'vegetable', image: '/assets/images/crops/vg14.jpg', season: 'Autumn', tips: ['Vines need lots of room'], yieldEstimate: '20-30 tons/ha', growthTimeline: '90-120 Days' },
  { id: 'vg15', name: 'Radish', type: 'vegetable', image: '/assets/images/crops/vg15.jpg', season: 'Winter', tips: ['Fastest growing veg'], yieldEstimate: '15 tons/ha', growthTimeline: '30-40 Days' },
  { id: 'vg16', name: 'Beetroot', type: 'vegetable', image: '/assets/images/crops/vg16.jpg', season: 'Winter', tips: ['Avoid transplanting', 'Direct seed'], yieldEstimate: '20 tons/ha', growthTimeline: '50-60 Days' },
  { id: 'vg17', name: 'Green Beans', type: 'vegetable', image: '/assets/images/crops/vg17.jpg', season: 'Summer', tips: ['N-fixer for soil', 'Harvest often'], yieldEstimate: '10 tons/ha', growthTimeline: '50-60 Days' },
  { id: 'vg18', name: 'Peas', type: 'vegetable', image: '/assets/images/crops/vg18.jpg', season: 'Winter', tips: ['Support vines with mesh'], yieldEstimate: '8 tons/ha', growthTimeline: '60-70 Days' },
  { id: 'vg19', name: 'Sweet Corn', type: 'vegetable', image: '/assets/images/crops/vg19.jpg', season: 'Summer', tips: ['Plant in blocks for pollination'], yieldEstimate: '12 tons/ha', growthTimeline: '80-90 Days' },
  { id: 'vg20', name: 'Broccoli', type: 'vegetable', image: '/assets/images/crops/vg20.jpg', season: 'Winter', tips: ['High nitrogen demand'], yieldEstimate: '15 tons/ha', growthTimeline: '70-90 Days' },

  // --- FLOWERS (20) ---
  { id: 'fl1', name: 'Rose', type: 'flower', image: '/assets/images/crops/fl1.jpg', season: 'Spring', tips: ['Deadhead regularly'], yieldEstimate: 'High Bloom', growthTimeline: 'Perennial' },
  { id: 'fl2', name: 'Lotus', type: 'flower', image: '/assets/images/crops/fl2.jpg', season: 'Summer', tips: ['Aquatic, needs still water'], yieldEstimate: 'Continuous', growthTimeline: 'Year-round' },
  { id: 'fl3', name: 'Sunflower', type: 'flower', image: '/assets/images/crops/fl3.jpg', season: 'Summer', tips: ['Direct sun, deep soil'], yieldEstimate: 'Large bloom', growthTimeline: '70-90 Days' },
  { id: 'fl4', name: 'Marigold', type: 'flower', image: '/assets/images/crops/fl4.jpg', season: 'Winter', tips: ['Great pest deterrent'], yieldEstimate: 'Heavy Bloom', growthTimeline: '45-60 Days' },
  { id: 'fl5', name: 'Jasmine', type: 'flower', image: '/assets/images/crops/fl5.jpg', season: 'Summer', tips: ['Prune after flowering'], yieldEstimate: 'Scented Bloom', growthTimeline: 'Perennial' },
  { id: 'fl6', name: 'Lily', type: 'flower', image: '/assets/images/crops/fl6.jpg', season: 'Spring', tips: ['Needs well-drained soil'], yieldEstimate: 'Stately', growthTimeline: 'Perennial' },
  { id: 'fl7', name: 'Tulip', type: 'flower', image: '/assets/images/crops/fl7.jpg', season: 'Early Spring', tips: ['Plant bulbs in autumn'], yieldEstimate: 'Seasonal', growthTimeline: 'Bulb' },
  { id: 'fl8', name: 'Orchid', type: 'flower', image: '/assets/images/crops/fl8.jpg', season: 'Winter', tips: ['Indirect light, high humidity'], yieldEstimate: 'Long-lasting', growthTimeline: 'Perennial' },
  { id: 'fl9', name: 'Hibiscus', type: 'flower', image: '/assets/images/crops/fl9.jpg', season: 'Year-round', tips: ['Needs lots of sun'], yieldEstimate: 'Daily Bloom', growthTimeline: 'Perennial' },
  { id: 'fl10', name: 'Lavender', type: 'flower', image: '/assets/images/crops/fl10.jpg', season: 'Summer', tips: ['Drought tolerant, sandy soil'], yieldEstimate: 'Aromatic', growthTimeline: 'Perennial' },
  { id: 'fl11', name: 'Daisy', type: 'flower', image: '/assets/images/crops/fl11.jpg', season: 'Spring', tips: ['Divide every 3 years'], yieldEstimate: 'Wild Bloom', growthTimeline: 'Perennial' },
  { id: 'fl12', name: 'Chrysanthemum', type: 'flower', image: '/assets/images/crops/fl12.jpg', season: 'Autumn', tips: ['Pinch for bushier growth'], yieldEstimate: 'Mounded', growthTimeline: 'Perennial' },
  { id: 'fl13', name: 'Carnation', type: 'flower', image: '/assets/images/crops/fl13.jpg', season: 'Early Spring', tips: ['Avoid overwatering'], yieldEstimate: 'Standard', growthTimeline: 'Short-lived' },
  { id: 'fl14', name: 'Magnolia', type: 'flower', image: '/assets/images/crops/fl14.jpg', season: 'Spring', tips: ['Tree-based, needs space'], yieldEstimate: 'Grand', growthTimeline: 'Perennial' },
  { id: 'fl15', name: 'Peony', type: 'flower', image: '/assets/images/crops/fl15.jpg', season: 'Early Summer', tips: ['Dont plant too deep'], yieldEstimate: 'Luxury', growthTimeline: 'Perennial' },
  { id: 'fl16', name: 'Bluebell', type: 'flower', image: '/assets/images/crops/fl16.jpg', season: 'Spring', tips: ['Prefers partial shade'], yieldEstimate: 'Woodland', growthTimeline: 'Bulb' },
  { id: 'fl17', name: 'Poppy', type: 'flower', image: '/assets/images/crops/fl17.jpg', season: 'Late Spring', tips: ['Self-seeds easily'], yieldEstimate: 'Ephemeral', growthTimeline: 'Annual' },
  { id: 'fl18', name: 'Camellia', type: 'flower', image: '/assets/images/crops/fl18.jpg', season: 'Winter', tips: ['Needs acidic soil'], yieldEstimate: 'Rich Bloom', growthTimeline: 'Perennial' },
  { id: 'fl19', name: 'Gardenia', type: 'flower', image: '/assets/images/crops/fl19.jpg', season: 'Summer', tips: ['Scented, high humidity'], yieldEstimate: 'Continuous', growthTimeline: 'Perennial' },
  { id: 'fl20', name: 'Night Jasmine', type: 'flower', image: '/assets/images/crops/fl20.jpg', season: 'Summer', tips: ['Intense fragrance at night'], yieldEstimate: 'Abundant', growthTimeline: 'Perennial' }
];

export const DISEASE_DATA: Disease[] = [
  // --- FUNGAL ---
  {
    id: 'd1',
    name: 'Powdery Mildew',
    category: 'Fungus',
    symptoms: ['White powdery spots on leaves', 'Curled leaves', 'Stunted growth'],
    treatment: ['Remove infected parts', 'Improve air circulation'],
    medicine: ['Neem Oil', 'Sulfur Fungicide', 'Dinocap'],
    image: '/assets/images/diseases/d1.jpg',
    expertName: 'Dr. Arjan Singh',
    expertImage: '/assets/images/experts/arjan.jpg',
    prevention: 'Maintain proper spacing between plants and avoid overhead watering in the evening.',
    affectedRegions: ['Punjab', 'Haryana', 'Uttar Pradesh']
  },
  {
    id: 'd2',
    name: 'Late Blight',
    category: 'Fungus',
    symptoms: ['Dark water-soaked spots', 'White fuzzy growth under leaves', 'Tuber rot'],
    treatment: ['Destroy infected plants', 'Apply copper-based sprays'],
    medicine: ['Mancozeb', 'Ridomil Gold', 'Copper Oxychloride'],
    image: '/assets/images/diseases/d2.jpg',
    expertName: 'Dr. Meera Iyer',
    expertImage: '/assets/images/experts/meera.jpg',
    prevention: 'Use certified disease-free seeds and rotate crops every 3 years.',
    affectedRegions: ['Himachal Pradesh', 'West Bengal', 'Bihar']
  },
  {
    id: 'd3',
    name: 'Rust (Wheat Rust)',
    category: 'Fungus',
    symptoms: ['Orange/brown pustules on leaves', 'Shriveled grain', 'Reduced stem strength'],
    treatment: ['Early detection', 'Controlled burning of straw'],
    medicine: ['Propiconazole', 'Tebuconazole'],
    image: '/assets/images/diseases/d3.jpg',
    expertName: 'Dr. Arjan Singh',
    expertImage: '/assets/images/experts/arjan.jpg',
    prevention: 'Plant rust-resistant varieties and avoid late sowing.',
    affectedRegions: ['Madhya Pradesh', 'Rajasthan', 'Punjab']
  },
  // --- BACTERIAL ---
  {
    id: 'd4',
    name: 'Bacterial Canker',
    category: 'Bacteria',
    symptoms: ['Sunken lesions on branches', 'Gum secretion', 'Yellowing leaves'],
    treatment: ['Prune during dry weather', 'Disinfect tools after every cut'],
    medicine: ['Bordeaux Mixture', 'Streptomycin Sulfate'],
    image: '/assets/images/diseases/d4.jpg',
    expertName: 'Dr. Rajesh Khanna',
    expertImage: '/assets/images/experts/rajesh.jpg',
    prevention: 'Protect trees from frost damage and maintain high tree vigor.',
    affectedRegions: ['Maharashtra', 'Gujarat', 'Karnataka']
  },
  {
    id: 'd5',
    name: 'Fire Blight',
    category: 'Bacteria',
    symptoms: ['Branches look scorched', 'Bacterial ooze from cankers', 'Hooked branch tips'],
    treatment: ['Cut back 12 inches below visible infection', 'Burn the infected wood'],
    medicine: ['Agri-Mycin', 'Copper Fungicide'],
    image: '/assets/images/diseases/d5.jpg',
    expertName: 'Dr. Emily Watson',
    expertImage: '/assets/images/experts/emily.jpg',
    prevention: 'Choose resistant varieties and avoid high-nitrogen fertilizers.',
    affectedRegions: ['Jammu & Kashmir', 'Uttarakhand']
  }
];

export const BANNER_SETS = {
  HOME: [
    '/assets/images/banners/home-1.jpg',
    '/assets/images/banners/home-2.jpg',
    '/assets/images/banners/home-3.jpg',
    '/assets/images/banners/home-4.jpg'
  ],
  MFIND: [
    '/assets/images/banners/mfind-1.jpg',
    '/assets/images/banners/mfind-2.jpg',
    '/assets/images/banners/mfind-3.jpg',
    '/assets/images/banners/mfind-4.jpg'
  ],
  EKISHAN: [
    '/assets/images/banners/ekishan-1.jpg',
    '/assets/images/banners/ekishan-2.jpg',
    '/assets/images/banners/ekishan-3.jpg',
    '/assets/images/banners/ekishan-4.jpg'
  ]
};
