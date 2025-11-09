import { PlanetPosition } from './astrologyService';

export interface HealthData {
  height?: number;
  weight?: number;
  medicalConditions?: string[];
  dateOfBirth: Date;
}

export class HealthService {
  
  static calculateDoshas(birthData: any, planets: PlanetPosition[]): any {
    // Simplified dosha calculation based on planetary positions and birth data
    const moon = planets.find(p => p.name === 'Moon');
    const mars = planets.find(p => p.name === 'Mars');
    const sun = planets.find(p => p.name === 'Sun');

    let vata = 33;
    let pitta = 33;
    let kapha = 34;

    // Adjust based on moon sign
    if (moon) {
      const airSigns = ['Gemini', 'Libra', 'Aquarius'];
      const fireSigns = ['Aries', 'Leo', 'Sagittarius'];
      const waterSigns = ['Cancer', 'Scorpio', 'Pisces'];

      if (airSigns.includes(moon.sign)) {
        vata += 15;
        pitta -= 7;
        kapha -= 8;
      } else if (fireSigns.includes(moon.sign)) {
        pitta += 15;
        vata -= 7;
        kapha -= 8;
      } else if (waterSigns.includes(moon.sign)) {
        kapha += 15;
        vata -= 7;
        pitta -= 8;
      }
    }

    // Normalize to 100%
    const total = vata + pitta + kapha;
    vata = Math.round((vata / total) * 100);
    pitta = Math.round((pitta / total) * 100);
    kapha = 100 - vata - pitta;

    return { vata, pitta, kapha };
  }

  static analyzeHealthRisks(doshas: any, planets: PlanetPosition[], healthData: HealthData): string[] {
    const risks: string[] = [];

    // Vata imbalance risks
    if (doshas.vata > 40) {
      risks.push('Potential for anxiety, insomnia, and digestive issues');
      risks.push('May experience joint pain or nervous system sensitivity');
    }

    // Pitta imbalance risks
    if (doshas.pitta > 40) {
      risks.push('Tendency towards inflammation and acidity');
      risks.push('May experience skin issues or heat-related problems');
    }

    // Kapha imbalance risks
    if (doshas.kapha > 40) {
      risks.push('Potential for weight gain and sluggish metabolism');
      risks.push('May experience respiratory or sinus issues');
    }

    // Saturn influence
    const saturn = planets.find(p => p.name === 'Saturn');
    if (saturn) {
      risks.push('Saturn influence suggests focus on bone health and discipline');
    }

    // Mars influence
    const mars = planets.find(p => p.name === 'Mars');
    if (mars) {
      risks.push('Mars energy indicates need for physical activity and blood health');
    }

    return risks;
  }

  static generateRecommendations(doshas: any, healthRisks: string[]): string[] {
    const recommendations: string[] = [];

    // Vata balancing
    if (doshas.vata > 40) {
      recommendations.push('Follow a warm, grounding diet with cooked foods');
      recommendations.push('Practice calming activities like yoga and meditation');
      recommendations.push('Maintain regular sleep schedule and avoid cold, dry environments');
    }

    // Pitta balancing
    if (doshas.pitta > 40) {
      recommendations.push('Consume cooling foods and avoid spicy, acidic items');
      recommendations.push('Practice stress management and avoid excessive heat');
      recommendations.push('Include sweet fruits, coconut, and leafy greens in diet');
    }

    // Kapha balancing
    if (doshas.kapha > 40) {
      recommendations.push('Engage in regular vigorous exercise');
      recommendations.push('Eat light, warm, and spicy foods');
      recommendations.push('Avoid heavy, oily, and cold foods');
    }

    // General wellness
    recommendations.push('Drink adequate water throughout the day');
    recommendations.push('Practice pranayama (breathing exercises) daily');
    recommendations.push('Consider seasonal detox practices');

    return recommendations;
  }

  static generateDietPlan(doshas: any): any {
    const dominantDosha = Object.entries(doshas).reduce((a, b) => 
      doshas[a[0]] > doshas[b[0]] ? a : b
    )[0];

    const dietPlans = {
      vata: {
        favor: ['Warm cooked foods', 'Sweet fruits', 'Nuts and seeds', 'Ghee and oils', 'Root vegetables'],
        avoid: ['Cold raw foods', 'Dry snacks', 'Caffeine', 'Beans', 'Cruciferous vegetables'],
        herbs: ['Ginger', 'Cinnamon', 'Cardamom', 'Ashwagandha']
      },
      pitta: {
        favor: ['Cooling foods', 'Sweet fruits', 'Leafy greens', 'Coconut', 'Cucumber'],
        avoid: ['Spicy foods', 'Sour fruits', 'Tomatoes', 'Alcohol', 'Red meat'],
        herbs: ['Coriander', 'Fennel', 'Mint', 'Aloe vera']
      },
      kapha: {
        favor: ['Light foods', 'Spices', 'Leafy greens', 'Legumes', 'Apples and pears'],
        avoid: ['Heavy foods', 'Dairy', 'Fried foods', 'Sweet desserts', 'Excessive salt'],
        herbs: ['Turmeric', 'Black pepper', 'Ginger', 'Trikatu']
      }
    };

    return dietPlans[dominantDosha as keyof typeof dietPlans];
  }

  static calculateBMI(height?: number, weight?: number): any {
    if (!height || !weight) {
      return null;
    }

    const heightInMeters = height / 100;
    const bmi = weight / (heightInMeters * heightInMeters);
    
    let category = '';
    if (bmi < 18.5) category = 'Underweight';
    else if (bmi < 25) category = 'Normal weight';
    else if (bmi < 30) category = 'Overweight';
    else category = 'Obese';

    return {
      value: Math.round(bmi * 10) / 10,
      category
    };
  }

  static getHealthDisclaimer(): string {
    return `
⚠️ IMPORTANT MEDICAL DISCLAIMER ⚠️

The health information, predictions, and recommendations provided by this system are for 
educational and informational purposes only. They are NOT medical advice, diagnosis, or treatment.

- This analysis combines astrological insights with general wellness principles
- Individual health conditions vary greatly and require professional medical evaluation
- ALWAYS consult with a qualified, licensed healthcare provider before:
  * Making any health decisions
  * Starting any treatment or remedy
  * Changing your diet or exercise routine
  * Taking any supplements or herbs
  * Stopping any prescribed medications

- In case of medical emergency, contact emergency services immediately
- This system does not replace professional medical care
- The creators and operators of this system are not liable for any health outcomes

Your health and safety are paramount. Please use this information as a complementary 
tool alongside proper medical care from licensed professionals.
    `.trim();
  }
}
