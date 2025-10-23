/* eslint-disable @typescript-eslint/no-explicit-any */
export interface NodeData {
  title: string
  description: string
  id: string
  metadata: Record<string, any>
  children: NodeData[]
}

export interface NodeContext {
  node_id: string
  status: string
  last_error: string | null
  last_updated: string
  node_specific_context: string[]
  generated_nodes_json: any
  refinement_attempts: number
  model_reasoning: string
}

export interface ContextData {
  [key: string]: NodeContext
}
