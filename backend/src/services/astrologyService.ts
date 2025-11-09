import swisseph from 'swisseph';

export interface BirthData {
  dateOfBirth: Date;
  timeOfBirth: string;
  latitude: number;
  longitude: number;
}

export interface PlanetPosition {
  name: string;
  longitude: number;
  latitude: number;
  speed: number;
  sign: string;
  degree: number;
  house: number;
}

const ZODIAC_SIGNS = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
];

const PLANETS = [
  { id: swisseph.SE_SUN, name: 'Sun' },
  { id: swisseph.SE_MOON, name: 'Moon' },
  { id: swisseph.SE_MERCURY, name: 'Mercury' },
  { id: swisseph.SE_VENUS, name: 'Venus' },
  { id: swisseph.SE_MARS, name: 'Mars' },
  { id: swisseph.SE_JUPITER, name: 'Jupiter' },
  { id: swisseph.SE_SATURN, name: 'Saturn' },
  { id: swisseph.SE_URANUS, name: 'Uranus' },
  { id: swisseph.SE_NEPTUNE, name: 'Neptune' },
  { id: swisseph.SE_PLUTO, name: 'Pluto' }
];

export class AstrologyService {
  
  static getJulianDay(date: Date): number {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const hour = date.getHours() + date.getMinutes() / 60 + date.getSeconds() / 3600;
    
    return swisseph.swe_julday(year, month, day, hour, swisseph.SE_GREG_CAL);
  }

  static getZodiacSign(longitude: number): string {
    const signIndex = Math.floor(longitude / 30);
    return ZODIAC_SIGNS[signIndex];
  }

  static getDegreeInSign(longitude: number): number {
    return longitude % 30;
  }

  static calculatePlanetPositions(birthData: BirthData): PlanetPosition[] {
    const { dateOfBirth, timeOfBirth } = birthData;
    const [hours, minutes] = timeOfBirth.split(':').map(Number);
    
    const birthDateTime = new Date(dateOfBirth);
    birthDateTime.setHours(hours, minutes, 0, 0);
    
    const julianDay = this.getJulianDay(birthDateTime);
    const positions: PlanetPosition[] = [];

    PLANETS.forEach(planet => {
      const result = swisseph.swe_calc_ut(julianDay, planet.id, swisseph.SEFLG_SWIEPH);
      
      if (result.flag >= 0) {
        const longitude = result.data[0];
        positions.push({
          name: planet.name,
          longitude,
          latitude: result.data[1],
          speed: result.data[3],
          sign: this.getZodiacSign(longitude),
          degree: this.getDegreeInSign(longitude),
          house: 0 // Will be calculated with house system
        });
      }
    });

    return positions;
  }

  static calculateHouses(birthData: BirthData): any[] {
    const { dateOfBirth, timeOfBirth, latitude, longitude } = birthData;
    const [hours, minutes] = timeOfBirth.split(':').map(Number);
    
    const birthDateTime = new Date(dateOfBirth);
    birthDateTime.setHours(hours, minutes, 0, 0);
    
    const julianDay = this.getJulianDay(birthDateTime);
    
    // Calculate houses using Placidus system
    const houses = swisseph.swe_houses(julianDay, latitude, longitude, 'P');
    
    const houseData = [];
    for (let i = 0; i < 12; i++) {
      houseData.push({
        house: i + 1,
        cusp: houses.house[i],
        sign: this.getZodiacSign(houses.house[i]),
        degree: this.getDegreeInSign(houses.house[i])
      });
    }

    return houseData;
  }

  static calculateAscendant(birthData: BirthData): any {
    const houses = this.calculateHouses(birthData);
    return {
      longitude: houses[0].cusp,
      sign: houses[0].sign,
      degree: houses[0].degree
    };
  }

  static calculateAspects(planets: PlanetPosition[]): any[] {
    const aspects = [];
    const aspectOrbs = {
      conjunction: { angle: 0, orb: 8 },
      opposition: { angle: 180, orb: 8 },
      trine: { angle: 120, orb: 8 },
      square: { angle: 90, orb: 8 },
      sextile: { angle: 60, orb: 6 }
    };

    for (let i = 0; i < planets.length; i++) {
      for (let j = i + 1; j < planets.length; j++) {
        const angle = Math.abs(planets[i].longitude - planets[j].longitude);
        const normalizedAngle = angle > 180 ? 360 - angle : angle;

        for (const [aspectName, aspectData] of Object.entries(aspectOrbs)) {
          if (Math.abs(normalizedAngle - aspectData.angle) <= aspectData.orb) {
            aspects.push({
              planet1: planets[i].name,
              planet2: planets[j].name,
              aspect: aspectName,
              angle: normalizedAngle,
              orb: Math.abs(normalizedAngle - aspectData.angle)
            });
          }
        }
      }
    }

    return aspects;
  }

