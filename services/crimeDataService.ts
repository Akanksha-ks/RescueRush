export interface CrimeData {
  safetyScore: number;
  riskLevel: 'Low' | 'Moderate' | 'High' | 'Very High';
  crimeRate: number;
  nearbyIncidents: number;
  recommendations: string[];
}

export class CrimeDataService {
  private cache: Map<string, CrimeData> = new Map();

  async getCrimeData(
    latitude: number, 
    longitude: number, 
    radius: number = 1000
  ): Promise<CrimeData> {
    const cacheKey = `${latitude.toFixed(4)},${longitude.toFixed(4)}`;
    
    // Return cached data if available
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey)!;
    }

    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 500));

    // Generate mock crime data based on time and location factors
    const crimeData = this.generateMockCrimeData(latitude, longitude);
    this.cache.set(cacheKey, crimeData);

    return crimeData;
  }

  private generateMockCrimeData(latitude: number, longitude: number): CrimeData {
    const hour = new Date().getHours();
    const isNight = hour >= 20 || hour <= 6;
    const isWeekend = [0, 6].includes(new Date().getDay());
    
    // Base safety score (0-100)
    let safetyScore = 70;
    
    // Adjust based on time factors
    if (isNight) safetyScore -= 20;
    if (isWeekend) safetyScore -= 10;
    
    // Add some randomness based on "location"
    const locationFactor = (latitude + longitude) % 30;
    safetyScore -= locationFactor;
    
    // Ensure score is within bounds
    safetyScore = Math.max(10, Math.min(95, safetyScore));
    
    const crimeRate = Math.round((100 - safetyScore) / 10);
    const nearbyIncidents = Math.floor(crimeRate * 0.5);

    return {
      safetyScore: Math.round(safetyScore),
      riskLevel: this.getRiskLevel(safetyScore),
      crimeRate,
      nearbyIncidents,
      recommendations: this.generateRecommendations(safetyScore, isNight),
    };
  }

  private getRiskLevel(safetyScore: number): 'Low' | 'Moderate' | 'High' | 'Very High' {
    if (safetyScore >= 80) return 'Low';
    if (safetyScore >= 60) return 'Moderate';
    if (safetyScore >= 40) return 'High';
    return 'Very High';
  }

  private generateRecommendations(safetyScore: number, isNight: boolean): string[] {
    const recommendations: string[] = [];
    
    if (safetyScore < 60) {
      recommendations.push('Stay in well-lit areas');
      recommendations.push('Avoid isolated routes');
      recommendations.push('Keep emergency contacts accessible');
    }
    
    if (safetyScore < 40) {
      recommendations.push('Consider calling a trusted contact');
      recommendations.push('Use Safe Route feature for navigation');
      recommendations.push('Be aware of your surroundings');
    }
    
    if (isNight) {
      recommendations.push('Increased caution recommended at night');
    }
    
    if (safetyScore >= 70) {
      recommendations.push('Area appears safe - remain vigilant');
    }

    return recommendations;
  }

  getTimeBasedRisk(): number {
    const hour = new Date().getHours();
    
    if (hour >= 22 || hour <= 5) return 0.7; // 10 PM - 5 AM
    if (hour >= 20 || hour <= 7) return 0.5; // 8 PM - 7 AM
    return 0.3; // Day time
  }

  // Clear cache (useful for testing or when data should be refreshed)
  clearCache(): void {
    this.cache.clear();
  }
}

export const crimeDataService = new CrimeDataService();