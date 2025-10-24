"use client";

import { useState, useEffect } from "react";
import type { NodeData, ContextData } from "@/lib/types";

interface PresetLoaderProps {
  onStructureFileUpload: (data: NodeData) => void;
  onContextFileUpload: (data: ContextData) => void;
}

type PresetKey = "light-rag" | "dspy";

const PRESETS: Record<
  PresetKey,
  {
    label: string;
    description: string;
    structurePath: string;
    contextPath?: string;
  }
> = {
  "light-rag": {
    label: "LightRAG",
    description:
      "RAG system that ingests data, builds a knowledge graph, and answers via a RAG engine, with API/Web UI and tooling.",
    structurePath: "/light-rag/outline_root_context.json",
    contextPath: "/light-rag/node_processing_states.json",
  },
  dspy: {
    label: "DSPy",
    description:
      "Framework for self-improving LLM programs using declarative signatures and an optimizer (teleprompting/bootstrapping), with RAG integration.",
    structurePath: "/dspy/dspy.json",
    contextPath: "/dspy/node_state.json",
  },
};

export function PresetLoader({
  onStructureFileUpload,
  onContextFileUpload,
}: PresetLoaderProps) {
  const [loadingKey, setLoadingKey] = useState<PresetKey | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadPreset = async (key: PresetKey) => {
    setError(null);
    setLoadingKey(key);
    try {
      const preset = PRESETS[key];

      const structureResp = await fetch(preset.structurePath, {
        cache: "no-store",
      });
      if (!structureResp.ok)
        throw new Error(`Failed to fetch structure: ${structureResp.status}`);
      const structureJson = (await structureResp.json()) as NodeData;

      // Basic validation
      if (!structureJson || typeof structureJson !== "object") {
        throw new Error("Invalid structure JSON");
      }
      if (
        !("title" in structureJson) ||
        !("id" in structureJson) ||
        !("description" in structureJson)
      ) {
        throw new Error("Structure JSON missing required fields");
      }

      let contextJson: ContextData = {};
      if (preset.contextPath) {
        const contextResp = await fetch(preset.contextPath, {
          cache: "no-store",
        });
        if (contextResp.ok) {
          // Some large files may not be valid ContextData shape; best-effort parse
          const raw = await contextResp.json();
          if (raw && typeof raw === "object") {
            contextJson = raw as ContextData;
          }
        }
      }

      onStructureFileUpload(structureJson);
      onContextFileUpload(contextJson || {});
    } catch (e) {
      const message = e instanceof Error ? e.message : "Unknown error";
      setError(message);
    } finally {
      setLoadingKey(null);
    }
  };

  // Auto-load via query param: ?preset=light-rag | dspy
  useEffect(() => {
    try {
      const sp = new URLSearchParams(window.location.search);
      const presetKey = sp.get("preset") as PresetKey | null;
      if (presetKey && (presetKey === "light-rag" || presetKey === "dspy")) {
        // Fire and forget; internal state handles loading state and errors
        void loadPreset(presetKey);
      }
    } catch {
      // ignore URL parsing errors
    }
  }, []);

  return (
    <div className="max-w-3xl mx-auto">
      <h2 className="text-2xl font-semibold mb-6">Choose a preset</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {Object.entries(PRESETS).map(([key, p]) => (
          <button
            key={key}
            onClick={() => loadPreset(key as PresetKey)}
            className={`border rounded-lg p-4 text-left bg-white hover:bg-slate-50 transition ${
              loadingKey === key ? "opacity-70 cursor-wait" : ""
            }`}
            disabled={loadingKey !== null}
          >
            <div className="text-lg font-medium">{p.label}</div>
            <div className="text-sm text-slate-600 mt-1">{p.description}</div>
            <div className="mt-3">
              <span className="inline-block px-3 py-1 text-sm bg-slate-800 text-white rounded">
                {loadingKey === key ? "Loading..." : "Load"}
              </span>
            </div>
          </button>
        ))}
      </div>
      {error && (
        <div className="mt-4 p-3 bg-red-100 text-red-700 rounded-md text-sm">
          {error}
        </div>
      )}
    </div>
  );
}
