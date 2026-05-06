import { PalmService } from '../src/services/palm.service';

describe('PalmService', () => {
  let service: PalmService;

  beforeEach(() => {
    service = new PalmService();
  });

  describe('parseAnalysisResult', () => {
    it('should parse valid JSON response', () => {
      const mockResponse = JSON.stringify({
        overall_score: 82,
        overall_rating: '⭐⭐⭐⭐',
        summary: '手掌纹路清晰，运势整体向好。',
        dimensions: {
          vitality_line: {
            name: '生命线',
            icon: '🔴',
            score: 8,
            description: '生命线长而清晰，弧度优美',
            advice: '保持健康生活方式',
            keywords: ['活力充沛', '健康良好'],
          },
          wisdom_line: {
            name: '智慧线',
            icon: '🟡',
            score: 7,
            description: '智慧线平直有力',
            advice: '多阅读学习',
            keywords: ['思维敏捷'],
          },
          emotion_line: {
            name: '感情线',
            icon: '💗',
            score: 9,
            description: '感情线优美',
            advice: '珍惜身边的人',
            keywords: ['重情重义'],
          },
          career_line: {
            name: '事业线',
            icon: '🌟',
            score: 7,
            description: '事业线清晰',
            advice: '把握机遇',
            keywords: ['事业有成'],
          },
          fate_line: {
            name: '命运线',
            icon: '🌀',
            score: 6,
            description: '命运线略有波折',
            advice: '坚持本心',
            keywords: ['命运多舛但终将成功'],
          },
        },
        hand_shape: {
          type: '方形手',
          score: 7,
          description: '手掌方正，指节分明',
          personality: ['务实', '可靠'],
        },
        fortune: {
          element: '土',
          lucky_color: '金色',
          lucky_number: 6,
          recent_advice: '近期运势上扬',
          career_fortune: '事业稳步上升',
          love_fortune: '感情甜蜜',
          wealth_fortune: '财运亨通',
        },
        blessing: '愿你前程似锦！✨',
      });

      const result = service.parseAnalysisResult(mockResponse);

      expect(result.overall_score).toBe(82);
      expect(result.overall_rating).toBe('⭐⭐⭐⭐');
      expect(result.summary).toContain('手掌');
      expect(result.dimensions.vitality_line.score).toBe(8);
      expect(result.hand_shape.type).toBe('方形手');
      expect(result.fortune.element).toBe('土');
      expect(result.blessing).toContain('✨');
    });

    it('should parse JSON wrapped in markdown code block', () => {
      const mockResponse = '```json\n{"overall_score":75,"overall_rating":"⭐⭐⭐⭐","summary":"test","dimensions":{"vitality_line":{"name":"生命线","icon":"🔴","score":7,"description":"test","advice":"test","keywords":[]},"wisdom_line":{"name":"智慧线","icon":"🟡","score":7,"description":"test","advice":"test","keywords":[]},"emotion_line":{"name":"感情线","icon":"💗","score":7,"description":"test","advice":"test","keywords":[]},"career_line":{"name":"事业线","icon":"🌟","score":7,"description":"test","advice":"test","keywords":[]},"fate_line":{"name":"命运线","icon":"🌀","score":7,"description":"test","advice":"test","keywords":[]}},"hand_shape":{"type":"test","score":7,"description":"test","personality":[]},"fortune":{"element":"金","lucky_color":"红色","lucky_number":8,"recent_advice":"test","career_fortune":"test","love_fortune":"test","wealth_fortune":"test"},"blessing":"test"}\n```';

      const result = service.parseAnalysisResult(mockResponse);
      expect(result.overall_score).toBe(75);
    });

    it('should apply defaults for missing fields', () => {
      const mockResponse = '{"overall_score":80}';
      const result = service.parseAnalysisResult(mockResponse);

      expect(result.overall_score).toBe(80);
      expect(result.dimensions.vitality_line.name).toBe('生命线');
      expect(result.hand_shape).toBeDefined();
      expect(result.fortune).toBeDefined();
      expect(result.blessing).toBeDefined();
    });

    it('should throw error for invalid response', () => {
      expect(() => service.parseAnalysisResult('not valid json at all')).toThrow(
        'Failed to parse AI response'
      );
    });
  });

  describe('saveResult and getResult', () => {
    it('should save and retrieve results', () => {
      const mockResult = {
        overall_score: 85,
        overall_rating: '⭐⭐⭐⭐',
        summary: 'test',
        dimensions: {
          vitality_line: { name: '生命线', icon: '🔴', score: 8, description: 'test', advice: 'test', keywords: [] },
          wisdom_line: { name: '智慧线', icon: '🟡', score: 7, description: 'test', advice: 'test', keywords: [] },
          emotion_line: { name: '感情线', icon: '💗', score: 7, description: 'test', advice: 'test', keywords: [] },
          career_line: { name: '事业线', icon: '🌟', score: 7, description: 'test', advice: 'test', keywords: [] },
          fate_line: { name: '命运线', icon: '🌀', score: 7, description: 'test', advice: 'test', keywords: [] },
        },
        hand_shape: { type: 'test', score: 7, description: 'test', personality: [] },
        fortune: { element: '金', lucky_color: '红色', lucky_number: 8, recent_advice: 'test', career_fortune: 'test', love_fortune: 'test', wealth_fortune: 'test' },
        blessing: 'test',
      } as any;

      const id = service.saveResult(mockResult);
      expect(id).toMatch(/^palm_/);

      const retrieved = service.getResult(id);
      expect(retrieved).toBeDefined();
      expect(retrieved!.result.overall_score).toBe(85);
      expect(retrieved!.id).toBe(id);
    });

    it('should return undefined for non-existent ID', () => {
      expect(service.getResult('nonexistent')).toBeUndefined();
    });
  });
});
