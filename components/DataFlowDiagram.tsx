"use client";

import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  type Edge,
  type Node
} from "react-flow-renderer";
import "react-flow-renderer/dist/style.css";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { DataFlowEdge, DataFlowNode } from "@/lib/scanner/types";

interface DataFlowDiagramProps {
  nodes: DataFlowNode[];
  edges: DataFlowEdge[];
}

const nodePositionMap: Record<string, { x: number; y: number }> = {
  collection: { x: 40, y: 120 },
  processing: { x: 320, y: 120 },
  storage: { x: 600, y: 120 },
  egress: { x: 880, y: 120 }
};

function riskColor(risk: DataFlowEdge["risk"]) {
  if (risk === "high") {
    return "#f43f5e";
  }
  if (risk === "medium") {
    return "#f59e0b";
  }
  return "#10b981";
}

export function DataFlowDiagram({ nodes, edges }: DataFlowDiagramProps) {
  const flowNodes: Node[] = nodes.map((node) => ({
    id: node.id,
    data: {
      label: node.label
    },
    type: "default",
    position: nodePositionMap[node.id] ?? { x: 120, y: 80 }
  }));

  const flowEdges: Edge[] = edges.map((edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    label: edge.label,
    style: {
      strokeWidth: 2,
      stroke: riskColor(edge.risk)
    },
    labelStyle: {
      fill: "#cbd5e1",
      fontSize: 12
    }
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Detected Data Flow</CardTitle>
        <CardDescription>
          Automatically inferred flow of personal data from ingestion to storage and external transfers.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[420px] rounded-lg border border-slate-800 bg-[#0f1622]">
          <ReactFlow
            nodes={flowNodes}
            edges={flowEdges}
            fitView
            fitViewOptions={{ padding: 0.2 }}
            nodesDraggable={false}
            nodesConnectable={false}
            elementsSelectable={false}
          >
            <MiniMap
              nodeColor={() => "#38bdf8"}
              maskColor="rgba(15, 23, 42, 0.55)"
              style={{ backgroundColor: "#020617" }}
            />
            <Controls />
            <Background color="#1e293b" gap={20} />
          </ReactFlow>
        </div>
      </CardContent>
    </Card>
  );
}
