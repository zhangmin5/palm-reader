import axios from 'axios';
import config from '../config';
import { PalmAnalysisResult, AnalysisRecord } from '../types';
import { PALM_READING_SYSTEM_PROMPT } from './prompts';

// In-memory store for analysis results
const analysisStore = new Map<string, AnalysisRecord>();

export class PalmService {
  /**
   * Analyze a palm image using Qwen-VL model via DashScope API
   */
  async analyzePalmImage(imageBase64: string): Promise<PalmAnalysisResult> {
    if (!config.dashscope.apiKey) {
      throw new Error('DASHSCOPE_API_KEY is not configured');
    }

    // Strip data URL prefix if present
    const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, '');

    const response = await axios.post(
      `${config.dashscope.baseUrl}/chat/completions`,
      {
        model: config.dashscope.model,
        messages: [
          {
            role: 'system',
            content: PALM_READING_SYSTEM_PROMPT,
          },
          {
            role: 'user',
            content: [
              {
                type: 'image_url',
                image_url: { url: `data:image/jpeg;base64,${base64Data}` },
              },
              {
                type: 'text',
                text: '请详细分析这张手掌照片，按照手相学给出全面的分析。',
              },
            ],
          },
        ],
        temperature: 0.7,
        max_tokens: 4000,
      },
      {
        headers: {
          Authorization: `Bearer ${config.dashscope.apiKey}`,
          'Content-Type': 'application/json',
        },
        timeout: 60000,
      }
    );

    const aiText = response.data.choices[0].message.content;
    return this.parseAnalysisResult(aiText);
  }

  /**
   * Parse the AI response text into a structured PalmAnalysisResult
   */
  parseAnalysisResult(aiText: string): PalmAnalysisResult {
    // Try to extract JSON from the response
    let jsonStr = aiText.trim();

    // Remove markdown code block if present
    const jsonMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1].trim();
    }

    // Try to find JSON object in the text
    const objectMatch = jsonStr.match(/\{[\s\S]*\}/);
    if (objectMatch) {
      jsonStr = objectMatch[0];
    }

    try {
      const parsed = JSON.parse(jsonStr);
      return this.validateAndNormalize(parsed);
    } catch {
      throw new Error(`Failed to parse AI response as JSON: ${aiText.substring(0, 200)}...`);
    }
  }

  /**
   * Validate and normalize the parsed result with defaults
   */
  private validateAndNormalize(data: Record<string, any>): PalmAnalysisResult {
    const defaultDimension = (name: string, icon: string) => ({
      name,
      icon,
      score: 7,
      description: `${name}分析暂不可用，请参考其他维度。`,
      advice: '保持积极心态，一切都会越来越好。',
      keywords: ['积极向上'],
    });

    return {
      overall_score: data.overall_score || 75,
      overall_rating: data.overall_rating || '⭐⭐⭐⭐',
      summary: data.summary || '手掌纹理清晰，整体运势良好。',
      dimensions: {
        vitality_line: data.dimensions?.vitality_line || defaultDimension('生命线', '🔴'),
        wisdom_line: data.dimensions?.wisdom_line || defaultDimension('智慧线', '🟡'),
        emotion_line: data.dimensions?.emotion_line || defaultDimension('感情线', '💗'),
        career_line: data.dimensions?.career_line || defaultDimension('事业线', '🌟'),
        fate_line: data.dimensions?.fate_line || defaultDimension('命运线', '🌀'),
      },
      hand_shape: data.hand_shape || {
        type: '未知',
        score: 7,
        description: '手型特征待进一步分析。',
        personality: ['独特', '有个性'],
      },
      fortune: data.fortune || {
        element: '金',
        lucky_color: '金色',
        lucky_number: 8,
        recent_advice: '保持积极心态，好运自然来。',
        career_fortune: '事业运势稳步上升。',
        love_fortune: '感情生活值得期待。',
        wealth_fortune: '财运平稳向好。',
      },
      blessing: data.blessing || '愿你的人生道路充满阳光与希望！✨',
    };
  }

  /**
   * Save an analysis result and return its ID
   */
  saveResult(result: PalmAnalysisResult): string {
    const id = `palm_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    const record: AnalysisRecord = {
      id,
      result,
      createdAt: new Date().toISOString(),
    };
    analysisStore.set(id, record);
    return id;
  }

  /**
   * Get a saved analysis result by ID
   */
  getResult(id: string): AnalysisRecord | undefined {
    return analysisStore.get(id);
  }
}

export const palmService = new PalmService();
