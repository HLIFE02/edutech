import { ChatMessage } from '../utils/types';

const API_KEY = import.meta.env.VITE_OPENAI_API_KEY;

interface OpenAIChatResponse {
    choices: {
        message: {
            content: string;
        };
    }[];
    error?: {
        message: string;
    };
}

export const callGPT = async (userMsg: string, systemMsg: string): Promise<string> => {
    if (!API_KEY) {
        throw new Error('OpenAI API Key가 설정되지 않았습니다.');
    }

    try {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${API_KEY}`
            },
            body: JSON.stringify({
                model: 'gpt-4o-mini',
                messages: [
                    { role: "system", content: systemMsg },
                    { role: "user", content: userMsg }
                ],
                max_tokens: 300
            })
        });

        const data: OpenAIChatResponse = await res.json();

        if (data.error) throw new Error(data.error.message);
        if (!data.choices || data.choices.length === 0) throw new Error('응답이 없습니다.');

        return data.choices[0].message.content;
    } catch (err: any) {
        console.error('GPT API Error:', err);
        throw new Error(err.message || 'GPT 응답 중 오류가 발생했습니다.');
    }
};

export const speakText = async (text: string, voice: string = 'nova'): Promise<HTMLAudioElement> => {
    if (!API_KEY) {
        throw new Error('OpenAI API Key가 설정되지 않았습니다.');
    }

    try {
        const res = await fetch('https://api.openai.com/v1/audio/speech', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${API_KEY}`
            },
            body: JSON.stringify({
                model: "tts-1",
                input: text,
                voice: voice,
                speed: 1.0
            })
        });

        if (!res.ok) {
            const errorData = await res.json();
            throw new Error(errorData.error?.message || '음성 생성 실패');
        }

        const blob = await res.blob();
        const audioUrl = URL.createObjectURL(blob);
        const audio = new Audio(audioUrl);

        audio.onended = () => {
            URL.revokeObjectURL(audioUrl);
        };

        return audio;
    } catch (err: any) {
        console.error('TTS Error:', err);
        throw new Error(err.message || '음성 생성 중 오류가 발생했습니다.');
    }
};

export const summarizeChat = async (messages: { role: string; content: string }[]): Promise<string> => {
    if (!API_KEY) throw new Error('OpenAI API Key가 설정되지 않았습니다.');

    const conversation = messages
        .filter(m => m.role === 'user' || m.role === 'ai')
        .map(m => `${m.role === 'user' ? '사용자' : 'AI'}: ${m.content}`)
        .join('\n');

    if (!conversation) return '';

    try {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${API_KEY}`
            },
            body: JSON.stringify({
                model: 'gpt-4o-mini',
                messages: [
                    { role: "system", content: "다음 대화 내용을 바탕으로 학습한 핵심 내용을 3줄 이내로 요약해줘. 노트에 적기 좋은 말투로 작성해." },
                    { role: "user", content: conversation }
                ],
                max_tokens: 200
            })
        });

        const data = await res.json();
        return data.choices[0].message.content;
    } catch (err) {
        console.error('Summarization Error:', err);
        return '';
    }
};

export const evaluateUnderstanding = async (concept: string, userExplanation: string): Promise<{
    score: number;
    feedback: string;
    strengths: string[];
    improvements: string[];
}> => {
    if (!API_KEY) throw new Error('OpenAI API Key가 설정되지 않았습니다.');

    const systemPrompt = `당신은 학습 평가 전문가입니다. 사용자가 "${concept}" 개념을 얼마나 잘 이해하고 있는지 평가해주세요.

평가 기준:
- 개념의 핵심을 정확히 파악했는가?
- 쉬운 말로 설명할 수 있는가?
- 예시나 비유를 들 수 있는가?
- 관련 개념과의 연결을 이해하는가?

다음 JSON 형식으로 응답해주세요:
{
  "score": 0-100 사이의 점수,
  "feedback": "전반적인 피드백 (2-3문장)",
  "strengths": ["잘한 점 1", "잘한 점 2"],
  "improvements": ["개선할 점 1", "개선할 점 2"]
}`;

    try {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${API_KEY}`
            },
            body: JSON.stringify({
                model: 'gpt-4o-mini',
                messages: [
                    { role: "system", content: systemPrompt },
                    { role: "user", content: userExplanation }
                ],
                max_tokens: 500,
                response_format: { type: "json_object" }
            })
        });

        const data = await res.json();
        const result = JSON.parse(data.choices[0].message.content);

        return {
            score: result.score || 0,
            feedback: result.feedback || '평가를 완료했습니다.',
            strengths: result.strengths || [],
            improvements: result.improvements || []
        };
    } catch (err) {
        console.error('Evaluation Error:', err);
        throw new Error('평가 중 오류가 발생했습니다.');
    }
};
