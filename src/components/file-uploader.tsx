"use client";

import type React from "react";
import { useState } from "react";
import { Upload, FileJson, AlertCircle } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { NodeData, ContextData } from "@/lib/types";

interface FileUploaderProps {
  onStructureFileUpload: (data: NodeData) => void;
  onContextFileUpload: (data: ContextData) => void;
}

export function FileUploader({
  onStructureFileUpload,
  onContextFileUpload,
}: FileUploaderProps) {
  const [structureFile, setStructureFile] = useState<File | null>(null);
  const [contextFile, setContextFile] = useState<File | null>(null);
  const [structureData, setStructureData] = useState<NodeData | null>(null);
  const [contextData, setContextData] = useState<ContextData | null>(null);
  const [structureError, setStructureError] = useState<string | null>(null);
  const [contextError, setContextError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("combined");
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (
    e: React.DragEvent<HTMLDivElement>,
    fileType: "structure" | "context" | "combined"
  ) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length) {
      if (fileType === "structure") {
        processStructureFile(files[0]);
      } else if (fileType === "context") {
        processContextFile(files[0]);
      } else if (fileType === "combined" && files.length >= 2) {
        // If two files are dropped together, process them separately
        Array.from(files)
          .slice(0, 2)
          .forEach((file) => {
            // Try to determine file type by name first
            if (
              file.name.toLowerCase().includes("structure") ||
              file.name.toLowerCase().includes("mind")
            ) {
              processStructureFile(file);
            } else if (
              file.name.toLowerCase().includes("context") ||
              file.name.toLowerCase().includes("detail")
            ) {
              processContextFile(file);
            } else {
              // If can't determine by name, read the file and check content
              const reader = new FileReader();
              reader.onload = (e) => {
                try {
                  if (!e.target?.result) {
                    console.error("Empty file or read error");
                    return;
                  }

                  const jsonString = e.target.result as string;
                  if (!jsonString.trim()) {
                    console.error("File is empty");
                    return;
                  }

                  // Validate JSON before parsing
                  if (!isValidJSON(jsonString)) {
                    console.error("Invalid JSON format");
                    return;
                  }

                  const json = JSON.parse(jsonString);

                  if (!json || typeof json !== "object") {
                    console.error("Invalid JSON format: not an object");
                    return;
                  }

                  // Try to determine if this is structure or context data
                  if (json.title && json.id && json.description) {
                    processStructureFile(file);
                  } else if (
                    Object.values(json).some(
                      (val) =>
                        typeof val === "object" &&
                        val !== null &&
                        "node_id" in val
                    )
                  ) {
                    processContextFile(file);
                  } else {
                    console.error("Unable to determine file type");
                  }
                } catch (err) {
                  console.error("Error parsing file:", err);
                }
              };
              reader.readAsText(file);
            }
          });
      } else if (fileType === "combined" && files.length === 1) {
        // If only one file is dropped, try to determine what type it is
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            if (!e.target?.result) {
              setStructureError("Empty file or read error");
              return;
            }

            const jsonString = e.target.result as string;
            if (!jsonString.trim()) {
              setStructureError("File is empty");
              return;
            }

            // Validate JSON before parsing
            if (!isValidJSON(jsonString)) {
              setStructureError(
                "Invalid JSON format: Please check that your file contains valid JSON"
              );
              return;
            }

            const json = JSON.parse(jsonString);

            if (!json || typeof json !== "object") {
              setStructureError("Invalid JSON format: not an object");
              return;
            }

            // Try to determine if this is structure or context data
            if (json.title && json.id && json.description) {
              processStructureFile(files[0]);
            } else if (
              Object.values(json).some(
                (val) =>
                  typeof val === "object" && val !== null && "node_id" in val
              )
            ) {
              processContextFile(files[0]);
            } else {
              setStructureError(
                "Unable to determine file type. Please use the separate upload tabs."
              );
            }
          } catch (err) {
            console.error("Error parsing file:", err);
            setStructureError(
              err instanceof Error
                ? `Invalid JSON format: ${err.message}`
                : "Invalid JSON format: Please check your file"
            );
          }
        };
        reader.readAsText(files[0]);
      }
    }
  };

  // Function to validate JSON string before parsing
  const isValidJSON = (jsonString: string): boolean => {
    if (!jsonString.trim()) return false;

    // Check for basic JSON structure
    const firstChar = jsonString.trim()[0];
    const lastChar = jsonString.trim()[jsonString.trim().length - 1];

    // JSON objects start with { and end with }
    // JSON arrays start with [ and end with ]
    if (
      (firstChar !== "{" || lastChar !== "}") &&
      (firstChar !== "[" || lastChar !== "]")
    ) {
      return false;
    }

    try {
      JSON.parse(jsonString);
      return true;
    } catch (e) {
      return false;
    }
  };

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    fileType: "structure" | "context"
  ) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      if (fileType === "structure") {
        processStructureFile(files[0]);
      } else {
        processContextFile(files[0]);
      }
    }
  };

  const processStructureFile = (file: File) => {
    setStructureError(null);
    setStructureFile(file);

    if (file.type !== "application/json" && !file.name.endsWith(".json")) {
      setStructureError("Please upload a JSON file");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        // Check if result is empty or null
        if (!e.target?.result) {
          setStructureError("Empty file or read error");
          return;
        }

        const jsonString = e.target.result as string;
        if (!jsonString.trim()) {
          setStructureError("File is empty");
          return;
        }

        // Validate JSON before parsing
        if (!isValidJSON(jsonString)) {
          setStructureError(
            "Invalid JSON format: Please check that your file contains valid JSON"
          );
          return;
        }

        const json = JSON.parse(jsonString);

        // Check if json is null or not an object
        if (!json || typeof json !== "object") {
          setStructureError("Invalid JSON format: not an object");
          return;
        }

        // Validate structure data
        if (!json.title) {
          setStructureError("Missing required field: title");
          return;
        }
        if (!json.id) {
          setStructureError("Missing required field: id");
          return;
        }
        if (!json.description) {
          setStructureError("Missing required field: description");
          return;
        }

        // If we got here, the data is valid
        setStructureData(json);
      } catch (err) {
        console.error("Structure file parsing error:", err);
        setStructureError(
          err instanceof Error
            ? `Invalid JSON format: ${err.message}`
            : "Invalid JSON format: Please check your file"
        );
      }
    };

    reader.onerror = () => {
      setStructureError("Error reading file");
    };

    reader.readAsText(file);
  };

  const processContextFile = (file: File) => {
    setContextError(null);
    setContextFile(file);

    if (file.type !== "application/json" && !file.name.endsWith(".json")) {
      setContextError("Please upload a JSON file");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        // Check if result is empty or null
        if (!e.target?.result) {
          setContextError("Empty file or read error");
          return;
        }

        const jsonString = e.target.result as string;
        if (!jsonString.trim()) {
          setContextError("File is empty");
          return;
        }

        // Validate JSON before parsing
        if (!isValidJSON(jsonString)) {
          setContextError(
            "Invalid JSON format: Please check that your file contains valid JSON"
          );
          return;
        }

        const json = JSON.parse(jsonString);

        // Check if json is null or not an object
        if (!json || typeof json !== "object") {
          setContextError("Invalid JSON format: not an object");
          return;
        }

        // Context data is valid if it's an object
        setContextData(json);
      } catch (err) {
        console.error("Context file parsing error:", err);
        setContextError(
          err instanceof Error
            ? `Invalid JSON format: ${err.message}`
            : "Invalid JSON format: Please check your file"
        );
      }
    };

    reader.onerror = () => {
      setContextError("Error reading file");
    };

    reader.readAsText(file);
  };

  const handleLoadMindMap = () => {
    if (structureData) {
      onStructureFileUpload(structureData);
    }

    // If no context data, pass an empty object
    onContextFileUpload(contextData || {});
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-2xl font-semibold mb-6">Upload Mind Map Files</h2>

      <div className="bg-white p-6 rounded-lg border shadow-sm">
        <Tabs
          defaultValue="combined"
          onValueChange={(value) => setActiveTab(value)}
        >
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="combined">Upload Both Files</TabsTrigger>
            <TabsTrigger value="structure">Structure File</TabsTrigger>
            <TabsTrigger value="context">Context File</TabsTrigger>
          </TabsList>

          <TabsContent value="combined">
            <div className="space-y-4">
              <div
                className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                  isDragging
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-300 hover:border-gray-400"
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, "combined")}
              >
                <Upload className="mx-auto h-12 w-12 text-gray-400" />
                <p className="mt-2 text-sm text-gray-600">
                  Drag and drop both structure and context JSON files here
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  Or use the separate tabs to upload files individually
                </p>

                <div className="mt-6 flex flex-col sm:flex-row justify-center gap-4">
                  <div
                    className={`flex-1 p-4 border rounded-md ${
                      structureFile
                        ? "bg-green-50 border-green-200"
                        : "bg-slate-50"
                    } max-w-xs mx-auto`}
                    onClick={() =>
                      document
                        .getElementById("structure-file-upload-combined")
                        ?.click()
                    }
                  >
                    <input
                      id="structure-file-upload-combined"
                      type="file"
                      accept="application/json"
                      className="hidden"
                      onChange={(e) => handleFileChange(e, "structure")}
                    />
                    <div className="flex items-center">
                      <FileJson className="h-5 w-5 mr-2 text-slate-500" />
                      <div className="text-left">
                        <div className="text-sm font-medium">
                          Structure File
                        </div>
                        <div className="text-xs truncate w-full">
                          {structureFile
                            ? structureFile.name
                            : "No file selected"}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div
                    className={`flex-1 p-4 border rounded-md ${
                      contextFile
                        ? "bg-green-50 border-green-200"
                        : "bg-slate-50"
                    } max-w-xs mx-auto`}
                    onClick={() =>
                      document
                        .getElementById("context-file-upload-combined")
                        ?.click()
                    }
                  >
                    <input
                      id="context-file-upload-combined"
                      type="file"
                      accept="application/json"
                      className="hidden"
                      onChange={(e) => handleFileChange(e, "context")}
                    />
                    <div className="flex items-center">
                      <FileJson className="h-5 w-5 mr-2 text-slate-500" />
                      <div className="text-left">
                        <div className="text-sm font-medium">Context File</div>
                        <div className="text-xs truncate w-full">
                          {contextFile
                            ? contextFile.name
                            : "No file selected (optional)"}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {(structureError || contextError) && (
                <div className="p-3 bg-red-100 text-red-700 rounded-md text-sm flex items-start">
                  <AlertCircle className="h-5 w-5 mr-2 flex-shrink-0 mt-0.5" />
                  <div>
                    {structureError && <div>{structureError}</div>}
                    {contextError && <div>{contextError}</div>}
                  </div>
                </div>
              )}

              <div className="p-4 bg-blue-50 border border-blue-200 rounded-md text-sm text-blue-800">
                <p className="font-medium">Note:</p>
                <p>
                  The structure file is required, but the context file is
                  optional. If no context file is provided, the mind map will
                  still work with basic information only.
                </p>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="structure">
            <div className="space-y-4">
              <div
                className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                  isDragging
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-300 hover:border-gray-400"
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, "structure")}
                onClick={() =>
                  document.getElementById("structure-file-upload")?.click()
                }
              >
                <input
                  id="structure-file-upload"
                  type="file"
                  accept="application/json"
                  className="hidden"
                  onChange={(e) => handleFileChange(e, "structure")}
                />
                <Upload className="mx-auto h-12 w-12 text-gray-400" />
                <p className="mt-2 text-sm text-gray-600">
                  {structureFile
                    ? `Selected: ${structureFile.name}`
                    : "Drag and drop a structure JSON file here, or click to select"}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  The structure JSON file should contain the mind map hierarchy
                </p>
              </div>

              {structureError && (
                <div className="p-3 bg-red-100 text-red-700 rounded-md text-sm">
                  {structureError}
                </div>
              )}

              <div className="mt-4 p-4 border rounded-md bg-slate-50">
                <h3 className="font-medium mb-2">Expected Structure Format:</h3>
                <pre className="text-xs overflow-auto p-2 bg-slate-100 rounded">
                  {`{
  "title": "Node Title",
  "description": "Node Description",
  "id": "unique-id",
  "metadata": {},
  "children": [
    {
      "title": "Child Node",
      "description": "Child Description",
      "id": "child-id",
      "metadata": {},
      "children": []
    }
  ]
}`}
                </pre>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="context">
            <div className="space-y-4">
              <div
                className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                  isDragging
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-300 hover:border-gray-400"
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, "context")}
                onClick={() =>
                  document.getElementById("context-file-upload")?.click()
                }
              >
                <input
                  id="context-file-upload"
                  type="file"
                  accept="application/json"
                  className="hidden"
                  onChange={(e) => handleFileChange(e, "context")}
                />
                <Upload className="mx-auto h-12 w-12 text-gray-400" />
                <p className="mt-2 text-sm text-gray-600">
                  {contextFile
                    ? `Selected: ${contextFile.name}`
                    : "Drag and drop a context JSON file here, or click to select"}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  The context JSON file should contain detailed descriptions for
                  nodes (optional)
                </p>
              </div>

              {contextError && (
                <div className="p-3 bg-red-100 text-red-700 rounded-md text-sm">
                  {contextError}
                </div>
              )}

              <div className="mt-4 p-4 border rounded-md bg-slate-50">
                <h3 className="font-medium mb-2">Expected Context Format:</h3>
                <pre className="text-xs overflow-auto p-2 bg-slate-100 rounded">
                  {`{
  "node_id_1": {
    "node_id": "node_id_1",
    "status": "status_value",
    "node_specific_context": [
      "Detailed context information..."
    ],
    "other_fields": "..."
  },
  "node_id_2": {
    "node_id": "node_id_2",
    "status": "status_value",
    "node_specific_context": [
      "More detailed context..."
    ]
  }
}`}
                </pre>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <div className="mt-6 flex justify-end">
          <button
            className={`px-4 py-2 rounded-md ${
              structureData
                ? "bg-slate-800 text-white hover:bg-slate-700"
                : "bg-slate-300 text-slate-500 cursor-not-allowed"
            }`}
            disabled={!structureData}
            onClick={handleLoadMindMap}
          >
            Load Mind Map
          </button>
        </div>
      </div>
    </div>
  );
}
