// Astrology calculation engine
// This is a simplified version - in production, you'd use Swiss Ephemeris or similar

interface BirthData {
  dateOfBirth: Date;
  timeOfBirth: string;
  latitude: number;
  longitude: number;
}

interface ZodiacSign {
  name: string;
  element: string;
  quality: string;
  ruler: string;
}

const zodiacSigns: ZodiacSign[] = [
  { name: 'Aries', element: 'Fire', quality: 'Cardinal', ruler: 'Mars' },
  { name: 'Taurus', element: 'Earth', quality: 'Fixed', ruler: 'Venus' },
  { name: 'Gemini', element: 'Air', quality: 'Mutable', ruler: 'Mercury' },
  { name: 'Cancer', element: 'Water', quality: 'Cardinal', ruler: 'Moon' },
  { name: 'Leo', element: 'Fire', quality: 'Fixed', ruler: 'Sun' },
  { name: 'Virgo', element: 'Earth', quality: 'Mutable', ruler: 'Mercury' },
  { name: 'Libra', element: 'Air', quality: 'Cardinal', ruler: 'Venus' },
  { name: 'Scorpio', element: 'Water', quality: 'Fixed', ruler: 'Mars/Pluto' },
  { name: 'Sagittarius', element: 'Fire', quality: 'Mutable', ruler: 'Jupiter' },
  { name: 'Capricorn', element: 'Earth', quality: 'Cardinal', ruler: 'Saturn' },
  { name: 'Aquarius', element: 'Air', quality: 'Fixed', ruler: 'Saturn/Uranus' },
  { name: 'Pisces', element: 'Water', quality: 'Mutable', ruler: 'Jupiter/Neptune' },
];

export function calculateSunSign(dateOfBirth: Date): ZodiacSign {
  const month = dateOfBirth.getMonth() + 1;
  const day = dateOfBirth.getDate();

  let signIndex = 0;

  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) signIndex = 0; // Aries
  else if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) signIndex = 1; // Taurus
  else if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) signIndex = 2; // Gemini
  else if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) signIndex = 3; // Cancer
  else if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) signIndex = 4; // Leo
  else if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) signIndex = 5; // Virgo
  else if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) signIndex = 6; // Libra
  else if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) signIndex = 7; // Scorpio
  else if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) signIndex = 8; // Sagittarius
  else if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) signIndex = 9; // Capricorn
  else if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) signIndex = 10; // Aquarius
  else signIndex = 11; // Pisces

  return zodiacSigns[signIndex];
}

export function calculateMoonSign(dateOfBirth: Date): ZodiacSign {
  // Simplified calculation - moon moves ~13 degrees per day
  const dayOfYear = Math.floor((dateOfBirth.getTime() - new Date(dateOfBirth.getFullYear(), 0, 0).getTime()) / 86400000);
  const moonPosition = (dayOfYear * 13) % 360;
  const signIndex = Math.floor(moonPosition / 30);
  return zodiacSigns[signIndex];
}

export function calculateAscendant(birthData: BirthData): ZodiacSign {
  // Simplified calculation based on time and location
  const [hours, minutes] = birthData.timeOfBirth.split(':').map(Number);
  const timeDecimal = hours + minutes / 60;
  const signIndex = Math.floor((timeDecimal * 2 + birthData.latitude / 30) % 12);
  return zodiacSigns[signIndex];
}

export function calculateBirthChart(birthData: BirthData) {
  const sunSign = calculateSunSign(birthData.dateOfBirth);
  const moonSign = calculateMoonSign(birthData.dateOfBirth);
  const ascendant = calculateAscendant(birthData);

  return {
    sun: sunSign.name,
    moon: moonSign.name,
    ascendant: ascendant.name,
    planets: {
      mercury: zodiacSigns[Math.floor(Math.random() * 12)].name,
      venus: zodiacSigns[Math.floor(Math.random() * 12)].name,
      mars: zodiacSigns[Math.floor(Math.random() * 12)].name,
      jupiter: zodiacSigns[Math.floor(Math.random() * 12)].name,
      saturn: zodiacSigns[Math.floor(Math.random() * 12)].name,
    },
    houses: generateHouses(ascendant),
  };
}

