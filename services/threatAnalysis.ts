export interface ThreatFactors {
  timeOfDay: number;
  dayOfWeek: number;
  historicalRisk: number;
}

export interface ThreatAnalysisResult {
  safety_score: number;
  risk_level: string;
  recommendations: string[];
  factors: ThreatFactors;
}

export class ThreatAnalyzer {
  async analyzeLocationThreat(location: any): Promise<ThreatAnalysisResult> {
    const factors: ThreatFactors = {
      timeOfDay: this.getTimeOfDayFactor(),
      dayOfWeek: this.getDayOfWeekFactor(),
      historicalRisk: await this.getHistoricalRisk(location),
    };

    // ✅ FIXED: Cast via `unknown` to safely match Record<string, number>
    const safetyScore = this.calculateThreatScore(factors as unknown as Record<string, number>);

    return {
      safety_score: safetyScore,
      risk_level: this.getRiskLevel(safetyScore),
      recommendations: this.generateRecommendations(safetyScore),
      factors: factors,
    };
  }

  private getTimeOfDayFactor(): number {
    const hour = new Date().getHours();
    if (hour >= 22 || hour <= 5) return 0.8; // 10 PM - 5 AM
    if (hour >= 20 || hour <= 7) return 0.6; // 8 PM - 7 AM
    if (hour >= 18 || hour <= 9) return 0.4; // 6 PM - 9 AM
    return 0.2; // Daytime
  }

  private getDayOfWeekFactor(): number {
    const day = new Date().getDay();
    return day === 0 || day === 6 ? 0.6 : 0.4; // Weekend vs Weekday
  }

  private async getHistoricalRisk(location: any): Promise<number> {
    // Simulate historical risk analysis
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(0.5 + (Math.random() - 0.5) * 0.3);
      }, 500);
    });
  }

  private calculateThreatScore(factors: Record<string, number>): number {
    const weights: Record<string, number> = {
      timeOfDay: 0.4,
      dayOfWeek: 0.3,
      historicalRisk: 0.3,
    };

    let threatScore = 0;
    for (const [factor, value] of Object.entries(factors)) {
      const numericValue = value as number;
      const weight = weights[factor] ?? 0;
      threatScore += numericValue * weight;
    }

    const safetyScore = Math.round((1 - threatScore) * 100);
    return Math.max(0, Math.min(100, safetyScore));
  }

  private getRiskLevel(score: number): string {
    if (score >= 80) return "Low";
    if (score >= 60) return "Moderate";
    if (score >= 40) return "Elevated";
    return "High";
  }

  private generateRecommendations(score: number): string[] {
    const recommendations: string[] = [];

    if (score < 60) {
      recommendations.push("Stay in well-lit areas");
      recommendations.push("Avoid isolated routes");
      recommendations.push("Keep your phone accessible");
    }

    if (score < 40) {
      recommendations.push("Consider calling a trusted contact");
      recommendations.push("Use the Safe Route feature for navigation");
      recommendations.push("Be aware of your surroundings");
    }

    if (score >= 70) {
      recommendations.push("Area appears safe — remain vigilant");
    }

    return recommendations;
  }

  getTimeBasedRisk(): number {
    const hour = new Date().getHours();
    if (hour >= 22 || hour <= 5) return 0.7;
    if (hour >= 20 || hour <= 7) return 0.5;
    return 0.3;
  }

  analyzeAudioPattern(audioData: any): number {
    // Simulated audio pattern analysis
    return Math.random() * 0.3;
  }
}

export const threatAnalyzer = new ThreatAnalyzer();
