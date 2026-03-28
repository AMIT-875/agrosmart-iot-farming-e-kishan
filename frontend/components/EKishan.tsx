
import React, { useState, useMemo, useEffect } from 'react';
import { CROP_DATA, DISEASE_DATA } from '../constants';
import { useApp } from '../AppContext';
import { translations } from '../translations';
import { Crop, Disease } from '../types';
import { 
  Apple, Sprout, Flower2, ChevronRight, LayoutGrid, Leaf, 
  TrendingUp, Clock, ArrowUpRight, Stethoscope, Bug, Activity, 
  ShieldAlert, FlaskConical, Calculator, Wallet, BarChart3, Coins, 
  FileDown, Loader2, UserCheck, ShieldCheck, Microscope,
  Sun, Target, Zap, ArrowLeft, ShoppingBag, Star, Share2, MapPin, 
  HeartPulse, Pill, FlaskRound, BookOpenCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const CROP_NAME_HI: Record<string, string> = {
  Apple: 'सेब', Banana: 'केला', Mango: 'आम', Orange: 'संतरा', Papaya: 'पपीता',
  Pineapple: 'अनानास', Watermelon: 'तरबूज', Muskmelon: 'खरबूजा', Grapes: 'अंगूर', Kiwi: 'कीवी',
  Pomegranate: 'अनार', Strawberry: 'स्ट्रॉबेरी', Blueberry: 'ब्लूबेरी', Peach: 'आड़ू', Plum: 'आलूबुखारा',
  Cherry: 'चेरी', Guava: 'अमरूद', 'Custard Apple': 'सीताफल', 'Dragon Fruit': 'ड्रैगन फ्रूट', Lychee: 'लीची',
  Potato: 'आलू', Tomato: 'टमाटर', Onion: 'प्याज', Carrot: 'गाजर', Cabbage: 'पत्ता गोभी',
  Cauliflower: 'फूलगोभी', Spinach: 'पालक', Brinjal: 'बैंगन', Capsicum: 'शिमला मिर्च', 'Lady Finger': 'भिंडी',
  'Bottle Gourd': 'लौकी', 'Bitter Gourd': 'करेला', 'Ridge Gourd': 'तोरई', Pumpkin: 'कद्दू', Radish: 'मूली',
  Beetroot: 'चुकंदर', 'Green Beans': 'हरी फलियां', Peas: 'मटर', 'Sweet Corn': 'मीठा मक्का', Broccoli: 'ब्रोकोली',
  Rose: 'गुलाब', Lotus: 'कमल', Sunflower: 'सूरजमुखी', Marigold: 'गेंदा', Jasmine: 'चमेली',
  Lily: 'लिली', Tulip: 'ट्यूलिप', Orchid: 'ऑर्किड', Hibiscus: 'गुड़हल', Lavender: 'लैवेंडर',
  Daisy: 'डेज़ी', Chrysanthemum: 'गुलदाउदी', Carnation: 'कार्नेशन', Magnolia: 'मैग्नोलिया', Peony: 'पियोनी',
  Bluebell: 'ब्लूबेल', Poppy: 'पोपी', Camellia: 'कैमेलिया', Gardenia: 'गार्डेनिया', 'Night Jasmine': 'रात की रानी',
};

const CROP_TIP_HI: Record<string, string> = {
  'Acidic soil is best': 'अम्लीय मिट्टी सबसे उपयुक्त है।',
  'Aquatic, needs still water': 'यह जलीय पौधा है, स्थिर पानी चाहिए।',
  'Avoid overwatering': 'अधिक सिंचाई से बचें।',
  'Avoid overwatering during flowering': 'फूल आने के समय अधिक पानी न दें।',
  'Avoid transplanting': 'प्रतिरोपण से बचें।',
  'Birds love these, use netting': 'पक्षी इन्हें खाते हैं, जाली का उपयोग करें।',
  'Blanching leaves keeps it white': 'पत्तों को ढकने से फूलगोभी सफेद रहती है।',
  'Consistent humidity': 'नमी का स्तर स्थिर रखें।',
  'Cool weather crop': 'यह ठंडे मौसम की फसल है।',
  'Deadhead regularly': 'सूखे फूल नियमित हटाएं।',
  'Direct seed': 'सीधा बीज बोएं।',
  'Direct sun, deep soil': 'सीधी धूप और गहरी मिट्टी रखें।',
  'Divide every 3 years': 'हर 3 साल में विभाजन करें।',
  'Dont plant too deep': 'बहुत गहराई में रोपण न करें।',
  'Drought tolerant once established': 'स्थापित होने के बाद सूखा सहन करती है।',
  'Drought tolerant, sandy soil': 'रेतीली मिट्टी में सूखा सहनशील।',
  'Dry climate': 'शुष्क जलवायु उपयुक्त है।',
  'Fastest growing veg': 'सबसे तेज बढ़ने वाली सब्जी।',
  'Frost sensitive': 'पाला संवेदनशील फसल।',
  'Full sun': 'पूरी धूप चाहिए।',
  'Good drainage essential': 'अच्छा जल निकास जरूरी है।',
  'Great pest deterrent': 'कीट नियंत्रण में उपयोगी।',
  'Hand pollination improves yield': 'हाथ से परागण करने पर उपज बढ़ती है।',
  'Harvest often': 'बार-बार तुड़ाई करें।',
  'Heat lover': 'गर्मी पसंद फसल।',
  'High moisture': 'उच्च नमी आवश्यक।',
  'High nitrogen demand': 'नाइट्रोजन की मांग अधिक है।',
  'Highly acidic soil required': 'अधिक अम्लीय मिट्टी आवश्यक है।',
  'Hill soil around stems': 'तनों के आसपास मिट्टी चढ़ाएं।',
  'Indirect light, high humidity': 'अप्रत्यक्ष रोशनी और अधिक नमी रखें।',
  'Intense fragrance at night': 'रात में तेज सुगंध आती है।',
  'Keep soil moist': 'मिट्टी को नम रखें।',
  'Loose soil is best': 'भुरभुरी मिट्टी सबसे अच्छी है।',
  'Lots of space needed': 'अधिक जगह की आवश्यकता होती है।',
  'Minimal water': 'कम पानी पर्याप्त है।',
  'Morning sun': 'सुबह की धूप लाभदायक है।',
  'Mulch with straw': 'भूसे से मल्चिंग करें।',
  'Needs acidic soil': 'अम्लीय मिट्टी चाहिए।',
  'Needs consistent moisture': 'लगातार नमी चाहिए।',
  'Needs full sun': 'पूरी धूप चाहिए।',
  'Needs high nitrogen': 'उच्च नाइट्रोजन चाहिए।',
  'Needs lots of sun': 'भरपूर धूप चाहिए।',
  'Needs staking': 'सहारा (स्टेकिंग) दें।',
  'Needs trellis support': 'ट्रेलिस का सहारा दें।',
  'Needs warm soil': 'गर्म मिट्टी चाहिए।',
  'Needs well-drained soil': 'अच्छे जल निकास वाली मिट्टी चाहिए।',
  'N-fixer for soil': 'मिट्टी में नाइट्रोजन बढ़ाने में सहायक।',
  'Pick daily': 'रोज तुड़ाई करें।',
  'Pinch for bushier growth': 'झाड़ीदार वृद्धि के लिए पिंचिंग करें।',
  'Plant bulbs in autumn': 'शरद ऋतु में बल्ब लगाएं।',
  'Plant in blocks for pollination': 'परागण के लिए ब्लॉकों में रोपण करें।',
  'Pollination is key': 'परागण बहुत महत्वपूर्ण है।',
  'Prefers partial shade': 'आंशिक छाया पसंद है।',
  'Protect from wind': 'तेज हवा से बचाएं।',
  'Provide strong support': 'मजबूत सहारा दें।',
  'Prune after flowering': 'फूल खत्म होने के बाद छंटाई करें।',
  'Prune for bushy growth': 'झाड़ीदार वृद्धि हेतु छंटाई करें।',
  'Prune in winter': 'सर्दियों में छंटाई करें।',
  'Prune suckers': 'सकर्स (अनावश्यक टहनियां) हटाएं।',
  'Regular pruning required': 'नियमित छंटाई आवश्यक है।',
  'Sandy soil prevents splitting': 'रेतीली मिट्टी जड़ों के फटने से बचाती है।',
  'Scented, high humidity': 'सुगंधित, अधिक नमी आवश्यक।',
  'Self-seeds easily': 'स्वयं बीज फैलाती है।',
  'Shelter from wind': 'हवा से सुरक्षा दें।',
  'Steady watering': 'नियमित सिंचाई करें।',
  'Support vines with mesh': 'लताओं को जाली का सहारा दें।',
  'Sweetness needs sun': 'मिठास के लिए धूप जरूरी है।',
  'Thin fruit to avoid branch break': 'टहनियां टूटने से बचाने हेतु फल पतले करें।',
  'Thin out fruit for size': 'फल का आकार बढ़ाने हेतु थिनिंग करें।',
  'Tree-based, needs space': 'पेड़ आधारित पौधा, अधिक जगह चाहिए।',
  'Trellis required': 'ट्रेलिस आवश्यक है।',
  'Trellis support': 'ट्रेलिस का सहारा दें।',
  'Very healthy, heat lover': 'पोषक फसल, गर्मी पसंद।',
  'Very heat tolerant': 'गर्मी सहनशील फसल।',
  'Vines need lots of room': 'लताओं को अधिक जगह चाहिए।',
  'Warm soil needed': 'गर्म मिट्टी आवश्यक है।',
  'Watch for worms': 'कीड़ों पर नजर रखें।',
  'Well-drained soil': 'अच्छे जल निकास वाली मिट्टी रखें।',
};

const localizeCropMetric = (value: string, lang: 'en' | 'hi') => {
  if (lang !== 'hi') return value;
  return value
    .replace(/tons\/ha/gi, 'टन/हेक्टेयर')
    .replace(/kg\/tree/gi, 'किग्रा/पेड़')
    .replace(/kg\/bunch/gi, 'किग्रा/गुच्छा')
    .replace(/kg\/plant/gi, 'किग्रा/पौधा')
    .replace(/g\/plant/gi, 'ग्राम/पौधा')
    .replace(/kg\/vine/gi, 'किग्रा/लता')
    .replace(/kg\/bush/gi, 'किग्रा/झाड़ी')
    .replace(/fruits\/tree/gi, 'फल/पेड़')
    .replace(/High Bloom/gi, 'अधिक पुष्पन')
    .replace(/Heavy Bloom/gi, 'घना पुष्पन')
    .replace(/Large bloom/gi, 'बड़ा पुष्पन')
    .replace(/Scented Bloom/gi, 'सुगंधित पुष्पन')
    .replace(/Aromatic/gi, 'सुगंधित')
    .replace(/Wild Bloom/gi, 'प्राकृतिक पुष्पन')
    .replace(/Seasonal/gi, 'मौसमी')
    .replace(/Standard/gi, 'मानक')
    .replace(/Grand/gi, 'भव्य')
    .replace(/Luxury/gi, 'विशिष्ट')
    .replace(/Woodland/gi, 'वन क्षेत्रीय')
    .replace(/Ephemeral/gi, 'अल्पकालिक')
    .replace(/Rich Bloom/gi, 'समृद्ध पुष्पन')
    .replace(/Abundant/gi, 'प्रचुर')
    .replace(/Continuous/gi, 'निरंतर');
};

const localizeGrowthTimeline = (value: string, lang: 'en' | 'hi') => {
  if (lang !== 'hi') return value;
  return value
    .replace(/Year-round/gi, 'सालभर')
    .replace(/Perennial/gi, 'बहुवर्षीय')
    .replace(/Short-lived/gi, 'अल्पकालिक')
    .replace(/Annual/gi, 'वार्षिक')
    .replace(/Bulb/gi, 'कंद')
    .replace(/Years?/g, 'वर्ष')
    .replace(/Months?/g, 'महीने')
    .replace(/Days?/g, 'दिन');
};

const localizeCropData = (crop: Crop, lang: 'en' | 'hi'): Crop => {
  if (lang !== 'hi') return crop;
  return {
    ...crop,
    name: CROP_NAME_HI[crop.name] || crop.name,
    yieldEstimate: localizeCropMetric(crop.yieldEstimate, lang),
    growthTimeline: localizeGrowthTimeline(crop.growthTimeline, lang),
    tips: crop.tips.map((tip) => CROP_TIP_HI[tip] || tip),
  };
};

const DISEASE_HI: Record<string, {
  name: string;
  symptoms: string[];
  treatment: string[];
  medicine: string[];
  prevention: string;
  affectedRegions: string[];
}> = {
  d1: {
    name: 'पाउडरी मिल्ड्यू',
    symptoms: ['पत्तियों पर सफेद पाउडर जैसे धब्बे', 'पत्तियां मुड़ना', 'विकास रुकना'],
    treatment: ['संक्रमित हिस्से हटाएं', 'हवा का प्रवाह बढ़ाएं'],
    medicine: ['नीम तेल', 'सल्फर फफूंदनाशक', 'डाइनोकैप'],
    prevention: 'पौधों के बीच उचित दूरी रखें और शाम के समय ऊपर से सिंचाई न करें।',
    affectedRegions: ['पंजाब', 'हरियाणा', 'उत्तर प्रदेश'],
  },
  d2: {
    name: 'लेट ब्लाइट',
    symptoms: ['गहरे पानी जैसे धब्बे', 'पत्तियों के नीचे सफेद फफूंदी', 'कंद सड़न'],
    treatment: ['संक्रमित पौधे नष्ट करें', 'कॉपर आधारित स्प्रे करें'],
    medicine: ['मैनकोजेब', 'रिडोमिल गोल्ड', 'कॉपर ऑक्सीक्लोराइड'],
    prevention: 'प्रमाणित रोग-मुक्त बीज उपयोग करें और हर 3 साल में फसल चक्र अपनाएं।',
    affectedRegions: ['हिमाचल प्रदेश', 'पश्चिम बंगाल', 'बिहार'],
  },
  d3: {
    name: 'रस्ट (गेहूं रतुआ)',
    symptoms: ['पत्तियों पर नारंगी/भूरे फफोले', 'सिकुड़ा हुआ दाना', 'तने की मजबूती कम होना'],
    treatment: ['शुरुआती पहचान करें', 'भूसे का नियंत्रित दहन करें'],
    medicine: ['प्रोपिकोनाजोल', 'टेब्यूकोनाजोल'],
    prevention: 'रस्ट-रोधी किस्में लगाएं और देर से बुवाई से बचें।',
    affectedRegions: ['मध्य प्रदेश', 'राजस्थान', 'पंजाब'],
  },
  d4: {
    name: 'बैक्टीरियल कैंकर',
    symptoms: ['शाखाओं पर धंसे हुए घाव', 'गोंद जैसा स्राव', 'पत्तियां पीली होना'],
    treatment: ['सूखे मौसम में छंटाई करें', 'हर कट के बाद औजारों को कीटाणुरहित करें'],
    medicine: ['बोर्डो मिश्रण', 'स्ट्रेप्टोमाइसिन सल्फेट'],
    prevention: 'पेड़ों को पाले से बचाएं और पेड़ों की ताकत बनाए रखें।',
    affectedRegions: ['महाराष्ट्र', 'गुजरात', 'कर्नाटक'],
  },
  d5: {
    name: 'फायर ब्लाइट',
    symptoms: ['शाखाएं जली हुई जैसी दिखती हैं', 'कैंकर से बैक्टीरियल स्राव', 'शाखा के सिरे मुड़ना'],
    treatment: ['दिख रही संक्रमण रेखा से 12 इंच नीचे कटाई करें', 'संक्रमित लकड़ी जला दें'],
    medicine: ['एग्री-माइसिन', 'कॉपर फफूंदनाशक'],
    prevention: 'प्रतिरोधी किस्में चुनें और अधिक नाइट्रोजन उर्वरक से बचें।',
    affectedRegions: ['जम्मू और कश्मीर', 'उत्तराखंड'],
  },
};

const DISEASE_CATEGORY_HI: Record<string, string> = {
  Fungus: 'फफूंद',
  Bacteria: 'बैक्टीरिया',
  Virus: 'वायरस',
  Insect: 'कीट',
};

const localizeDiseaseData = (disease: Disease, lang: 'en' | 'hi'): Disease => {
  if (lang !== 'hi') return disease;
  const hi = DISEASE_HI[disease.id];
  if (!hi) return disease;
  return {
    ...disease,
    name: hi.name,
    symptoms: hi.symptoms,
    treatment: hi.treatment,
    medicine: hi.medicine,
    prevention: hi.prevention,
    affectedRegions: hi.affectedRegions,
  };
};

const EKishan: React.FC = () => {
  const { lang, theme, user } = useApp();
  const t = translations[lang];
  const [activeTab, setActiveTab] = useState<'all' | 'fruits' | 'vegetables' | 'flowers' | 'dm' | 'calculator'>('all');
  const [selectedCrop, setSelectedCrop] = useState<Crop | null>(null);
  const [selectedDisease, setSelectedDisease] = useState<Disease | null>(null);
  const [crops, setCrops] = useState<Crop[]>(CROP_DATA);
  const [diseases, setDiseases] = useState<Disease[]>(DISEASE_DATA);

  const localizedCrops = useMemo(() => crops.map((crop) => localizeCropData(crop, lang)), [crops, lang]);
  const localizedSelectedCrop = useMemo(() => (selectedCrop ? localizeCropData(selectedCrop, lang) : null), [selectedCrop, lang]);
  const localizedDiseases = useMemo(() => diseases.map((disease) => localizeDiseaseData(disease, lang)), [diseases, lang]);
  const localizedSelectedDisease = useMemo(() => (selectedDisease ? localizeDiseaseData(selectedDisease, lang) : null), [selectedDisease, lang]);

  useEffect(() => {
    const fetchCrops = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/crops/catalog?role=farmer', {
          headers: {
            'Content-Type': 'application/json',
            'x-user-role': user?.role === 'ADMIN' ? 'admin' : 'farmer'
          }
        });
        const result = await response.json();

        if (response.ok && result.success && Array.isArray(result.data) && result.data.length) {
          setCrops(result.data.map((item: any) => ({
            id: item.cropId || item._id || String(item.id),
            name: item.name,
            type: item.type,
            image: item.image,
            season: item.season,
            tips: item.tips || [],
            yieldEstimate: item.yieldEstimate || '',
            growthTimeline: item.growthTimeline || ''
          })));
        }
      } catch {
        // fallback remains CROP_DATA
      }
    };

    const fetchDiseases = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/diseases?role=farmer', {
          headers: {
            'Content-Type': 'application/json',
            'x-user-role': user?.role === 'ADMIN' ? 'admin' : 'farmer'
          }
        });
        const result = await response.json();

        if (response.ok && result.success && Array.isArray(result.data) && result.data.length) {
          setDiseases(result.data.map((item: any) => ({
            id: item.diseaseId || item._id || String(item.id),
            name: item.name,
            category: item.category,
            symptoms: item.symptoms || [],
            treatment: item.treatment || [],
            medicine: item.medicine || [],
            image: item.image || '',
            expertName: item.expertName || '',
            expertImage: item.expertImage || '',
            prevention: item.prevention || '',
            affectedRegions: item.affectedRegions || []
          })));
        }
      } catch {
        // fallback remains DISEASE_DATA
      }
    };

    if (user) {
      fetchCrops();
      fetchDiseases();
    }
  }, [user]);

  const openCropDetail = (crop: Crop) => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    setSelectedDisease(null);
    setSelectedCrop(crops.find((c) => c.id === crop.id) || crop);
  };

  const openDiseaseDetail = (disease: Disease) => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    setSelectedCrop(null);
    setSelectedDisease(disease);
  };

  const handleBack = () => {
    setSelectedCrop(null);
    setSelectedDisease(null);
  };

  const renderContent = () => {
    if (localizedSelectedCrop) {
      return <CropDetailView crop={localizedSelectedCrop} onBack={handleBack} t={t} theme={theme} lang={lang} />;
    }
    if (localizedSelectedDisease) {
      return <DiseaseDetailView disease={localizedSelectedDisease} onBack={handleBack} t={t} theme={theme} lang={lang} />;
    }

    switch (activeTab) {
      case 'all':
        return <CropGrid theme={theme} data={localizedCrops} onSelect={openCropDetail} lang={lang} t={t} title={lang === 'hi' ? 'मिश्रित फसलें' : 'Mixed Farm Products'} />;
      case 'fruits':
        return <CropGrid theme={theme} data={localizedCrops.filter(c => c.type === 'fruit')} onSelect={openCropDetail} lang={lang} t={t} title={t.fruits} />;
      case 'vegetables':
        return <CropGrid theme={theme} data={localizedCrops.filter(c => c.type === 'vegetable')} onSelect={openCropDetail} lang={lang} t={t} title={t.vegetables} />;
      case 'flowers':
        return <CropGrid theme={theme} data={localizedCrops.filter(c => c.type === 'flower')} onSelect={openCropDetail} lang={lang} t={t} title={t.flowers} />;
      case 'dm':
        return <DiseaseGrid theme={theme} data={localizedDiseases} onSelect={openDiseaseDetail} lang={lang} t={t} />;
      case 'calculator':
        return <ProfitCalculator theme={theme} t={t} lang={lang} />;
    }
  };

  return (
    <div className="w-full min-h-screen">
      <AnimatePresence mode="wait">
        {!selectedCrop && !selectedDisease && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex flex-wrap items-center justify-between gap-6 pb-10 border-b border-slate-100 dark:border-slate-800"
          >
            <div className={`flex flex-wrap gap-2 p-1.5 rounded-[2.5rem] border ${theme === 'dark' ? 'bg-slate-950/50 border-slate-800' : 'bg-slate-200/90 border-slate-300'}`}>
              <TabButton active={activeTab === 'all'} onClick={() => setActiveTab('all')} icon={<LayoutGrid size={16} />} label="Home" theme={theme} />
              <TabButton active={activeTab === 'fruits'} onClick={() => setActiveTab('fruits')} icon={<Apple size={16} />} label={t.fruits} theme={theme} />
              <TabButton active={activeTab === 'vegetables'} onClick={() => setActiveTab('vegetables')} icon={<Sprout size={16} />} label={t.vegetables} theme={theme} />
              <TabButton active={activeTab === 'flowers'} onClick={() => setActiveTab('flowers')} icon={<Flower2 size={16} />} label={t.flowers} theme={theme} />
              <TabButton active={activeTab === 'dm'} onClick={() => setActiveTab('dm')} icon={<Stethoscope size={16} />} label={t.dm} theme={theme} />
              <TabButton active={activeTab === 'calculator'} onClick={() => setActiveTab('calculator')} icon={<Calculator size={16} />} label={t.profitCalculator} theme={theme} />
            </div>
            <div className={`hidden lg:flex items-center space-x-3 px-5 py-2.5 rounded-2xl border ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-emerald-50 border-emerald-100 shadow-sm shadow-emerald-900/5'}`}>
              <Leaf className="text-emerald-600" size={18} />
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-700">Digital Archive</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        key={(selectedCrop || selectedDisease) ? 'detail' : activeTab}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full"
      >
        {renderContent()}
      </motion.div>
    </div>
  );
};

