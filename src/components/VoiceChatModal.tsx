import React, { useState, useEffect, useRef } from 'react';
import { X, Mic, StopCircle, Save } from 'lucide-react';
import { Node } from '../utils/types';
import { callGPT, speakText, summarizeChat } from '../services/openaiService';

interface VoiceChatModalProps {
    isOpen: boolean;
    onClose: () => void;
    selectedNode: Node;
    onSaveNote?: (note: string) => void;
}

interface Message {
    role: 'user' | 'ai' | 'system';
    content: string;
    type?: 'error' | 'success';
}

// Web Speech API 타입 정의
declare global {
    interface Window {
        webkitSpeechRecognition: any;
    }
}

export const VoiceChatModal = ({ isOpen, onClose, selectedNode, onSaveNote }: VoiceChatModalProps) => {
    const [isListening, setIsListening] = useState(false);
    const [status, setStatus] = useState('준비 완료');
    const [messages, setMessages] = useState<Message[]>([]);
    const [currentAudio, setCurrentAudio] = useState<HTMLAudioElement | null>(null);
    const [recognition, setRecognition] = useState<any>(null);
    const chatEndRef = useRef<HTMLDivElement>(null);

    // 초기화
    useEffect(() => {
        if (isOpen) {
            setMessages([{
                role: 'ai',
                content: `안녕하세요! '${selectedNode.label}'에 대해 무엇이든 물어보세요. 제가 설명해 드릴게요.`
            }]);
            setStatus('준비 완료');

            if ('webkitSpeechRecognition' in window) {
                const r = new window.webkitSpeechRecognition();
                r.lang = 'ko-KR';
                r.continuous = false;
                r.interimResults = false;

                r.onstart = () => {
                    setIsListening(true);
                    setStatus('듣고 있습니다...');
                };

                r.onresult = (e: any) => {
                    const text = e.results[0][0].transcript;
                    handleUserVoiceInput(text);
                };

                r.onerror = (e: any) => {
                    console.error('Speech Error:', e.error);
                    setStatus('음성 인식 오류: ' + e.error);
                    setIsListening(false);
                };

                r.onend = () => {
                    setIsListening(false);
                };

                setRecognition(r);
            } else {
                setMessages(prev => [...prev, { role: 'system', content: '이 브라우저는 음성 인식을 지원하지 않습니다. Chrome을 사용해주세요.', type: 'error' }]);
            }
        }

        return () => {
            stopAudio();
            if (recognition) recognition.stop();
        };
    }, [isOpen, selectedNode]);

    // 스크롤 자동 이동
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const stopAudio = () => {
        if (currentAudio) {
            currentAudio.pause();
            setCurrentAudio(null);
        }
    };

    const handleUserVoiceInput = async (text: string) => {
        setMessages(prev => [...prev, { role: 'user', content: text }]);
        setStatus('생각하는 중...');

        try {
            const systemPrompt = `당신은 '${selectedNode.label}' 개념에 대해 설명해주는 친절한 튜터입니다. 
      사용자의 질문에 대해 명확하고 이해하기 쉽게 설명해주세요. 
      답변은 구어체로 자연스럽게 하고, 1~2문장 정도로 간결하게 핵심을 전달하세요.`;

            const aiResponse = await callGPT(text, systemPrompt);

            setMessages(prev => [...prev, { role: 'ai', content: aiResponse }]);

            // TTS 재생
            setStatus('말하는 중...');
            stopAudio();

            const audio = await speakText(aiResponse);
            setCurrentAudio(audio);

            audio.onended = () => {
                setStatus('준비 완료');
                setCurrentAudio(null);
            };

            await audio.play();

        } catch (error: any) {
            setMessages(prev => [...prev, { role: 'system', content: error.message, type: 'error' }]);
            setStatus('오류 발생');
        }
    };

    const toggleVoice = () => {
        if (!recognition) {
            alert('음성 인식을 지원하지 않는 브라우저입니다.');
            return;
        }

        stopAudio();

        if (isListening) {
            recognition.stop();
        } else {
            recognition.start();
        }
    };

    const handleFinishAndSave = async () => {
        stopAudio();
        if (recognition) recognition.stop();

        if (messages.length <= 1) {
            onClose();
            return;
        }

        if (onSaveNote && window.confirm('대화 내용을 요약하여 노트에 저장하시겠습니까?')) {
            setStatus('대화 요약 중...');
            try {
                const summary = await summarizeChat(messages);
                if (summary) {
                    onSaveNote(summary);
                    alert('노트에 요약 내용이 저장되었습니다!');
                }
            } catch (e) {
                console.error(e);
                alert('요약 저장에 실패했습니다.');
            }
        }
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[80vh]">
                {/* Header */}
                <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 flex justify-between items-center">
                    <div>
                        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                            <Mic className="w-6 h-6" /> 메타인지 음성 대화
                        </h2>
                        <p className="text-indigo-100 text-sm mt-1">
                            '{selectedNode.label}'에 대해 말로 물어보세요
                        </p>
                    </div>
                    <button onClick={onClose} className="text-white/80 hover:text-white transition-colors">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Chat Area */}
                <div className="flex-1 overflow-y-auto p-6 bg-slate-50 space-y-4 min-h-[300px]">
                    {messages.map((msg, idx) => (
                        <div
                            key={idx}
                            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                            <div
                                className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm ${msg.role === 'user'
                                        ? 'bg-indigo-600 text-white rounded-tr-none'
                                        : msg.type === 'error'
                                            ? 'bg-red-100 text-red-700 border border-red-200'
                                            : 'bg-white text-slate-700 border border-slate-200 rounded-tl-none'
                                    }`}
                            >
                                {msg.content}
                            </div>
                        </div>
                    ))}
                    <div ref={chatEndRef} />
                </div>

                {/* Status Bar */}
                <div className="bg-slate-100 px-6 py-2 text-center text-xs font-medium text-slate-500 border-t border-slate-200">
                    {status}
                </div>

                {/* Controls */}
                <div className="p-6 bg-white border-t border-slate-200 flex justify-center gap-4">
                    <button
                        onClick={toggleVoice}
                        className={`
              relative px-8 py-4 rounded-full font-bold text-lg shadow-lg transition-all duration-300 flex items-center gap-3
              ${isListening
                                ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white scale-105 ring-4 ring-pink-200 animate-pulse'
                                : 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:-translate-y-1 hover:shadow-xl'
                            }
            `}
                    >
                        {isListening ? (
                            <>
                                <StopCircle className="w-6 h-6" /> 듣는 중...
                            </>
                        ) : (
                            <>
                                <Mic className="w-6 h-6" /> 대화 시작
                            </>
                        )}
                    </button>

                    <button
                        onClick={handleFinishAndSave}
                        className="px-6 py-4 rounded-full font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors flex items-center gap-2"
                    >
                        <Save className="w-5 h-5" /> 종료 및 저장
                    </button>
                </div>
            </div>
        </div>
    );
};
