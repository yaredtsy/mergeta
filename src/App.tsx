import "./App.css";
import { useState } from "react";
import type { NodeData, ContextData } from "./lib/types";
import { FileUploader } from "./components/file-uploader";
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "./components/ui/resizable";
import { MindMapTree } from "./components/mind-map";
import { DetailViewer } from "./components/detail-viewer";

function App() {
  const [mindMapData, setMindMapData] = useState<NodeData | null>(null);
  const [contextData, setContextData] = useState<ContextData | null>(null);
  const [selectedNode, setSelectedNode] = useState<NodeData | null>(null);
  const [leftPanelWidth, setLeftPanelWidth] = useState(40); // Initial width percentage

  const handleStructureFileUpload = (data: NodeData) => {
    setMindMapData(data);
    setSelectedNode(data); // Select the root node by default
  };

  const handleContextFileUpload = (data: ContextData) => {
    // Handle empty context data gracefully
    setContextData(data || {});
  };

  const handleReset = () => {
    setMindMapData(null);
    setContextData(null);
    setSelectedNode(null);
  };

  return (
    <main className="flex flex-col h-screen overflow-hidden">
      <header className="bg-slate-800 text-white p-4 flex-shrink-0">
        <h1 className="text-2xl font-bold">Mergeta Explorer</h1>
      </header>

      {!mindMapData ? (
        <div className="flex-1 p-6 overflow-auto">
          <FileUploader
            onStructureFileUpload={handleStructureFileUpload}
            onContextFileUpload={handleContextFileUpload}
          />
        </div>
      ) : (
        <div className="flex-1 flex overflow-hidden">
          <ResizablePanelGroup direction="horizontal" className="h-full w-full">
            <ResizablePanel
              defaultSize={leftPanelWidth}
              minSize={20}
              onResize={(size) => setLeftPanelWidth(size)}
            >
              <div className="p-4 overflow-auto h-full flex flex-col">
                <div className="flex justify-between items-center mb-4 flex-shrink-0">
                  <h2 className="text-xl font-semibold">Mind Map</h2>
                  <button
                    onClick={handleReset}
                    className="px-3 py-1 text-sm bg-slate-200 hover:bg-slate-300 rounded"
                  >
                    Upload New Files
                  </button>
                </div>
                <div className="border rounded-lg p-4 bg-slate-50 overflow-auto flex-grow">
                  <MindMapTree
                    data={mindMapData!}
                    onNodeSelect={setSelectedNode}
                    selectedNodeId={selectedNode?.id}
                  />
                </div>
              </div>
            </ResizablePanel>
            <ResizableHandle withHandle />
            <ResizablePanel defaultSize={100 - leftPanelWidth} minSize={20}>
              <div className="h-full p-4 overflow-hidden">
                {selectedNode && (
                  <DetailViewer node={selectedNode} contextData={contextData} />
                )}
              </div>
            </ResizablePanel>
          </ResizablePanelGroup>
        </div>
      )}
    </main>
  );
}

export default App;