  static generateVedicAnalysis(planets: PlanetPosition[], houses: any[]): any {
    // Simplified Vedic analysis
    return {
      nakshatra: this.calculateNakshatra(planets.find(p => p.name === 'Moon')?.longitude || 0),
      dasha: 'Mahadasha calculation would go here',
      yoga: this.identifyYogas(planets),
      remedies: this.suggestRemedies(planets)
    };
  }

  static calculateNakshatra(moonLongitude: number): string {
    const nakshatras = [
      'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra',
      'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni',
      'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
      'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha',
      'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'
    ];
    
    const nakshatraIndex = Math.floor((moonLongitude / 360) * 27);
    return nakshatras[nakshatraIndex];
  }

  static identifyYogas(planets: PlanetPosition[]): string[] {
    const yogas = [];
    
    // Simple yoga identification logic
    const sun = planets.find(p => p.name === 'Sun');
    const moon = planets.find(p => p.name === 'Moon');
    const jupiter = planets.find(p => p.name === 'Jupiter');
    
    if (sun && moon) {
      const angle = Math.abs(sun.longitude - moon.longitude);
      if (angle < 10) yogas.push('Budhaditya Yoga - Intelligence and wisdom');
    }
    
    if (jupiter) {
      yogas.push('Jupiter blessings - Wisdom and prosperity');
    }

    return yogas;
  }

  static suggestRemedies(planets: PlanetPosition[]): any {
    return {
      gemstones: ['Ruby for Sun', 'Pearl for Moon', 'Emerald for Mercury'],
      mantras: ['Om Suryaya Namaha', 'Om Chandraya Namaha'],
      fasting: ['Sunday for Sun', 'Monday for Moon'],
      charity: ['Donate wheat on Sundays', 'Donate rice on Mondays']
    };
  }

  static generateWesternAnalysis(planets: PlanetPosition[], houses: any[]): any {
    return {
      sunSign: planets.find(p => p.name === 'Sun')?.sign || 'Unknown',
      moonSign: planets.find(p => p.name === 'Moon')?.sign || 'Unknown',
      risingSign: houses[0]?.sign || 'Unknown',
      elements: this.analyzeElements(planets),
      modalities: this.analyzeModalities(planets)
    };
  }

  static analyzeElements(planets: PlanetPosition[]): any {
    const elements = { fire: 0, earth: 0, air: 0, water: 0 };
    const fireSign = ['Aries', 'Leo', 'Sagittarius'];
    const earthSigns = ['Taurus', 'Virgo', 'Capricorn'];
    const airSigns = ['Gemini', 'Libra', 'Aquarius'];
    const waterSigns = ['Cancer', 'Scorpio', 'Pisces'];

    planets.forEach(planet => {
      if (fireSign.includes(planet.sign)) elements.fire++;
      else if (earthSigns.includes(planet.sign)) elements.earth++;
      else if (airSigns.includes(planet.sign)) elements.air++;
      else if (waterSigns.includes(planet.sign)) elements.water++;
    });

    return elements;
  }

  static analyzeModalities(planets: PlanetPosition[]): any {
    const modalities = { cardinal: 0, fixed: 0, mutable: 0 };
    const cardinalSigns = ['Aries', 'Cancer', 'Libra', 'Capricorn'];
    const fixedSigns = ['Taurus', 'Leo', 'Scorpio', 'Aquarius'];
    const mutableSigns = ['Gemini', 'Virgo', 'Sagittarius', 'Pisces'];

    planets.forEach(planet => {
      if (cardinalSigns.includes(planet.sign)) modalities.cardinal++;
      else if (fixedSigns.includes(planet.sign)) modalities.fixed++;
      else if (mutableSigns.includes(planet.sign)) modalities.mutable++;
    });

    return modalities;
  }
}
