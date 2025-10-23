"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertCircle } from "lucide-react";
import type { NodeData, ContextData } from "@/lib/types";
import ReactMarkdown from "react-markdown";

interface DetailViewerProps {
  node: NodeData;
  contextData: ContextData | null;
}

export function DetailViewer({ node, contextData }: DetailViewerProps) {
  const [, setActiveTab] = useState("overview");

  // Find context for the current node if available
  const nodeContext = contextData && node.id ? contextData[node.id] : undefined;
  const hasContext =
    nodeContext &&
    nodeContext.node_specific_context &&
    Array.isArray(nodeContext.node_specific_context) &&
    nodeContext.node_specific_context.length > 0;

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="border-b pb-4">
        <h2 className="text-2xl font-bold">{node.title}</h2>
        <div className="text-sm text-gray-500">ID: {node.id}</div>
      </div>

      <Tabs
        defaultValue="overview"
        onValueChange={setActiveTab}
        className="overflow-hidden"
      >
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="detail">
            Detailed Context{" "}
            {!hasContext && <span className="ml-1 text-xs">(Empty)</span>}
          </TabsTrigger>
        </TabsList>

        <TabsContent
          value="overview"
          className="space-y-6 pt-4  overflow-y-auto"
        >
          <div>
            <h3 className="text-lg font-semibold mb-2">Description</h3>
            <div className="p-4 bg-slate-50 rounded-lg border whitespace-pre-wrap prose prose-sm max-w-none max-h-60 overflow-y-auto">
              <ReactMarkdown>{node.description}</ReactMarkdown>
            </div>
          </div>

          {node.metadata && Object.keys(node.metadata).length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-2">Metadata</h3>
              <div className="p-4 bg-slate-50 rounded-lg border">
                <pre className="text-sm overflow-auto">
                  {JSON.stringify(node.metadata, null, 2)}
                </pre>
              </div>
            </div>
          )}

          {node.children && node.children.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-2">Children</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {node.children.map((child) => (
                  <div
                    key={child.id}
                    className="p-3 border rounded-lg bg-white hover:bg-slate-50"
                  >
                    <h4 className="font-medium">{child.title}</h4>
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {child.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="detail" className="space-y-6 pt-4 overflow-y-auto">
          {hasContext ? (
            <div>
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-lg font-semibold">Detailed Context</h3>
                <div className="text-sm text-gray-500">
                  Status: {nodeContext.status}
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-lg border ">
                {nodeContext.node_specific_context?.map((context, index) => (
                  <div
                    key={index}
                    className="mb-4 last:mb-0 prose prose-sm max-w-none"
                  >
                    <ReactMarkdown>{context}</ReactMarkdown>
                    {index < nodeContext.node_specific_context.length - 1 && (
                      <hr className="my-3 border-slate-200" />
                    )}
                  </div>
                ))}
              </div>

              {nodeContext.model_reasoning && (
                <div className="mt-4">
                  <h4 className="text-md font-medium mb-2">Model Reasoning</h4>
                  <div className="p-3 bg-slate-100 rounded border text-sm whitespace-pre-wrap prose prose-sm max-w-none max-h-60 overflow-y-auto">
                    <ReactMarkdown>{nodeContext.model_reasoning}</ReactMarkdown>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="p-6 bg-slate-50 rounded-lg border text-center">
              <AlertCircle className="h-8 w-8 text-slate-400 mx-auto mb-2" />
              <h3 className="text-lg font-medium text-slate-700 mb-1">
                No Detailed Context Available
              </h3>
              <p className="text-sm text-slate-500">
                {!contextData || Object.keys(contextData).length === 0
                  ? "No context data file was uploaded."
                  : "This node doesn't have any detailed context information."}
              </p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