const ProfitCalculator: React.FC<{ theme: string; t: any; lang: string }> = ({ theme, t, lang }) => {
  const { user } = useApp();
  const localizedCrops = useMemo(() => CROP_DATA.map((crop) => localizeCropData(crop, lang)), [lang]);
  const [calcData, setCalcData] = useState({
    cropId: CROP_DATA[0].id,
    landArea: 1,
    yieldPerAcre: 500,
    marketPrice: 40,
    costPerAcre: 5000
  });
  const [isExporting, setIsExporting] = useState(false);

  const selectedCrop = useMemo(() => localizedCrops.find(c => c.id === calcData.cropId), [localizedCrops, calcData.cropId]);
  const selectedCropSource = useMemo(() => CROP_DATA.find(c => c.id === calcData.cropId), [calcData.cropId]);
  const results = useMemo(() => {
    const totalYield = calcData.landArea * calcData.yieldPerAcre;
    const revenue = totalYield * calcData.marketPrice;
    const cost = calcData.landArea * calcData.costPerAcre;
    const profit = revenue - cost;
    const margin = revenue > 0 ? (profit / revenue) * 100 : 0;
    return { revenue, cost, profit, margin };
  }, [calcData]);

  const handleExportPDF = async () => {
    setIsExporting(true);
    try {
      const doc = new jsPDF();
      doc.setFont('helvetica', 'normal');
      doc.setFillColor(16, 185, 129);
      doc.rect(0, 0, 210, 45, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(22);
      doc.text('SmartAgree Agricultural Report', 15, 25);
      doc.setFontSize(10);
      doc.text('Secure Digital Farming & Yield Estimate', 15, 35);
      doc.setTextColor(60, 60, 60);
      doc.setFontSize(12);
      doc.text(`Farmer: ${user?.name || 'Authorized User'}`, 15, 55);
      doc.text(`Location: ${user?.location || 'Central Region'}`, 15, 62);
      doc.text(`Date: ${new Date().toISOString().slice(0, 10)}`, 15, 69);
      doc.setDrawColor(230, 230, 230);
      doc.line(15, 75, 195, 75);
      doc.setFontSize(16);
      doc.setTextColor(16, 185, 129);
      doc.text(`Crop Analysis: ${selectedCropSource?.name || selectedCrop?.name || 'Crop'}`, 15, 90);
      
      const tableData = [
        ['Land Area', `${calcData.landArea} Acres`, '--'],
        ['Expected Yield', `${calcData.yieldPerAcre} kg/Acre`, '--'],
        ['Market Rate', `Rs. ${calcData.marketPrice} / kg`, '--'],
        ['Total Estimated Cost', '--', `Rs. ${results.cost.toLocaleString()}`],
        ['Total Estimated Revenue', '--', `Rs. ${results.revenue.toLocaleString()}`],
        ['Net Projected Profit', '--', `Rs. ${results.profit.toLocaleString()}`],
        ['Estimated Margin', '--', `${results.margin.toFixed(2)}%`],
      ];

      autoTable(doc, {
        startY: 95,
        head: [['Metric Description', 'Input Parameters', 'Calculation Result']],
        body: tableData,
        theme: 'grid',
        styles: { font: 'helvetica', fontSize: 10, cellPadding: 6 },
        headStyles: { fillColor: [16, 185, 129], textColor: [255, 255, 255], fontStyle: 'bold' },
        columnStyles: { 0: { cellWidth: 70 }, 1: { cellWidth: 60 }, 2: { cellWidth: 50 } },
        alternateRowStyles: { fillColor: [248, 250, 252] }
      });

      const safeCropName = (selectedCropSource?.name || selectedCrop?.name || 'Crop').replace(/[^a-zA-Z0-9_-]/g, '_');
      doc.save(`AgroReport_${safeCropName}_${Date.now()}.pdf`);
    } catch (error) {
      console.error("PDF Export Failure:", error);
      alert("Failed to generate PDF. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-12 w-full animate-in fade-in duration-700">
      <div className="flex items-center justify-between gap-6 flex-wrap">
        <div className="flex items-center space-x-5">
          <div className="w-3 h-14 bg-gradient-to-b from-sky-400 to-sky-600 rounded-full shadow-lg shadow-sky-500/30"></div>
          <div>
            <h3 className={`text-5xl font-black tracking-tighter ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{t.profitCalculator}</h3>
            <p className="text-slate-500 font-bold text-sm tracking-wide opacity-80">{t.calcSub}</p>
          </div>
        </div>
        <button 
          onClick={handleExportPDF}
          disabled={isExporting}
          className={`group flex items-center space-x-3 px-12 py-5 rounded-[2rem] font-black text-[11px] uppercase tracking-[0.2em] transition-all ${isExporting ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-emerald-600 text-white shadow-3xl shadow-emerald-600/30 hover:bg-emerald-500 hover:scale-[1.02] active:scale-95'}`}
        >
          {isExporting ? <Loader2 size={18} className="animate-spin" /> : <FileDown size={18} className="group-hover:translate-y-0.5 transition-transform" />}
          <span>{isExporting ? t.downloading : t.exportPDF}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className={`lg:col-span-5 p-12 rounded-[4rem] border relative overflow-hidden ${theme === 'dark' ? 'bg-slate-900/40 border-slate-800 shadow-2xl' : 'bg-white border-emerald-50 shadow-3xl shadow-emerald-900/5'}`}>
          <div className="absolute top-0 right-0 p-12 opacity-5 rotate-12"><Calculator size={180} /></div>
          <div className="relative space-y-10">
            <CalcInput label={t.selectCrop} theme={theme}>
              <div className="relative group">
                <select value={calcData.cropId} onChange={(e) => setCalcData({...calcData, cropId: e.target.value})} className={`w-full px-8 py-5 rounded-3xl border-2 outline-none font-black appearance-none transition-all cursor-pointer ${theme === 'dark' ? 'bg-slate-950 border-slate-800 text-white focus:border-emerald-500/50 group-hover:border-slate-700' : 'bg-slate-50 border-slate-100 text-slate-900 focus:border-emerald-500/50 group-hover:border-slate-200'}`}>
                  {localizedCrops.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-emerald-600">
                  <ChevronRight size={20} className="rotate-90" />
                </div>
              </div>
            </CalcInput>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              <CalcInput label={t.landArea} theme={theme}>
                <div className="relative">
                  <input type="number" min="0" value={calcData.landArea} onChange={(e) => setCalcData({...calcData, landArea: Number(e.target.value)})} className={`w-full px-8 py-5 rounded-3xl border-2 font-black transition-all ${theme === 'dark' ? 'bg-slate-950 border-slate-800 focus:border-emerald-500/50' : 'bg-slate-50 border-slate-100 focus:border-emerald-500/50'}`} />
                  <span className="absolute right-6 top-1/2 -translate-y-1/2 text-[10px] font-black uppercase text-slate-400">Acres</span>
                </div>
              </CalcInput>
              <CalcInput label={t.expectedYield} theme={theme}>
                <div className="relative">
                  <input type="number" min="0" value={calcData.yieldPerAcre} onChange={(e) => setCalcData({...calcData, yieldPerAcre: Number(e.target.value)})} className={`w-full px-8 py-5 rounded-3xl border-2 font-black transition-all ${theme === 'dark' ? 'bg-slate-950 border-slate-800 focus:border-emerald-500/50' : 'bg-slate-50 border-slate-100 focus:border-emerald-500/50'}`} />
                  <span className="absolute right-6 top-1/2 -translate-y-1/2 text-[10px] font-black uppercase text-slate-400">kg/Acre</span>
                </div>
              </CalcInput>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              <CalcInput label={t.marketPrice} theme={theme}>
                <div className="relative">
                  <input type="number" min="0" value={calcData.marketPrice} onChange={(e) => setCalcData({...calcData, marketPrice: Number(e.target.value)})} className={`w-full px-8 py-5 rounded-3xl border-2 font-black transition-all ${theme === 'dark' ? 'bg-slate-950 border-slate-800 focus:border-emerald-500/50' : 'bg-slate-50 border-slate-100 focus:border-emerald-500/50'}`} />
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[10px] font-black uppercase text-slate-400">Rs.</span>
                </div>
              </CalcInput>
              <CalcInput label={t.cultivationCost} theme={theme}>
                <div className="relative">
                  <input type="number" min="0" value={calcData.costPerAcre} onChange={(e) => setCalcData({...calcData, costPerAcre: Number(e.target.value)})} className={`w-full px-8 py-5 rounded-3xl border-2 font-black transition-all ${theme === 'dark' ? 'bg-slate-950 border-slate-800 focus:border-emerald-500/50' : 'bg-slate-50 border-slate-100 focus:border-emerald-500/50'}`} />
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[10px] font-black uppercase text-slate-400">Rs.</span>
                </div>
              </CalcInput>
            </div>
          </div>
        </div>
        <div className="lg:col-span-7 space-y-10">
           <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
              <ResultCard label={t.totalRevenue} value={`Rs. ${results.revenue.toLocaleString()}`} icon={<Wallet size={28} />} color="text-sky-500" bg="bg-sky-500/10" theme={theme} sub="Total market value" />
              <ResultCard label={t.totalCost} value={`Rs. ${results.cost.toLocaleString()}`} icon={<Coins size={28} />} color="text-amber-500" bg="bg-amber-500/10" theme={theme} sub="Input and labor costs" />
           </div>
           <div className={`p-12 md:p-16 rounded-[4.5rem] border-2 relative overflow-hidden transition-all hover:border-emerald-500/30 ${theme === 'dark' ? 'bg-emerald-950/10 border-slate-800' : 'bg-white border-emerald-50 shadow-3xl shadow-emerald-950/5'}`}>
              <div className="absolute top-0 right-0 p-16 opacity-[0.03] scale-150 rotate-12"><TrendingUp size={240} /></div>
              <div className="relative flex flex-col 2xl:flex-row 2xl:items-center justify-between gap-12 w-full">
                 <div className="space-y-6 min-w-0">
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-6 bg-emerald-500 rounded-full"></div>
                      <span className="text-[11px] font-black uppercase tracking-[0.3em] text-emerald-600/80">{t.netProfit}</span>
                    </div>
                    <h2 className={`text-[clamp(3rem,8vw,6rem)] font-black tracking-tighter leading-none whitespace-nowrap ${results.profit >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                      <span className="text-2xl sm:text-3xl align-middle mr-2">Rs.</span>
                      {results.profit.toLocaleString()}
                    </h2>
                    <p className="text-slate-500 text-sm font-bold opacity-60">Estimated returns after all operational deductions.</p>
                 </div>
                 <div className="w-full sm:w-fit sm:min-w-[150px] text-left sm:text-right bg-emerald-500/5 dark:bg-emerald-500/10 p-6 rounded-[3rem] border border-emerald-500/10">
                    <div className={`text-3xl sm:text-4xl font-black tracking-tighter mb-2 ${results.margin > 40 ? 'text-emerald-500' : results.margin > 15 ? 'text-sky-500' : 'text-amber-500'}`}>
                      {results.margin.toFixed(1)}%
                    </div>
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">{t.profitMargin}</span>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

const TabButton = ({ active, onClick, icon, label, theme }: any) => (
  <button onClick={onClick} className={`flex items-center space-x-3 px-8 py-4 rounded-[2.5rem] font-black uppercase tracking-[0.08em] text-[10px] transition-all duration-500 ${active ? 'bg-emerald-600 text-white shadow-2xl shadow-emerald-600/30 scale-105' : theme === 'dark' ? 'text-slate-300 hover:text-white hover:bg-slate-800' : 'text-slate-800 hover:text-slate-950 hover:bg-white hover:shadow-xl'}`}>
    {icon}<span>{label}</span>
  </button>
);

const CropGrid = ({ data, onSelect, theme, title }: any) => (
  <div className="space-y-12 animate-in fade-in duration-700 w-full">
    <div className="flex items-center space-x-5"><div className="w-2.5 h-12 bg-gradient-to-b from-emerald-400 to-emerald-600 rounded-full shadow-lg"></div><h3 className={`text-5xl font-black tracking-tighter ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{title}</h3></div>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10">
      {data.map((crop: any, index: number) => (
        <motion.div layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: (index % 12) * 0.05 }} whileHover={{ y: -15 }} key={crop.id} className={`group rounded-[4.5rem] overflow-hidden border transition-all cursor-pointer ${theme === 'dark' ? 'bg-slate-950 border-slate-800' : 'bg-white border-emerald-50 shadow-3xl shadow-emerald-900/5'}`} onClick={() => onSelect(crop)}>
          <div className="aspect-[10/13] overflow-hidden relative"><img src={crop.image} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-115" /><div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div><div className="absolute top-8 left-8"><div className="p-4 rounded-[2rem] backdrop-blur-2xl border border-white/20 bg-emerald-500/40 text-white shadow-2xl"><ArrowUpRight size={26} /></div></div></div>
          <div className="p-12 space-y-5">
            <h3 className={`text-3xl font-black tracking-tight min-h-[3.25rem] flex items-end group-hover:text-emerald-500 transition-colors ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>{crop.name}</h3>
            <div className="grid grid-cols-2 gap-x-6 pt-6 border-t border-slate-100 dark:border-slate-800 text-emerald-600/80">
              <span className="block text-[11px] font-black uppercase tracking-widest leading-tight break-words">{crop.yieldEstimate}</span>
              <span className="block text-[11px] font-black uppercase tracking-widest leading-tight break-words text-left">{crop.growthTimeline}</span>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  </div>
);

const DiseaseGrid = ({ data, onSelect, theme, lang }: any) => (
  <div className="space-y-12 pb-24 animate-in fade-in w-full">
    <div className="flex items-center space-x-5"><div className="w-2.5 h-12 bg-gradient-to-b from-red-400 to-red-600 rounded-full shadow-lg"></div><h3 className={`text-4xl md:text-5xl font-black tracking-tighter ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{lang === 'hi' ? 'रोग प्रयोगशाला' : 'Pathology Lab'}</h3></div>
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-12">
      {data.map((d: any) => (
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} key={d.id} onClick={() => onSelect(d)} className={`group overflow-hidden rounded-[4.5rem] border shadow-3xl transition-all cursor-pointer ${theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
          <div className="flex flex-col md:flex-row h-full">
            <div className="md:w-72 shrink-0 overflow-hidden relative"><img src={d.image} className="h-full w-full object-cover transition-transform group-hover:scale-115 duration-1000" /><div className="absolute inset-0 bg-red-600/10 group-hover:bg-transparent transition-colors"></div></div>
            <div className="flex-1 p-12 flex flex-col justify-between space-y-8">
              <div className="space-y-5">
                <span className="rounded-2xl bg-red-100 px-5 py-2 text-[9px] font-black tracking-[0.15em] text-red-600 dark:bg-red-950/50 sm:text-[10px]">
                  {lang === 'hi'
                    ? `${DISEASE_CATEGORY_HI[d.category] || d.category} प्रकोप अलर्ट`
                    : `${d.category} Outbreak Alert`}
                </span>
                <h3
                  className={`text-2xl md:text-3xl font-black tracking-tight leading-tight break-words transition-colors group-hover:text-red-600 ${
                    theme === 'dark' ? 'text-white' : 'text-slate-800'
                  }`}
                >
                  {d.name}
                </h3>
              </div>
              <div
                className={`flex items-center gap-6 rounded-[2.5rem] p-6 shadow-inner ${
                  theme === 'dark'
                    ? 'border border-slate-800 bg-slate-950/50'
                    : 'border border-slate-100 bg-slate-50'
                }`}
              >
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-[1.5rem] border-4 border-emerald-500/20 shadow-xl">
                  <img src={d.expertImage} className="h-full w-full object-cover" />
                </div>
                <div>
                  <span className="mb-1 block text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                    {lang === 'hi' ? 'क्लिनिक परामर्शदाता' : 'Clinic Consultant'}
                  </span>
                  <span className="text-base md:text-lg font-black tracking-tight break-words">
                    {d.expertName}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  </div>
);

const CropDetailView = ({ crop, onBack, t, theme, lang }: any) => {
  const isHi = lang === 'hi';
  return (
  <motion.div
    initial={{ opacity: 0, x: 50 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: -50 }}
    className="min-h-screen w-full pb-24"
  >
    <div className="mb-12 flex items-center justify-between gap-6 border-b border-slate-100 pb-10 dark:border-slate-800">
      <button
        onClick={onBack}
        className={`flex items-center gap-4 rounded-[2rem] px-8 py-5 text-[11px] font-black uppercase tracking-[0.2em] transition-all ${
          theme === 'dark'
            ? 'bg-slate-900 text-white hover:bg-slate-800'
            : 'border-2 border-slate-100 bg-white text-slate-950 shadow-xl'
        }`}
      >
        <ArrowLeft size={18} />
        <span>{isHi ? 'पोर्टल पर वापस' : 'Back to Portal'}</span>
      </button>
      <div className="hidden items-center gap-4 text-[11px] font-black uppercase tracking-[0.3em] text-slate-400 md:flex">
        <span>{isHi ? 'संग्रह' : 'Archive'}</span>
        <ChevronRight size={14} />
        <span className="text-emerald-600">{crop.name}</span>
      </div>
      <div className="flex gap-4">
          <button className={`p-5 rounded-[2rem] border-2 ${theme === 'dark' ? 'border-slate-800 text-slate-400 hover:bg-slate-800' : 'border-slate-100 text-slate-400 hover:bg-slate-50'}`}><Share2 size={22} /></button>
          <button className="px-10 py-5 bg-emerald-600 text-white rounded-[2rem] font-black text-[11px] uppercase tracking-[0.2em] shadow-3xl shadow-emerald-600/30 hover:bg-emerald-500 hover:scale-[1.02] transition-all">{isHi ? 'लाइब्रेरी में सेव करें' : 'Save to Library'}</button>
       </div>
    </div>
    <div className={`grid grid-cols-1 lg:grid-cols-12 gap-16 ${theme === 'dark' ? '' : 'lg:divide-x lg:divide-slate-200'}`}>
      <div className={`lg:col-span-5 ${theme === 'dark' ? '' : 'lg:pr-8'}`}><div className="relative rounded-[5rem] overflow-hidden aspect-[10/14] shadow-3xl ring-1 ring-black/5"><img src={crop.image} className="w-full h-full object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-black/95 via-transparent to-transparent"></div><div className="absolute bottom-16 left-12 right-12 space-y-6"><h2 className="max-w-full text-6xl sm:text-7xl md:text-8xl font-black text-white tracking-tighter leading-[0.9] break-words drop-shadow-2xl">{crop.name}</h2><div className="px-8 py-3 bg-emerald-500 inline-flex items-center gap-3 text-white rounded-full text-[11px] font-black uppercase tracking-[0.2em] shadow-2xl backdrop-blur-md border border-white/20"><BadgeCheck size={18} /> {isHi ? 'सत्यापित ग्रेड A+' : 'Verified Grade A+'}</div></div></div></div>
      <div className={`lg:col-span-7 space-y-16 ${theme === 'dark' ? '' : 'lg:pl-8'}`}>
         <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <DetailPill icon={<BarChart3 size={32} />} label={isHi ? 'उपज क्षमता' : 'Yield Potential'} val={crop.yieldEstimate} theme={theme} color="text-emerald-500" bg="bg-emerald-500/10" />
            <DetailPill icon={<Clock size={32} />} label={isHi ? 'विकास चक्र' : 'Growth Cycle'} val={crop.growthTimeline} theme={theme} color="text-sky-500" bg="bg-sky-500/10" />
         </div>
         <div className="space-y-12">
            <div className="flex items-center gap-8"><div className="p-6 bg-emerald-600 text-white rounded-[2rem] shadow-3xl scale-110"><BookOpenCheck size={36} /></div><div><h4 className="text-5xl font-black tracking-tighter">{isHi ? 'खेती मार्गदर्शिका' : 'Cultivation Guide'}</h4><p className="text-slate-500 font-bold text-lg opacity-80">{isHi ? 'खेत में आजमाए हुए व्यावहारिक सुझाव।' : 'Professional field-tested protocols.'}</p></div></div>
            <div className="grid grid-cols-1 gap-8">
               {crop.tips.map((tip: string, i: number) => (
                  <div key={i} className={`flex items-start gap-10 p-12 rounded-[4.5rem] border-2 transition-all hover:scale-[1.02] hover:border-emerald-500/20 ${theme === 'dark' ? 'bg-slate-950/50 border-slate-800' : 'bg-white border-emerald-50 shadow-3xl shadow-emerald-950/5'}`}>
                     <div className="w-20 h-20 rounded-[2.5rem] bg-emerald-600 text-white flex items-center justify-center shrink-0 font-black text-2xl shadow-3xl scale-110">{i+1}</div>
                     <p className="text-2xl font-bold leading-relaxed tracking-tight opacity-90">{tip}</p>
                  </div>
               ))}
            </div>
         </div>
         <div className={`p-12 md:p-16 rounded-[5.5rem] flex items-center justify-between border-t-8 border-emerald-500 transition-all hover:shadow-4xl ${theme === 'dark' ? 'bg-slate-950' : 'bg-white shadow-4xl shadow-emerald-950/5'}`}>
            <div className="flex items-center gap-10"><div className="w-20 h-20 bg-emerald-600 text-white rounded-[2rem] flex items-center justify-center shadow-3xl"><ShoppingBag size={36} /></div><div className="hidden sm:block"><h5 className="font-black text-3xl tracking-tighter mb-1">{isHi ? 'प्रो बीज ऑर्डर करें' : 'Order Pro Seeds'}</h5><p className="text-slate-500 text-sm font-bold opacity-60 tracking-wide uppercase">{isHi ? 'प्रमाणित कृषि किस्में' : 'Certified Agricultural Varities'}</p></div></div>
            <button className="px-14 py-6 bg-emerald-600 text-white rounded-full font-black uppercase tracking-[0.2em] text-[11px] shadow-3xl hover:bg-emerald-500 hover:scale-[1.05] transition-all">{isHi ? 'बुवाई लॉग' : 'Sowing Log'}</button>
         </div>
      </div>
    </div>
  </motion.div>
);
};

const DiseaseDetailView = ({ disease, onBack, t, theme, lang }: any) => (
  <motion.div initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} className="w-full pb-24 min-h-screen">
    <div className="flex items-center justify-between gap-6 mb-12 pb-10 border-b border-slate-100 dark:border-slate-800">
       <button onClick={onBack} className={`px-8 py-5 rounded-[2rem] flex items-center gap-4 font-black text-[11px] uppercase tracking-[0.2em] transition-all ${theme === 'dark' ? 'bg-slate-900 text-white hover:bg-slate-800' : 'bg-white text-slate-950 border-2 border-slate-100 shadow-xl'}`}><ArrowLeft size={18} /><span>{lang === 'hi' ? 'लैब पर वापस' : 'Back to Lab'}</span></button>
       <div className="hidden items-center gap-4 text-[11px] font-black uppercase text-slate-400 tracking-[0.3em] md:flex"><span>{lang === 'hi' ? 'रोग प्रबंधन' : 'Disease Management'}</span><ChevronRight size={14} /><span className="text-red-600">{disease.name}</span></div>
       <button className="px-10 py-5 bg-red-600 text-white rounded-[2rem] font-black text-[11px] uppercase tracking-[0.2em] shadow-3xl shadow-red-600/30 hover:bg-red-500 transition-all">{lang === 'hi' ? 'तुरंत कार्रवाई' : 'Immediate Action'}</button>
    </div>
    <div className={`grid grid-cols-1 lg:grid-cols-12 gap-16 ${theme === 'dark' ? '' : 'lg:divide-x lg:divide-slate-200'}`}>
      <div className={`lg:col-span-5 ${theme === 'dark' ? '' : 'lg:pr-8'}`}><div className="relative rounded-[5rem] overflow-hidden aspect-[10/14] shadow-4xl ring-2 ring-red-500/10"><img src={disease.image} className="w-full h-full object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-red-950/90 via-transparent to-transparent"></div><div className="absolute bottom-16 left-12 right-12 space-y-6"><h2 className="max-w-full text-6xl sm:text-7xl md:text-8xl font-black text-white tracking-tighter leading-[0.9] mb-6 break-words drop-shadow-2xl">{disease.name}</h2><div className="px-8 py-3 bg-red-600 inline-flex items-center gap-3 text-white rounded-full text-[11px] font-black uppercase tracking-[0.2em] shadow-3xl border border-white/20"><ShieldAlert size={18} /> {lang === 'hi' ? 'गंभीर खतरा' : 'Critical Threat'}</div></div></div></div>
      <div className={`lg:col-span-7 space-y-16 ${theme === 'dark' ? '' : 'lg:pl-8'}`}>
         <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <DetailPill icon={<Pill size={32} />} label={lang === 'hi' ? 'अनुशंसित दवा' : 'Recommended Medicine'} val={disease.medicine[0]} theme={theme} color="text-red-500" bg="bg-red-500/10" />
            <DetailPill icon={<FlaskRound size={32} />} label={lang === 'hi' ? 'मुख्य उपचार' : 'Primary Treatment'} val={disease.treatment[0]} theme={theme} color="text-sky-500" bg="bg-sky-500/10" />
         </div>
         <div className={`p-12 md:p-16 rounded-[4.5rem] border-2 relative overflow-hidden transition-all ${theme === 'dark' ? 'bg-amber-950/10 border-amber-500/20 shadow-4xl shadow-amber-950/20' : 'bg-amber-50 border-amber-100 shadow-4xl shadow-amber-950/5'}`}>
            <div className="absolute top-0 right-0 p-16 opacity-5 rotate-12 scale-150"><ShieldCheck size={180} /></div>
            <h4 className="text-4xl font-black text-amber-700 mb-8 flex items-center gap-6 leading-none"><ShieldCheck size={48} className="text-amber-600" /> {lang === 'hi' ? 'रोकथाम प्रोटोकॉल' : 'Prevention Protocol'}</h4>
            <p className="text-2xl font-bold leading-relaxed tracking-tight text-amber-800 dark:text-amber-400 opacity-90">{disease.prevention}</p>
         </div>
         <div className="space-y-10">
            <h4 className="text-3xl font-black tracking-tighter flex items-center gap-6"><MapPin className="text-red-500 scale-125" size={32} /> {lang === 'hi' ? 'भौगोलिक प्रसार' : 'Geographical Prevalence'}</h4>
            <div className="flex flex-wrap gap-6">{disease.affectedRegions.map((r: string) => <div key={r} className={`px-10 py-5 rounded-[2rem] border-2 font-black text-base uppercase tracking-[0.1em] break-words transition-all hover:scale-105 ${theme === 'dark' ? 'bg-slate-900 border-slate-800 text-slate-300' : 'bg-white border-slate-100 text-slate-800 shadow-xl'}`}>{r}</div>)}</div>
         </div>
         <div className="space-y-10">
            <h4 className="text-3xl font-black tracking-tighter flex items-center gap-6"><Bug className="text-slate-400 scale-125" size={32} /> {lang === 'hi' ? 'दृश्य लक्षण लॉग' : 'Visual Symptom Log'}</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {disease.symptoms.map((s: string, idx: number) => (
                <div key={idx} className={`p-10 rounded-[3.5rem] border-2 flex items-center gap-8 transition-all hover:bg-red-500/[0.02] ${theme === 'dark' ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-100'}`}><div className="w-14 h-14 rounded-[1.5rem] bg-red-600 text-white flex items-center justify-center font-black text-lg shadow-2xl shrink-0">{idx+1}</div><span className="font-bold text-slate-500 text-lg leading-tight break-words">{s}</span></div>
              ))}
            </div>
         </div>
      </div>
    </div>
  </motion.div>
);

const DetailPill = ({ icon, label, val, theme, color, bg }: any) => (
  <div
    className={`p-12 rounded-[4.5rem] border-2 transition-all hover:scale-[1.03] ${
      theme === 'dark'
        ? 'bg-slate-950 border-slate-800 shadow-2xl'
        : 'bg-white border-emerald-50 shadow-3xl'
    }`}
  >
    <div
      className={`w-20 h-20 ${bg} ${color} rounded-[2.5rem] flex items-center justify-center mb-10 shadow-inner scale-110`}
    >
      {icon}
    </div>
    <div className="mb-2 text-[12px] font-black uppercase tracking-[0.4em] text-slate-400">
      {label}
    </div>
    <div
      className={`text-3xl md:text-4xl font-black tracking-tighter leading-tight break-words ${
        theme === 'dark' ? 'text-white' : 'text-slate-950'
      }`}
    >
      {val}
    </div>
  </div>
);

const CalcInput = ({ label, children }: any) => (
  <div className="space-y-4">
    <label className="ml-3 text-[11px] font-black uppercase tracking-[0.3em] text-slate-400 opacity-80">
      {label}
    </label>
    {children}
  </div>
);

const ResultCard = ({ label, value, icon, color, bg, theme, sub }: any) => (
  <div
    className={`group p-12 rounded-[4.5rem] border-2 transition-all hover:scale-[1.03] ${
      theme === 'dark'
        ? 'bg-slate-900 border-slate-800 shadow-2xl hover:border-slate-700'
        : 'bg-white border-emerald-50 shadow-3xl hover:border-emerald-100'
    }`}
  >
    <div
      className={`w-16 h-16 ${bg} ${color} rounded-[1.8rem] flex items-center justify-center mb-10 shadow-inner transition-transform group-hover:scale-110`}
    >
      {icon}
    </div>
    <div className="space-y-2">
      <div className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-400">
        {label}
      </div>
      <div
        className={`text-3xl md:text-4xl font-black tracking-tighter ${
          theme === 'dark' ? 'text-white' : 'text-slate-900'
        }`}
      >
        {value}
      </div>
      <div className="pt-2 text-[10px] font-bold uppercase tracking-widest text-slate-500/60">
        {sub}
      </div>
    </div>
  </div>
);

const BadgeCheck = ({ size, className }: any) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>
  </svg>
);

export default EKishan;
