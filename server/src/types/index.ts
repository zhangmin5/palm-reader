export interface DimensionResult {
  name: string;
  icon: string;
  score: number;
  description: string;
  advice: string;
  keywords: string[];
}

export interface HandShapeResult {
  type: string;
  score: number;
  description: string;
  personality: string[];
}

export interface FortuneResult {
  element: string;
  lucky_color: string;
  lucky_number: number;
  recent_advice: string;
  career_fortune: string;
  love_fortune: string;
  wealth_fortune: string;
}

export interface PalmAnalysisResult {
  overall_score: number;
  overall_rating: string;
  summary: string;
  dimensions: {
    vitality_line: DimensionResult;
    wisdom_line: DimensionResult;
    emotion_line: DimensionResult;
    career_line: DimensionResult;
    fate_line: DimensionResult;
  };
  hand_shape: HandShapeResult;
  fortune: FortuneResult;
  blessing: string;
}

export interface AnalysisRecord {
  id: string;
  result: PalmAnalysisResult;
  createdAt: string;
}
