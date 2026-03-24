import React, { useState, useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { hasApiKey, generateGraph, GraphNode } from "@/src/lib/gemini";
import Home from "@/src/components/Home";
import Graph from "@/src/components/Graph";
import Sidebar from "@/src/components/Sidebar";
import Courses from "@/src/components/Courses";
import ApiKeyModal from "@/src/components/ApiKeyModal";
import { Sparkles, ArrowLeft, Share2, Download, CheckCircle2 } from "lucide-react";

type Route = "home" | "graph" | "courses";

export default function App() {
  const [route, setRoute] = useState<Route>("home");
  const [topic, setTopic] = useState("");
  const [graphData, setGraphData] = useState<GraphNode | null>(null);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [showApiKeyModal, setShowApiKeyModal] = useState(!hasApiKey());
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const lastSearchedTopic = React.useRef<string | null>(null);

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash.startsWith("#/graph")) {
        const params = new URLSearchParams(hash.split("?")[1]);
        const q = params.get("q");
        if (q && q !== lastSearchedTopic.current) {
          setTopic(q);
          setRoute("graph");
          handleSearch(q);
        }
      } else if (hash === "#/courses") {
        setRoute("courses");
      } else {
        setRoute("home");
      }
    };

    window.addEventListener("hashchange", handleHashChange);
    handleHashChange();
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  const handleSearch = async (q: string) => {
    if (q === lastSearchedTopic.current && graphData) return;
    
    setLoading(true);
    setTopic(q);
    lastSearchedTopic.current = q;
    
    if (window.location.hash !== `#/graph?q=${encodeURIComponent(q)}`) {
      window.location.hash = `#/graph?q=${encodeURIComponent(q)}`;
    }

    try {
      const data = await generateGraph(q);
      setGraphData(data);
    } catch (error) {
      console.error("Search failed:", error);
      lastSearchedTopic.current = null;
    } finally {
      setLoading(false);
    }
  };

  const handleExpand = (node: GraphNode, children: GraphNode[]) => {
    if (!graphData) return;

    const updateNode = (current: GraphNode): GraphNode => {
      if (current.name === node.name) {
        return { ...current, children, isLeaf: children.length === 0 };
      }
      if (current.children) {
        return { ...current, children: current.children.map(updateNode) };
      }
      return current;
    };

    setGraphData(updateNode(graphData));
  };

  return (
    <div className="min-h-screen bg-bg-void text-text-primary selection:bg-accent-primary/30">
      <AnimatePresence mode="wait">
        {showApiKeyModal && (
          <ApiKeyModal onSuccess={() => setShowApiKeyModal(false)} />
        )}

        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-bg-void/90 backdrop-blur-xl"
          >
            <div className="relative w-24 h-24">
              <div className="absolute inset-0 border-4 border-accent-primary/20 rounded-full" />
              <div className="absolute inset-0 border-4 border-accent-primary border-t-transparent rounded-full animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center text-accent-primary">
                <Sparkles size={32} className="animate-pulse" />
              </div>
            </div>
            <div className="mt-8 text-center space-y-2">
              <h3 className="text-xl font-display font-bold tracking-tight">Mapping Knowledge...</h3>
              <p className="text-text-muted text-sm font-mono uppercase tracking-widest">Synthesizing {topic}</p>
            </div>
          </motion.div>
        )}

        {route === "home" && (
          <motion.div
            key="home"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Home 
              onSearch={handleSearch} 
              onExploreCourses={() => (window.location.hash = "#/courses")} 
            />
          </motion.div>
        )}

        {route === "graph" && graphData && (
          <motion.div
            key="graph"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="h-screen flex flex-col"
          >
            {/* Top Bar */}
            <div className="absolute top-0 left-0 w-full z-30 p-6 flex items-center justify-between pointer-events-none">
              <div className="flex items-center gap-4 pointer-events-auto">
                <button
                  onClick={() => (window.location.hash = "#/")}
                  className="glass p-3 rounded-2xl hover:bg-white/10 transition-colors text-text-muted hover:text-white"
                >
                  <ArrowLeft size={20} />
                </button>
                <div className="glass px-6 py-3 rounded-2xl flex items-center gap-4">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-text-muted">Mastery Progress</span>
                    <div className="flex items-center gap-3">
                      <div className="w-32 h-1.5 bg-white/5 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${progress}%` }}
                          className="h-full bg-gradient-to-r from-accent-primary to-accent-secondary" 
                        />
                      </div>
                      <span className="text-xs font-bold text-accent-glow">{progress}%</span>
                    </div>
                  </div>
                  <div className="w-px h-8 bg-white/10" />
                  <div className="flex items-center gap-2 text-accent-leaf">
                    <CheckCircle2 size={16} />
                    <span className="text-xs font-bold">4/12 Studied</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 pointer-events-auto">
                <button className="glass p-3 rounded-2xl hover:bg-white/10 transition-colors text-text-muted hover:text-white">
                  <Share2 size={20} />
                </button>
                <button className="glass p-3 rounded-2xl hover:bg-white/10 transition-colors text-text-muted hover:text-white">
                  <Download size={20} />
                </button>
              </div>
            </div>

            <Graph 
              data={graphData} 
              topic={topic} 
              onNodeClick={setSelectedNode} 
              onExpand={handleExpand}
            />

            <AnimatePresence>
              {selectedNode && (
                <Sidebar 
                  node={selectedNode} 
                  topic={topic} 
                  onClose={() => setSelectedNode(null)} 
                />
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {route === "courses" && (
          <motion.div
            key="courses"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="fixed top-8 left-8 z-50">
              <button
                onClick={() => (window.location.hash = "#/")}
                className="glass p-3 rounded-2xl hover:bg-white/10 transition-colors text-text-muted hover:text-white"
              >
                <ArrowLeft size={20} />
              </button>
            </div>
            <Courses />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
