import React, { useEffect, useRef, useState } from "react";
import * as d3 from "d3";
import { motion, AnimatePresence } from "motion/react";
import { GraphNode, expandNode, getLearningPath } from "@/src/lib/gemini";
import { Maximize2, Minimize2, ZoomIn, ZoomOut, RefreshCw, Layers, Sparkles } from "lucide-react";

interface GraphProps {
  data: GraphNode;
  onNodeClick: (node: GraphNode) => void;
  onExpand: (node: GraphNode, children: GraphNode[]) => void;
  topic: string;
}

export default function Graph({ data, onNodeClick, onExpand, topic }: GraphProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const [loadingNode, setLoadingNode] = useState<string | null>(null);
  const [learningPath, setLearningPath] = useState<string[]>([]);
  const [isGeneratingPath, setIsGeneratingPath] = useState(false);

  useEffect(() => {
    if (!svgRef.current || !data) return;

    const width = containerRef.current?.clientWidth || window.innerWidth;
    const height = containerRef.current?.clientHeight || window.innerHeight;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const g = svg.append("g");

    const zoomBehavior = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 5])
      .on("zoom", (event) => {
        g.attr("transform", event.transform);
        setZoom(event.transform.k);
      });

    svg.call(zoomBehavior);

    const tree = d3.tree<GraphNode>()
      .size([2 * Math.PI, Math.min(width, height) / 2 - 100])
      .separation((a, b) => (a.parent === b.parent ? 1 : 2) / a.depth);

    const root = d3.hierarchy(data);
    tree(root);

    // Links
    const linkGenerator = d3.linkRadial<any, any>()
      .angle((d) => d.x)
      .radius((d) => d.y);

    g.append("g")
      .attr("fill", "none")
      .attr("stroke", (d: any) => {
        // Highlight learning path links
        return "rgba(123, 110, 246, 0.2)";
      })
      .attr("stroke-width", 1.5)
      .selectAll("path")
      .data(root.links())
      .join("path")
      .attr("d", linkGenerator as any);

    // Nodes
    const node = g.append("g")
      .selectAll("g")
      .data(root.descendants())
      .join("g")
      .attr("transform", (d) => `
        rotate(${(d.x * 180) / Math.PI - 90})
        translate(${d.y},0)
      `)
      .on("click", async (event, d) => {
        event.stopPropagation();
        onNodeClick(d.data);
        
        if (!d.data.isLeaf && (!d.data.children || d.data.children.length === 0)) {
          setLoadingNode(d.data.name);
          try {
            const children = await expandNode(d.data.name, topic);
            onExpand(d.data, children);
          } catch (error) {
            console.error("Failed to expand node:", error);
          } finally {
            setLoadingNode(null);
          }
        }
      })
      .style("cursor", "pointer");

    node.append("circle")
      .attr("r", (d) => (d.depth === 0 ? 12 : 8))
      .attr("fill", (d) => {
        if (learningPath.includes(d.data.name)) return "#7B6EF6";
        if (d.data.isLeaf) return "#34d399";
        const colors = ["#7B6EF6", "#a78bfa", "#22d3ee", "#f472b6"];
        return colors[d.depth % colors.length];
      })
      .attr("stroke", (d) => learningPath.includes(d.data.name) ? "#a78bfa" : "white")
      .attr("stroke-width", (d) => learningPath.includes(d.data.name) ? 4 : 2)
      .attr("class", (d) => (d.depth === 0 || learningPath.includes(d.data.name)) ? "node-new" : "");

    node.append("text")
      .attr("dy", "0.31em")
      .attr("x", (d) => (d.x < Math.PI ? 12 : -12))
      .attr("text-anchor", (d) => (d.x < Math.PI ? "start" : "end"))
      .attr("transform", (d) => (d.x >= Math.PI ? "rotate(180)" : null))
      .text((d) => d.data.name)
      .attr("fill", (d) => learningPath.includes(d.data.name) ? "#a78bfa" : "white")
      .attr("font-family", "Space Grotesk")
      .attr("font-size", (d) => (d.depth === 0 ? "16px" : "12px"))
      .attr("font-weight", (d) => (d.depth === 0 || learningPath.includes(d.data.name)) ? "bold" : "normal")
      .clone(true).lower()
      .attr("stroke", "black")
      .attr("stroke-width", 3);

    // Initial center
    const initialTransform = d3.zoomIdentity.translate(width / 2, height / 2).scale(1);
    svg.call(zoomBehavior.transform, initialTransform);

  }, [data, topic, learningPath]);

  const handleGeneratePath = async () => {
    setIsGeneratingPath(true);
    try {
      const allNodes: string[] = [];
      const traverse = (n: GraphNode) => {
        allNodes.push(n.name);
        n.children?.forEach(traverse);
      };
      traverse(data);
      const path = await getLearningPath(topic, allNodes);
      setLearningPath(path);
    } catch (error) {
      console.error("Failed to generate path:", error);
    } finally {
      setIsGeneratingPath(false);
    }
  };

  const handleZoomIn = () => {
    const svg = d3.select(svgRef.current);
    svg.transition().call(d3.zoom<SVGSVGElement, unknown>().scaleBy as any, 1.2);
  };

  const handleZoomOut = () => {
    const svg = d3.select(svgRef.current);
    svg.transition().call(d3.zoom<SVGSVGElement, unknown>().scaleBy as any, 0.8);
  };

  const handleReset = () => {
    const width = containerRef.current?.clientWidth || window.innerWidth;
    const height = containerRef.current?.clientHeight || window.innerHeight;
    const svg = d3.select(svgRef.current);
    const initialTransform = d3.zoomIdentity.translate(width / 2, height / 2).scale(1);
    svg.transition().call(d3.zoom<SVGSVGElement, unknown>().transform as any, initialTransform);
  };

  return (
    <div ref={containerRef} className="relative w-full h-full bg-bg-void overflow-hidden">
      <svg ref={svgRef} className="w-full h-full" />
      
      <div className="absolute top-6 left-6 flex flex-col gap-4">
        <div className="glass p-4 rounded-2xl space-y-1">
          <h2 className="text-xs font-mono uppercase tracking-widest text-text-muted">Current Topic</h2>
          <p className="text-lg font-display font-bold text-accent-primary uppercase">{topic}</p>
        </div>
        
        <div className="flex gap-2">
          <div className="glass p-2 rounded-xl flex items-center gap-2 text-xs text-text-muted">
            <div className="w-2 h-2 rounded-full bg-accent-primary" />
            <span>Major Concept</span>
          </div>
          <div className="glass p-2 rounded-xl flex items-center gap-2 text-xs text-text-muted">
            <div className="w-2 h-2 rounded-full bg-accent-leaf" />
            <span>Atomic Concept</span>
          </div>
        </div>
      </div>

      <div className="absolute bottom-6 left-6 flex flex-col gap-2">
        <button onClick={handleZoomIn} className="glass p-3 rounded-xl hover:bg-white/10 transition-colors text-text-primary">
          <ZoomIn size={20} />
        </button>
        <button onClick={handleZoomOut} className="glass p-3 rounded-xl hover:bg-white/10 transition-colors text-text-primary">
          <ZoomOut size={20} />
        </button>
        <button onClick={handleReset} className="glass p-3 rounded-xl hover:bg-white/10 transition-colors text-text-primary">
          <RefreshCw size={20} />
        </button>
      </div>

      <AnimatePresence>
        {loadingNode && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-6 right-6 glass px-6 py-3 rounded-2xl flex items-center gap-3"
          >
            <div className="w-4 h-4 border-2 border-accent-primary border-t-transparent rounded-full animate-spin" />
            <span className="text-sm font-medium">Expanding {loadingNode}...</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="absolute top-6 right-6 flex gap-2">
        <button 
          onClick={handleGeneratePath}
          disabled={isGeneratingPath}
          className="glass px-4 py-2 rounded-xl text-xs font-medium hover:bg-white/10 transition-colors flex items-center gap-2 disabled:opacity-50"
        >
          {isGeneratingPath ? (
            <div className="w-3 h-3 border border-accent-primary border-t-transparent rounded-full animate-spin" />
          ) : (
            <Sparkles size={14} className="text-accent-primary" />
          )}
          Learning Path
        </button>
      </div>
    </div>
  );
}
