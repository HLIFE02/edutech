import React, { useState } from 'react';
import { X, Mic, HelpCircle, ArrowLeft, FolderInput, Trash2, Brain } from 'lucide-react';
import { Node, GraphData, ScreenState, FolderStructure } from '../utils/types';
import { VoiceChatModal } from './VoiceChatModal';
import { MetaCognitionModal } from './MetaCognitionModal';

interface NodeDetailPanelProps {
  selectedNode: Node;
  setSelectedNode: (node: Node | null) => void;
  setScreen: (screen: ScreenState) => void;
  graphData: GraphData;
  startQuiz: () => void;
  folderData?: FolderStructure[];
  onMoveNodeToFolder?: (nodeId: string, folderId: string) => void;
  removeNode: (nodeId: string) => void;
  updateNodeNote?: (nodeId: string, note: string) => void;
  updateNodeMetaScore?: (nodeId: string, score: number) => void;
}

export const NodeDetailPanel = ({
  selectedNode,
  setSelectedNode,
  setScreen,
  graphData,
  startQuiz,
  folderData = [],
  onMoveNodeToFolder,
  removeNode,
  updateNodeNote,
  updateNodeMetaScore
}: NodeDetailPanelProps) => {
  const [showFolderSelect, setShowFolderSelect] = useState(false);
  const [showVoiceChat, setShowVoiceChat] = useState(false);
  const [showMetaCognition, setShowMetaCognition] = useState(false);

  // Flatten folder structure to get all folders
  const getAllFolders = (items: FolderStructure[]): FolderStructure[] => {
    let folders: FolderStructure[] = [];
    items.forEach(item => {
      if (item.type === 'folder') {
        folders.push(item);
        if (item.children) {
          folders = folders.concat(getAllFolders(item.children));
        }
      }
    });
    return folders;
  };

  const allFolders = getAllFolders(folderData);

  const handleMoveToFolder = (folderId: string) => {
    if (onMoveNodeToFolder && selectedNode) {
      onMoveNodeToFolder(selectedNode.id, folderId);
      setShowFolderSelect(false);
    }
  };

  return (
    <div className="w-96 h-full bg-slate-900/95 backdrop-blur-xl border-l border-slate-800 shadow-2xl flex flex-col p-6 pt-20 overflow-y-auto custom-scrollbar">
      <div className="mb-6">
        <div>
          <span className="text-xs font-bold text-indigo-400 bg-indigo-900/30 border border-indigo-500/30 px-2 py-1 rounded uppercase tracking-wider">
            {selectedNode.category}
          </span>
          <h2 className="text-2xl font-bold text-white mt-3">{selectedNode.label}</h2>
        </div>
      </div>

      <div className="space-y-3 mb-8">
        <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
          <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">Description</h4>
          <p className="text-slate-300 text-sm leading-relaxed">
            {selectedNode.description || "설명이 없습니다."}
          </p>
        </div>

        {/* Notes Section */}
        <div className="bg-emerald-900/20 rounded-xl p-4 border border-emerald-700/30">
          <h4 className="text-xs font-bold text-emerald-400 uppercase mb-2 flex items-center gap-2">
            📝 학습 노트
          </h4>
          <p className="text-slate-200 text-sm leading-relaxed whitespace-pre-wrap">
            {selectedNode.notes || "아직 저장된 학습 노트가 없습니다. 메타인지 음성 대화를 종료할 때 저장할 수 있습니다."}
          </p>
        </div>

        {/* Meta Score Section */}
        {selectedNode.metaScore !== undefined && selectedNode.metaScore !== null && (
          <div className={`rounded-xl p-4 border ${selectedNode.metaScore >= 70
              ? 'bg-emerald-900/20 border-emerald-700/30'
              : selectedNode.metaScore >= 40
                ? 'bg-yellow-900/20 border-yellow-700/30'
                : 'bg-red-900/20 border-red-700/30'
            }`}>
            <h4 className={`text-xs font-bold uppercase mb-2 flex items-center gap-2 ${selectedNode.metaScore >= 70
                ? 'text-emerald-400'
                : selectedNode.metaScore >= 40
                  ? 'text-yellow-400'
                  : 'text-red-400'
              }`}>
              🎯 메타인지 평가 점수
            </h4>
            <div className="flex items-center gap-3">
              <div className={`text-3xl font-black ${selectedNode.metaScore >= 70
                  ? 'text-emerald-400'
                  : selectedNode.metaScore >= 40
                    ? 'text-yellow-400'
                    : 'text-red-400'
                }`}>
                {selectedNode.metaScore}<span className="text-lg">/100</span>
              </div>
              <div className="flex flex-col">
                <span className={`text-xs font-bold ${selectedNode.metaScore >= 70
                    ? 'text-emerald-400'
                    : selectedNode.metaScore >= 40
                      ? 'text-yellow-400'
                      : 'text-red-400'
                  }`}>
                  {selectedNode.metaScore >= 70 ? '상 (우수)' : selectedNode.metaScore >= 40 ? '중 (보통)' : '하 (노력필요)'}
                </span>
                <span className="text-xs text-slate-400">
                  노드 색상이 점수에 따라 자동 변경됩니다
                </span>
              </div>
            </div>
          </div>
        )}


        {/* Folder selection */}
        {onMoveNodeToFolder && allFolders.length > 0 && (
          <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
            <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">폴더로 이동</h4>
            {showFolderSelect ? (
              <div className="space-y-2">
                {allFolders.map(folder => (
                  <button
                    key={folder.id}
                    onClick={() => handleMoveToFolder(folder.id)}
                    className="w-full text-left px-3 py-2 bg-slate-700/50 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg text-sm transition-colors border border-slate-600 hover:border-indigo-500"
                  >
                    📁 {folder.name}
                  </button>
                ))}
                <button
                  onClick={() => setShowFolderSelect(false)}
                  className="w-full px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-400 rounded-lg text-sm transition-colors"
                >
                  취소
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowFolderSelect(true)}
                className="w-full px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
              >
                <FolderInput className="w-4 h-4" />
                폴더 선택
              </button>
            )}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setShowVoiceChat(true)}
            className="py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl font-bold text-sm shadow-lg shadow-indigo-500/30 transition-all duration-300 flex flex-col items-center justify-center gap-2 hover:-translate-y-1"
          >
            <Mic className="w-6 h-6" />
            <span>AI 음성 대화</span>
          </button>

          <button
            onClick={() => setShowMetaCognition(true)}
            className="py-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl font-bold text-sm shadow-lg shadow-emerald-500/30 transition-all duration-300 flex flex-col items-center justify-center gap-2 hover:-translate-y-1"
          >
            <Brain className="w-6 h-6" />
            <span>메타인지</span>
          </button>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-800">
          <button
            onClick={() => {
              if (window.confirm(`'${selectedNode.label}' 노드를 삭제하시겠습니까?`)) {
                removeNode(selectedNode.id);
                setSelectedNode(null);
              }
            }}
            className="w-full py-3 bg-red-900/20 hover:bg-red-900/40 text-red-400 rounded-xl font-bold text-sm border border-red-900/30 transition-all duration-300 flex items-center justify-center gap-2 hover:border-red-500/50"
          >
            <Trash2 className="w-4 h-4" />
            <span>노드 삭제</span>
          </button>
        </div>
      </div>

      <div className="border-t border-slate-800 pt-6">
        <h4 className="text-xs font-bold text-slate-500 uppercase mb-4">Connections</h4>
        <div className="space-y-2">
          {graphData.links
            .filter(l => l.source === selectedNode.id || l.target === selectedNode.id)
            .map((l, i) => {
              const targetId = l.source === selectedNode.id ? l.target : l.source;
              const targetNode = graphData.nodes.find(n => n.id === targetId);
              return targetNode ? (
                <button
                  key={i}
                  onClick={() => setSelectedNode(targetNode)}
                  className="w-full text-left p-3 rounded-lg bg-slate-800/30 hover:bg-slate-800 border border-slate-800 hover:border-slate-600 transition-all duration-300 flex items-center justify-between group"
                >
                  <span className="text-sm text-slate-300 group-hover:text-white transition-colors">{targetNode.label}</span>
                  <ArrowLeft className="w-3 h-3 rotate-180 text-slate-600 group-hover:text-indigo-400 transition-colors" />
                </button>
              ) : null;
            })
          }
        </div>
      </div>

      <VoiceChatModal
        isOpen={showVoiceChat}
        onClose={() => setShowVoiceChat(false)}
        selectedNode={selectedNode}
        onSaveNote={updateNodeNote ? (note) => updateNodeNote(selectedNode.id, note) : undefined}
      />

      <MetaCognitionModal
        isOpen={showMetaCognition}
        onClose={() => setShowMetaCognition(false)}
        selectedNode={selectedNode}
        onSaveScore={updateNodeMetaScore ? (score) => updateNodeMetaScore(selectedNode.id, score) : undefined}
      />
    </div>
  );
};
