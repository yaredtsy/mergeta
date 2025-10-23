"use client";

import type React from "react";

import { useState } from "react";
import { ChevronRight, ChevronDown } from "lucide-react";
import type { NodeData } from "@/lib/types";

interface MindMapTreeProps {
  data: NodeData;
  onNodeSelect: (node: NodeData) => void;
  selectedNodeId: string | undefined;
}

export function MindMapTree({
  data,
  onNodeSelect,
  selectedNodeId,
}: MindMapTreeProps) {
  return (
    <div className="mind-map-tree">
      <TreeNode
        node={data}
        level={0}
        onNodeSelect={onNodeSelect}
        selectedNodeId={selectedNodeId}
        defaultExpanded={true}
      />
    </div>
  );
}

interface TreeNodeProps {
  node: NodeData;
  level: number;
  onNodeSelect: (node: NodeData) => void;
  selectedNodeId: string | undefined;
  defaultExpanded?: boolean;
}

function TreeNode({
  node,
  level,
  onNodeSelect,
  selectedNodeId,
  defaultExpanded = false,
}: TreeNodeProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const hasChildren = node.children && node.children.length > 0;
  const isSelected = node.id === selectedNodeId;

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    setExpanded(!expanded);
  };

  const handleSelect = () => {
    onNodeSelect(node);
  };

  return (
    <div className="tree-node">
      <div
        className={`flex items-center py-1 px-2 rounded cursor-pointer hover:bg-slate-200 ${
          isSelected ? "bg-slate-200 font-medium" : ""
        }`}
        style={{ paddingLeft: `${level * 16}px` }}
        onClick={handleSelect}
      >
        {hasChildren && (
          <button
            onClick={handleToggle}
            className="mr-1 p-1 rounded-full hover:bg-slate-300 focus:outline-none"
          >
            {expanded ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </button>
        )}

        {!hasChildren && <div className="w-6" />}

        <span className="truncate">{node.title}</span>
      </div>

      {expanded && hasChildren && (
        <div className="children">
          {node.children.map((child) => (
            <TreeNode
              key={child.id}
              node={child}
              level={level + 1}
              onNodeSelect={onNodeSelect}
              selectedNodeId={selectedNodeId}
            />
          ))}
        </div>
      )}
    </div>
  );
}
