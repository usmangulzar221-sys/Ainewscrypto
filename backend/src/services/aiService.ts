import axios from 'axios';

export class AIService {
  
  static async generatePredictions(analysisData: any): Promise<any> {
    const prompt = this.buildPredictionPrompt(analysisData);
    
    // If OpenAI API key is available, use it
    if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your_openai_api_key') {
      try {
        return await this.callOpenAI(prompt);
      } catch (error) {
        console.error('OpenAI API error:', error);
        return this.generateFallbackPredictions(analysisData);
      }
    }
    
    // Otherwise use fallback predictions
    return this.generateFallbackPredictions(analysisData);
  }

  static buildPredictionPrompt(analysisData: any): string {
    const { birthChart, vedicAnalysis, westernAnalysis, healthAnalysis, personalData } = analysisData;
    
    return `
You are an advanced Astro-Bio Intelligence AI, trained on global astrology systems (Vedic, Western, Chinese, and Arabic), biological sciences, medical data, and human analytics.

Analyze the following birth chart and health data to provide comprehensive predictions:

Personal Data:
- Name: ${personalData.name}
- Date of Birth: ${personalData.dateOfBirth}
- Place of Birth: ${personalData.placeOfBirth}

Birth Chart Summary:
- Sun Sign: ${birthChart.sun?.sign}
- Moon Sign: ${birthChart.moon?.sign}
- Ascendant: ${birthChart.ascendant?.sign}

Vedic Analysis:
- Nakshatra: ${vedicAnalysis?.nakshatra}
- Yogas: ${vedicAnalysis?.yoga?.join(', ')}

Western Analysis:
- Sun Sign: ${westernAnalysis?.sunSign}
- Moon Sign: ${westernAnalysis?.moonSign}
- Rising Sign: ${westernAnalysis?.risingSign}

Health Analysis:
- Vata: ${healthAnalysis?.doshas?.vata}%
- Pitta: ${healthAnalysis?.doshas?.pitta}%
- Kapha: ${healthAnalysis?.doshas?.kapha}%

Please provide:
1. Daily prediction (today's energy and focus)
2. Monthly prediction (this month's trends)
3. Yearly prediction (major themes for the year)
4. Career guidance
5. Health insights
6. Relationship predictions
7. Overall AI fusion insights combining all systems

Keep the tone gentle, spiritual, and balanced between scientific reasoning and spiritual insight.
Include the medical disclaimer that these are general wellness suggestions and not medical prescriptions.
    `.trim();
  }

  static async callOpenAI(prompt: string): Promise<any> {
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are an expert astrologer and health advisor combining Vedic, Western astrology with Ayurvedic principles.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 1500
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const aiResponse = response.data.choices[0].message.content;
    return this.parsePredictions(aiResponse);
  }

  static parsePredictions(aiResponse: string): any {
    // Simple parsing logic - in production, this would be more sophisticated
    return {
      daily: this.extractSection(aiResponse, 'daily') || 'Focus on balance and mindfulness today.',
      monthly: this.extractSection(aiResponse, 'monthly') || 'This month brings opportunities for growth.',
      yearly: this.extractSection(aiResponse, 'yearly') || 'The year ahead holds promise and transformation.',
      career: this.extractSection(aiResponse, 'career') || 'Professional growth is indicated.',
      health: this.extractSection(aiResponse, 'health') || 'Maintain balance in diet and lifestyle.',
      relationships: this.extractSection(aiResponse, 'relationship') || 'Harmonious connections are favored.',
      aiInsights: aiResponse
    };
  }

  static extractSection(text: string, section: string): string {
    const regex = new RegExp(`${section}[:\\s]+([^\\n]+(?:\\n(?!\\d+\\.|[A-Z][a-z]+:)[^\\n]+)*)`, 'i');
    const match = text.match(regex);
    return match ? match[1].trim() : '';
  }

  static generateFallbackPredictions(analysisData: any): any {
    const { birthChart, vedicAnalysis, westernAnalysis, healthAnalysis } = analysisData;
    
    const sunSign = birthChart.sun?.sign || 'Unknown';
    const moonSign = birthChart.moon?.sign || 'Unknown';
    const ascendant = birthChart.ascendant?.sign || 'Unknown';

    return {
      daily: `With your ${sunSign} Sun and ${moonSign} Moon, today favors introspection and planning. Focus on your core strengths and maintain emotional balance.`,
      
      monthly: `This month, your ${ascendant} rising sign brings opportunities for personal growth. The planetary transits suggest a time for both action and reflection. Stay grounded and trust your intuition.`,
      
      yearly: `The year ahead shows significant potential for transformation. Your birth chart indicates a period of learning and expansion. Key themes include personal development, relationship evolution, and career advancement. Stay open to new possibilities.`,
      
      career: `Your planetary positions suggest natural leadership abilities and creative problem-solving skills. ${sunSign} energy brings determination, while ${moonSign} Moon adds emotional intelligence. Focus on collaborative projects and long-term planning.`,
      
      health: `Based on your dosha analysis (Vata: ${healthAnalysis.doshas.vata}%, Pitta: ${healthAnalysis.doshas.pitta}%, Kapha: ${healthAnalysis.doshas.kapha}%), maintain balance through appropriate diet and lifestyle. ${this.getDoshaAdvice(healthAnalysis.doshas)} Regular exercise and stress management are essential.`,
      
      relationships: `Your ${moonSign} Moon indicates emotional depth and sensitivity in relationships. The current planetary positions favor honest communication and mutual understanding. Nurture existing bonds while remaining open to new connections.`,
      
      aiInsights: `
🌟 AstroBio Fusion Analysis 🌟

Your unique astrological blueprint combines ${sunSign} Sun (core identity), ${moonSign} Moon (emotional nature), and ${ascendant} Ascendant (outer personality). This creates a multifaceted individual with diverse strengths.

Vedic Insights: Your Nakshatra (${vedicAnalysis?.nakshatra}) reveals your soul's purpose and karmic patterns. The identified yogas suggest specific blessings and areas of focus.

Western Perspective: The elemental balance in your chart shows your natural tendencies and areas for development. Your modalities indicate how you approach life's challenges.

Health & Wellness: Your Ayurvedic constitution suggests a ${this.getDominantDosha(healthAnalysis.doshas)} predominance. This influences your physical tendencies, mental patterns, and optimal lifestyle choices.

Integrated Guidance: By combining these ancient wisdom traditions with modern understanding, we see a complete picture of your potential. Focus on balancing your natural tendencies while embracing your unique gifts.

Remember: You are a co-creator of your destiny. These insights are tools for self-awareness and growth, not fixed limitations.

⚠️ Medical Disclaimer: All health suggestions are general wellness guidance. Always consult licensed healthcare professionals for medical advice.
      `.trim()
    };
  }

  static getDominantDosha(doshas: any): string {
    const max = Math.max(doshas.vata, doshas.pitta, doshas.kapha);
    if (doshas.vata === max) return 'Vata';
    if (doshas.pitta === max) return 'Pitta';
    return 'Kapha';
  }

  static getDoshaAdvice(doshas: any): string {
    const dominant = this.getDominantDosha(doshas);
    const advice = {
      Vata: 'Focus on warmth, routine, and grounding practices.',
      Pitta: 'Emphasize cooling foods and stress reduction.',
      Kapha: 'Prioritize movement, light foods, and stimulation.'
    };
    return advice[dominant as keyof typeof advice];
  }
}