function generateHouses(ascendant: ZodiacSign) {
  const ascendantIndex = zodiacSigns.findIndex(sign => sign.name === ascendant.name);
  const houses = [];
  
  for (let i = 0; i < 12; i++) {
    const signIndex = (ascendantIndex + i) % 12;
    houses.push({
      house: i + 1,
      sign: zodiacSigns[signIndex].name,
    });
  }
  
  return houses;
}

export function generateAstrologicalPrediction(birthChart: any): string {
  return `Based on your birth chart with Sun in ${birthChart.sun}, Moon in ${birthChart.moon}, and ${birthChart.ascendant} rising, you possess a unique blend of energies. Your Sun sign indicates your core identity and life purpose, while your Moon sign reveals your emotional nature and inner world. The Ascendant represents how you present yourself to the world and your approach to new experiences.`;
}

export function analyzeDoshas(height?: number, weight?: number): string {
  if (!height || !weight) {
    return 'Dosha analysis requires height and weight measurements. Based on general principles, maintaining balance between Vata (air/space), Pitta (fire/water), and Kapha (earth/water) is essential for optimal health.';
  }

  const bmi = weight / ((height / 100) ** 2);
  
  if (bmi < 18.5) {
    return 'Your body constitution suggests a Vata dominance (air/space elements). Vata types tend to be thin, energetic, and creative. To balance Vata: consume warm, nourishing foods; maintain regular routines; practice grounding activities like yoga and meditation.';
  } else if (bmi >= 18.5 && bmi < 25) {
    return 'Your body constitution suggests a balanced Pitta dominance (fire/water elements). Pitta types are typically of medium build, focused, and ambitious. To maintain Pitta balance: avoid excessive heat and spicy foods; practice cooling activities; maintain work-life balance.';
  } else {
    return 'Your body constitution suggests a Kapha dominance (earth/water elements). Kapha types tend to be sturdy, calm, and nurturing. To balance Kapha: engage in regular vigorous exercise; consume light, warm foods; maintain an active lifestyle.';
  }
}

export function generateHealthGuidance(medicalConditions?: string): string {
  const disclaimer = '⚠️ MEDICAL DISCLAIMER: The following information is for general wellness guidance only and does NOT constitute medical advice. Always consult with a licensed healthcare professional before making any health-related decisions or changes to your treatment plan.';
  
  let guidance = '\n\nGeneral Wellness Recommendations:\n';
  guidance += '• Maintain a balanced diet rich in whole foods, fruits, and vegetables\n';
  guidance += '• Engage in regular physical activity (30 minutes daily)\n';
  guidance += '• Practice stress management through meditation or yoga\n';
  guidance += '• Ensure adequate sleep (7-9 hours nightly)\n';
  guidance += '• Stay hydrated (8-10 glasses of water daily)\n';
  
  if (medicalConditions) {
    guidance += '\n\nRegarding your mentioned conditions, please work closely with your healthcare provider for proper management and treatment.';
  }
  
  return disclaimer + guidance;
}

export function generateKundliInsights(birthChart: any): string {
  return `Kundli Analysis:\n\n` +
    `1st House (Self): ${birthChart.houses[0].sign} - Represents your personality and physical appearance\n` +
    `2nd House (Wealth): ${birthChart.houses[1].sign} - Indicates financial prospects and family values\n` +
    `7th House (Partnerships): ${birthChart.houses[6].sign} - Reveals relationship dynamics and marriage prospects\n` +
    `10th House (Career): ${birthChart.houses[9].sign} - Shows professional path and public reputation\n\n` +
    `Planetary Strengths:\n` +
    `Mercury (Communication): ${birthChart.planets.mercury}\n` +
    `Venus (Love & Beauty): ${birthChart.planets.venus}\n` +
    `Mars (Energy & Action): ${birthChart.planets.mars}\n` +
    `Jupiter (Wisdom & Growth): ${birthChart.planets.jupiter}\n` +
    `Saturn (Discipline & Karma): ${birthChart.planets.saturn}`;
}

export function generateRemedies(birthChart: any): string[] {
  const remedies = [
    `Chant the mantra for your Sun sign (${birthChart.sun}) during sunrise`,
    'Wear gemstones corresponding to your beneficial planets (consult an astrologer)',
    'Practice meditation during your Moon sign hours',
    'Perform charitable acts on days ruled by your ascendant planet',
    'Fast on specific days to strengthen weak planetary positions',
    'Recite Gayatri Mantra 108 times daily for spiritual protection',
  ];
  
  return remedies;
}
