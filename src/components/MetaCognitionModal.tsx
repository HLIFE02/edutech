import React, { useState, useEffect, useRef } from 'react';
import { X, Mic, StopCircle } from 'lucide-react';
import { Node } from '../utils/types';
import { evaluateUnderstanding } from '../services/openaiService';

interface MetaCognitionModalProps {
    isOpen: boolean;
    onClose: () => void;
    selectedNode: Node;
    onSaveScore?: (score: number) => void;
}

interface EvaluationResult {
    score: number;
    feedback: string;
    strengths: string[];
    improvements: string[];
}

// Web Speech API 타입 정의
declare global {
    interface Window {
        webkitSpeechRecognition: any;
    }
}

export const MetaCognitionModal = ({ isOpen, onClose, selectedNode, onSaveScore }: MetaCognitionModalProps) => {
    const [isListening, setIsListening] = useState(false);
    const [userExplanation, setUserExplanation] = useState('');
    const [recognition, setRecognition] = useState<any>(null);
    const [isEvaluating, setIsEvaluating] = useState(false);
    const [result, setResult] = useState<EvaluationResult | null>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    // STT 초기화
    useEffect(() => {
        if (isOpen && 'webkitSpeechRecognition' in window) {
            const r = new window.webkitSpeechRecognition();
            r.lang = 'ko-KR';
            r.continuous = true;
            r.interimResults = false;

            r.onstart = () => {
                setIsListening(true);
            };

            r.onresult = (e: any) => {
                const transcript = Array.from(e.results)
                    .map((result: any) => result[0].transcript)
                    .join(' ');
                setUserExplanation(transcript);
            };

            r.onerror = (e: any) => {
                console.error('Speech Error:', e.error);
                setIsListening(false);
            };

            r.onend = () => {
                setIsListening(false);
            };

            setRecognition(r);
        }

        return () => {
            if (recognition) recognition.stop();
        };
    }, [isOpen]);

    // 모달 열릴 때 초기화
    useEffect(() => {
        if (isOpen) {
            setUserExplanation('');
            setResult(null);
            setIsListening(false);
        }
    }, [isOpen]);

    const toggleRecording = () => {
        if (!recognition) {
            alert('음성 인식을 지원하지 않는 브라우저입니다.');
            return;
        }

        if (isListening) {
            recognition.stop();
        } else {
            recognition.start();
        }
    };

    const handleEvaluate = async () => {
        if (!userExplanation.trim()) {
            alert('먼저 개념을 설명해주세요!');
            return;
        }

        setIsEvaluating(true);
        try {
            const evaluation = await evaluateUnderstanding(selectedNode.label, userExplanation);
            setResult(evaluation);

            // 점수 자동 저장
            if (onSaveScore && evaluation.score !== undefined) {
                onSaveScore(evaluation.score);
            }
        } catch (error: any) {
            alert('평가 중 오류가 발생했습니다: ' + error.message);
        } finally {
            setIsEvaluating(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4">
            <div className="bg-slate-900 rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden border border-slate-700">
                {/* Header */}
                <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-6 border-b border-slate-700 relative">
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>

                    <p className="text-xs text-slate-500 uppercase tracking-wider mb-2">Metacognition Check</p>
                    <h2 className="text-2xl font-bold text-white mb-1">
                        설명할 수 있어야<br />진짜 아는 것입니다.
                    </h2>
                </div>

                {/* Content */}
                <div className="p-6 space-y-6">
                    {/* Target Concept */}
                    <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700/50">
                        <p className="text-xs text-slate-400 mb-1">Target Concept</p>
                        <p className="text-lg font-bold text-white">{selectedNode.label}</p>
                    </div>

                    {/* Explanation Input */}
                    <div className="relative">
                        <textarea
                            ref={textareaRef}
                            value={userExplanation}
                            onChange={(e) => setUserExplanation(e.target.value)}
                            placeholder="이 개념을 5살 아이에게 설명한다고 생각하고 설명해보세요. 음성이나 문자로 입력하세요."
                            className="w-full h-40 bg-slate-800/30 border border-slate-700/50 rounded-xl p-4 text-slate-200 text-sm resize-none focus:outline-none focus:border-emerald-500/50 transition-colors placeholder:text-slate-500"
                            disabled={isListening}
                        />

                        {/* Mic Button */}
                        <button
                            onClick={toggleRecording}
                            className={`absolute bottom-4 right-4 p-3 rounded-full transition-all duration-300 ${isListening
                                    ? 'bg-emerald-500 scale-110 shadow-lg shadow-emerald-500/50'
                                    : 'bg-slate-700 hover:bg-slate-600'
                                }`}
                        >
                            {isListening ? (
                                <StopCircle className="w-5 h-5 text-white" />
                            ) : (
                                <Mic className="w-5 h-5 text-white" />
                            )}
                        </button>
                    </div>

                    {/* Evaluate Button */}
                    <button
                        onClick={handleEvaluate}
                        disabled={isEvaluating || !userExplanation.trim()}
                        className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:text-slate-500 text-white rounded-xl font-bold transition-all duration-300 flex items-center justify-center gap-2"
                    >
                        {isEvaluating ? (
                            <>
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                평가 중...
                            </>
                        ) : (
                            <>
                                <Mic className="w-5 h-5" />
                                평가 받기
                            </>
                        )}
                    </button>

                    {/* Result */}
                    {result && (
                        <div className="bg-gradient-to-br from-emerald-900/30 to-teal-900/30 rounded-xl p-6 border border-emerald-700/30 space-y-4 animate-fade-in">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-bold text-emerald-400">평가 결과</h3>
                                <div className="text-3xl font-black text-emerald-400">
                                    {result.score}<span className="text-xl">/100</span>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <div>
                                    <h4 className="text-sm font-bold text-slate-300 mb-2">💬 피드백</h4>
                                    <p className="text-sm text-slate-300 leading-relaxed">{result.feedback}</p>
                                </div>

                                {result.strengths.length > 0 && (
                                    <div>
                                        <h4 className="text-sm font-bold text-emerald-400 mb-2">✅ 잘한 점</h4>
                                        <ul className="space-y-1">
                                            {result.strengths.map((item, idx) => (
                                                <li key={idx} className="text-sm text-slate-300 flex items-start gap-2">
                                                    <span className="text-emerald-400">•</span>
                                                    <span>{item}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {result.improvements.length > 0 && (
                                    <div>
                                        <h4 className="text-sm font-bold text-amber-400 mb-2">💡 개선할 점</h4>
                                        <ul className="space-y-1">
                                            {result.improvements.map((item, idx) => (
                                                <li key={idx} className="text-sm text-slate-300 flex items-start gap-2">
                                                    <span className="text-amber-400">•</span>
                                                    <span>{item}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
