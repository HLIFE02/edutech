import React, { useState } from 'react';
import { FileText, Search, ChevronLeft, ChevronRight, FolderPlus } from 'lucide-react';
import { FolderStructure, GraphData, Node, ScreenState } from '../utils/types';
import { FolderItem } from './FolderItem';

interface GraphSidebarProps {
  screen: ScreenState;
  folderData: FolderStructure[];
  toggleFolder: (id: string) => void;
  graphData: GraphData;
  setSelectedNode: (node: Node | null) => void;
  renameFolder: (id: string, newName: string) => void;
  selectedNode: Node | null;
  toggleCategoryVisibility: (category: string) => void;
  hiddenCategories: string[];
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
  removeNode: (nodeId: string) => void;
  removeCategory: (category: string) => void;
  onAddFolder: () => void;
  onMoveNodeToFolder?: (nodeId: string, folderId: string) => void;
  onDeleteFolder?: (folderId: string) => void;
}

export const GraphSidebar = ({
  screen,
  folderData,
  toggleFolder,
  graphData,
  setSelectedNode,
  renameFolder,
  selectedNode,
  toggleCategoryVisibility,
  hiddenCategories,
  isCollapsed,
  setIsCollapsed,
  removeNode,
  removeCategory,
  onAddFolder,
  onMoveNodeToFolder,
  onDeleteFolder
}: GraphSidebarProps) => {
  return (
    <div className={`absolute left-0 top-0 h-full bg-slate-900/95 backdrop-blur-xl border-r border-slate-800 z-40 shadow-2xl flex flex-col transform transition-all duration-500 ease-in-out ${screen === 'graph' ? 'translate-x-0' : '-translate-x-full'} ${isCollapsed ? 'w-12' : 'w-80'}`}>
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3 top-24 bg-slate-800 text-slate-400 hover:text-white p-1 rounded-full border border-slate-700 shadow-lg z-50 transition-colors"
      >
        {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>

      <div className={`flex flex-col h-full w-full overflow-hidden transition-opacity duration-300 ${isCollapsed ? 'opacity-0 invisible' : 'opacity-100 visible'}`}>
        <div className="p-6 pt-20 border-b border-slate-800">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-400" /> 지식 보관함
          </h2>
          <div className="mt-4 relative group">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-500 group-focus-within:text-white transition-colors duration-300" />
            <input
              type="text"
              placeholder="개념 검색..."
              className="w-full bg-slate-800/50 text-sm text-white rounded-lg pl-10 pr-4 py-2.5 border border-slate-700 focus:border-indigo-500 outline-none transition-all duration-300"
            />
          </div>
          <button
            onClick={onAddFolder}
            className="mt-3 w-full bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg px-4 py-2.5 flex items-center justify-center gap-2 transition-colors"
          >
            <FolderPlus className="w-4 h-4" />
            새 폴더 추가
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
          {folderData.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center px-4">
              <FolderPlus className="w-12 h-12 text-slate-600 mb-3" />
              <p className="text-slate-400 text-sm mb-1">폴더가 없습니다</p>
              <p className="text-slate-500 text-xs">
                폴더를 추가하여 노드를 정리하세요
              </p>
            </div>
          ) : (
            folderData.map(item => (
              <FolderItem
                key={item.id}
                item={item}
                level={0}
                toggleFolder={toggleFolder}
                onNodeClick={(id: string) => setSelectedNode(graphData.nodes.find(n => n.id === id) || null)}
                onRename={renameFolder}
                selectedNodeId={selectedNode?.id}
                toggleCategoryVisibility={toggleCategoryVisibility}
                hiddenCategories={hiddenCategories}
                removeNode={removeNode}
                removeCategory={removeCategory}
                onMoveNodeToFolder={onMoveNodeToFolder}
                onDeleteFolder={onDeleteFolder}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
};
