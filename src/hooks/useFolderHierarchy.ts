import { useState, useEffect } from 'react';
import { FolderStructure, Node } from '../utils/types';

const STORAGE_KEY = 'edutech_folder_structure';

export const useFolderHierarchy = (nodes: Node[]) => {
  const [folderData, setFolderData] = useState<FolderStructure[]>([]);
  const [unassignedNodes, setUnassignedNodes] = useState<Node[]>([]);

  // Load folder structure from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setFolderData(parsed);
      } catch (e) {
        console.error('Failed to parse folder data:', e);
        setFolderData([]);
      }
    }
  }, []);

  // Save folder structure to localStorage whenever it changes
  useEffect(() => {
    if (folderData.length > 0 || localStorage.getItem(STORAGE_KEY)) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(folderData));
    }
  }, [folderData]);

  // Update unassigned nodes (nodes not in any folder)
  useEffect(() => {
    const assignedNodeIds = new Set<string>();

    const collectNodeIds = (items: FolderStructure[]) => {
      items.forEach(item => {
        if (item.type === 'file' && item.nodeId) {
          assignedNodeIds.add(item.nodeId);
        }
        if (item.children) {
          collectNodeIds(item.children);
        }
      });
    };

    collectNodeIds(folderData);
    const unassigned = nodes.filter(node => !assignedNodeIds.has(node.id));
    setUnassignedNodes(unassigned);
  }, [nodes, folderData]);

  const toggleFolder = (id: string) => {
    const toggleRecursive = (items: FolderStructure[]): FolderStructure[] => {
      return items.map(item => {
        if (item.id === id) return { ...item, isOpen: !item.isOpen };
        if (item.children) return { ...item, children: toggleRecursive(item.children) };
        return item;
      });
    };
    setFolderData(prev => toggleRecursive(prev));
  };

  const renameFolder = (id: string, newName: string) => {
    const renameRecursive = (items: FolderStructure[]): FolderStructure[] => {
      return items.map(item => {
        if (item.id === id) return { ...item, name: newName };
        if (item.children) return { ...item, children: renameRecursive(item.children) };
        return item;
      });
    };
    setFolderData(prev => renameRecursive(prev));
  };

  // Add a new folder
  const addFolder = (name: string = '새 폴더', parentId?: string) => {
    const newFolder: FolderStructure = {
      id: `folder_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name,
      type: 'folder',
      isOpen: true,
      children: []
    };

    if (!parentId) {
      // Add to root level
      setFolderData(prev => [...prev, newFolder]);
    } else {
      // Add as child of specific folder
      const addRecursive = (items: FolderStructure[]): FolderStructure[] => {
        return items.map(item => {
          if (item.id === parentId && item.type === 'folder') {
            return {
              ...item,
              children: [...(item.children || []), newFolder]
            };
          }
          if (item.children) {
            return { ...item, children: addRecursive(item.children) };
          }
          return item;
        });
      };
      setFolderData(prev => addRecursive(prev));
    }
  };

  // Delete a folder
  const deleteFolder = (id: string) => {
    const deleteRecursive = (items: FolderStructure[]): FolderStructure[] => {
      return items.filter(item => item.id !== id).map(item => {
        if (item.children) {
          return { ...item, children: deleteRecursive(item.children) };
        }
        return item;
      });
    };
    setFolderData(prev => deleteRecursive(prev));
  };

  // Move node to a folder
  const moveNodeToFolder = (nodeId: string, folderId: string) => {
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return;

    // First, remove the node from any existing folder
    const removeRecursive = (items: FolderStructure[]): FolderStructure[] => {
      return items.map(item => {
        if (item.children) {
          return {
            ...item,
            children: item.children.filter(child => child.nodeId !== nodeId)
          };
        }
        return item;
      }).map(item => {
        if (item.children) {
          return { ...item, children: removeRecursive(item.children) };
        }
        return item;
      });
    };

    // Then, add it to the target folder
    const addToFolderRecursive = (items: FolderStructure[]): FolderStructure[] => {
      return items.map(item => {
        if (item.id === folderId && item.type === 'folder') {
          const newFileNode: FolderStructure = {
            id: `file_${nodeId}_${Date.now()}`,
            name: node.label,
            type: 'file',
            nodeId: nodeId
          };
          return {
            ...item,
            children: [...(item.children || []), newFileNode]
          };
        }
        if (item.children) {
          return { ...item, children: addToFolderRecursive(item.children) };
        }
        return item;
      });
    };

    setFolderData(prev => {
      const cleaned = removeRecursive(prev);
      return addToFolderRecursive(cleaned);
    });
  };

  // Remove node from folder (when node is deleted from graph)
  const removeNodeFromFolder = (nodeId: string) => {
    const removeRecursive = (items: FolderStructure[]): FolderStructure[] => {
      return items.map(item => {
        if (item.children) {
          return {
            ...item,
            children: item.children.filter(child => child.nodeId !== nodeId)
          };
        }
        return item;
      }).map(item => {
        if (item.children) {
          return { ...item, children: removeRecursive(item.children) };
        }
        return item;
      });
    };
    setFolderData(prev => removeRecursive(prev));
  };

  return {
    folderData,
    unassignedNodes,
    toggleFolder,
    renameFolder,
    addFolder,
    deleteFolder,
    moveNodeToFolder,
    removeNodeFromFolder
  };
};
