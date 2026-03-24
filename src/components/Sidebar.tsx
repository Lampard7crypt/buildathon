import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, BookOpen, Video, MessageSquare, FileText, Send, Plus, Download, ChevronRight, Star, ExternalLink, User } from "lucide-react";
import Markdown from "react-markdown";
import { GraphNode, getExplanation, getFollowUpQuestions, getChatResponse, NodeExplanation } from "@/src/lib/gemini";

interface SidebarProps {
  node: GraphNode;
  topic: string;
  onClose: () => void;
}

type Tab = "explain" | "resources" | "ask" | "notes";

export default function Sidebar({ node, topic, onClose }: SidebarProps) {
  const [width, setWidth] = useState(420);
  const [activeTab, setActiveTab] = useState<Tab>("explain");
  const [explanation, setExplanation] = useState<NodeExplanation | null>(null);
  const [loading, setLoading] = useState(false);
  const [depth, setDepth] = useState<"Beginner" | "Intermediate" | "Expert">("Beginner");
  const [questions, setQuestions] = useState<string[]>([]);
  const [chatHistory, setChatHistory] = useState<{ role: string, parts: { text: string }[] }[]>([]);
  const [input, setInput] = useState("");
  const [notes, setNotes] = useState("");
  const isResizing = useRef(false);

  useEffect(() => {
    const fetchContent = async () => {
      setLoading(true);
      try {
        const [exp, qs] = await Promise.all([
          getExplanation(node.name, depth),
          getFollowUpQuestions(node.name, topic)
        ]);
        setExplanation(exp);
        setQuestions(qs);
      } catch (error) {
        console.error("Failed to fetch sidebar content:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchContent();

    // Load notes
    const savedNotes = localStorage.getItem(`synapsis_notes_${topic}_${node.name}`);
    setNotes(savedNotes || "");
  }, [node, depth, topic]);

  const handleResize = (e: MouseEvent) => {
    if (!isResizing.current) return;
    const newWidth = window.innerWidth - e.clientX;
    if (newWidth >= 300 && newWidth <= 700) {
      setWidth(newWidth);
    }
  };

  useEffect(() => {
    window.addEventListener("mousemove", handleResize);
    window.addEventListener("mouseup", () => (isResizing.current = false));
    return () => {
      window.removeEventListener("mousemove", handleResize);
      window.removeEventListener("mouseup", () => (isResizing.current = false));
    };
  }, []);

  const handleSendMessage = async (msg: string = input) => {
    if (!msg.trim()) return;
    const userMsg = { role: "user", parts: [{ text: msg }] };
    setChatHistory(prev => [...prev, userMsg]);
    setInput("");
    
    try {
      const response = await getChatResponse(msg, node.name, chatHistory);
      setChatHistory(prev => [...prev, { role: "model", parts: [{ text: response }] }]);
    } catch (error) {
      console.error("Chat failed:", error);
    }
  };

  const handleSaveNotes = (val: string) => {
    setNotes(val);
    localStorage.setItem(`synapsis_notes_${topic}_${node.name}`, val);
  };

  const handleExportNotes = () => {
    const blob = new Blob([notes], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${node.name}_notes.txt`;
    a.click();
  };

  return (
    <motion.div
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ type: "spring", damping: 25, stiffness: 200 }}
      style={{ width }}
      className="fixed top-0 right-0 h-full glass z-40 flex flex-col shadow-2xl"
    >
      {/* Resize Handle */}
      <div
        onMouseDown={() => (isResizing.current = true)}
        className="absolute left-0 top-0 w-1 h-full cursor-col-resize hover:bg-accent-primary/50 transition-colors"
      />

      {/* Header */}
      <div className="p-6 flex items-center justify-between border-b border-white/10">
        <div className="space-y-1">
          <h2 className="text-xl font-display font-bold text-white">{node.name}</h2>
          <p className="text-xs text-text-muted font-mono uppercase tracking-widest">{topic}</p>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-xl transition-colors text-text-muted hover:text-white">
          <X size={20} />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex p-2 gap-1 bg-white/5 mx-6 mt-6 rounded-xl">
        {[
          { id: "explain", icon: BookOpen, label: "Explain" },
          { id: "resources", icon: Video, label: "Resources" },
          { id: "ask", icon: MessageSquare, label: "Ask AI" },
          { id: "notes", icon: FileText, label: "Notes" }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as Tab)}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-medium transition-all ${
              activeTab === tab.id ? "bg-accent-primary text-white shadow-lg shadow-accent-primary/20" : "text-text-muted hover:text-text-primary hover:bg-white/5"
            }`}
          >
            <tab.icon size={14} />
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {loading ? (
          <div className="space-y-6">
            <div className="h-4 w-3/4 shimmer rounded" />
            <div className="h-32 w-full shimmer rounded" />
            <div className="space-y-2">
              <div className="h-4 w-full shimmer rounded" />
              <div className="h-4 w-full shimmer rounded" />
              <div className="h-4 w-2/3 shimmer rounded" />
            </div>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {activeTab === "explain" && (
              <motion.div
                key="explain"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono uppercase tracking-widest text-text-muted">Depth Level</span>
                  <div className="flex gap-1 p-1 bg-white/5 rounded-lg">
                    {["Beginner", "Intermediate", "Expert"].map((d) => (
                      <button
                        key={d}
                        onClick={() => setDepth(d as any)}
                        className={`px-3 py-1 rounded-md text-[10px] font-bold transition-all ${
                          depth === d ? "bg-white/10 text-accent-primary" : "text-text-muted hover:text-text-primary"
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <p className="text-lg font-medium text-accent-glow leading-relaxed">
                    {explanation?.definition}
                  </p>
                  <div className="prose prose-invert prose-sm max-w-none text-text-muted leading-relaxed">
                    <Markdown>{explanation?.detail}</Markdown>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-sm font-bold flex items-center gap-2">
                    <div className="w-1 h-4 bg-accent-primary rounded-full" />
                    Key Facts
                  </h3>
                  <ul className="space-y-2">
                    {explanation?.keyFacts.map((fact, i) => (
                      <li key={i} className="flex gap-3 text-sm text-text-muted">
                        <ChevronRight size={14} className="mt-1 text-accent-primary flex-shrink-0" />
                        <span>{fact}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-4">
                  <h3 className="text-sm font-bold flex items-center gap-2">
                    <div className="w-1 h-4 bg-red-400 rounded-full" />
                    Common Misconceptions
                  </h3>
                  <ul className="space-y-2">
                    {explanation?.misconceptions.map((m, i) => (
                      <li key={i} className="flex gap-3 text-sm text-text-muted">
                        <X size={14} className="mt-1 text-red-400 flex-shrink-0" />
                        <span>{m}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            )}

            {activeTab === "resources" && (
              <motion.div
                key="resources"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                <div className="space-y-4">
                  <h3 className="text-sm font-bold flex items-center gap-2">
                    <Video size={16} className="text-accent-primary" />
                    Video Lectures
                  </h3>
                  <div className="grid gap-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="glass p-3 rounded-xl flex gap-4 group cursor-pointer hover:bg-white/10 transition-colors">
                        <div className="w-24 h-16 bg-white/5 rounded-lg overflow-hidden relative flex-shrink-0">
                          <img src={`https://picsum.photos/seed/vid${i}/200/120`} alt="Thumbnail" className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" referrerPolicy="no-referrer" />
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-8 h-8 bg-black/50 rounded-full flex items-center justify-center backdrop-blur-sm">
                              <Video size={14} className="text-white" />
                            </div>
                          </div>
                        </div>
                        <div className="flex-1 space-y-1">
                          <h4 className="text-xs font-bold line-clamp-2 leading-snug">Mastering {node.name}: A Deep Dive</h4>
                          <p className="text-[10px] text-text-muted flex items-center gap-2">
                            <User size={10} />
                            EduChannel • 12:45
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-sm font-bold flex items-center gap-2">
                    <BookOpen size={16} className="text-accent-secondary" />
                    Articles & Docs
                  </h3>
                  <div className="grid gap-3">
                    <div className="glass p-4 rounded-xl space-y-2 hover:bg-white/10 transition-colors cursor-pointer">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono text-accent-secondary uppercase">Wikipedia</span>
                        <ExternalLink size={12} className="text-text-muted" />
                      </div>
                      <h4 className="text-xs font-bold">{node.name} - Overview</h4>
                      <p className="text-[10px] text-text-muted line-clamp-2">Comprehensive guide covering the history and fundamental principles of {node.name}...</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-sm font-bold flex items-center gap-2">
                    <Star size={16} className="text-yellow-400" />
                    Synapsis Courses
                  </h3>
                  <div className="glass p-4 rounded-xl flex items-center gap-4 hover:bg-white/10 transition-colors cursor-pointer">
                    <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-accent-primary to-accent-secondary flex items-center justify-center text-white font-bold">
                      SC
                    </div>
                    <div className="flex-1">
                      <h4 className="text-xs font-bold">Advanced {node.name}</h4>
                      <p className="text-[10px] text-text-muted">By Prof. Elena Vance • 4.9 ★</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "ask" && (
              <motion.div
                key="ask"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex flex-col h-full space-y-4"
              >
                <div className="flex-1 space-y-4 min-h-[300px]">
                  {chatHistory.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center space-y-4 opacity-50">
                      <MessageSquare size={48} className="text-accent-primary" />
                      <p className="text-sm">Ask anything about {node.name}</p>
                    </div>
                  ) : (
                    chatHistory.map((chat, i) => (
                      <div key={i} className={`flex ${chat.role === "user" ? "justify-end" : "justify-start"}`}>
                        <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${
                          chat.role === "user" ? "bg-accent-primary text-white rounded-tr-none" : "glass text-text-primary rounded-tl-none"
                        }`}>
                          <Markdown>{chat.parts[0].text}</Markdown>
                          {chat.role === "model" && (
                            <button 
                              onClick={() => handleSaveNotes(notes + "\n\n" + chat.parts[0].text)}
                              className="mt-2 text-[10px] flex items-center gap-1 opacity-50 hover:opacity-100 transition-opacity"
                            >
                              <Plus size={10} /> Add to Notes
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="space-y-4 pt-4 border-t border-white/10">
                  <div className="flex flex-wrap gap-2">
                    {questions.map((q, i) => (
                      <button
                        key={i}
                        onClick={() => handleSendMessage(q)}
                        className="text-[10px] px-3 py-1.5 glass rounded-full hover:bg-white/10 transition-colors text-text-muted hover:text-text-primary"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                  <div className="relative">
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                      placeholder="Type a question..."
                      className="w-full glass bg-white/5 rounded-xl pl-4 pr-12 py-3 text-sm focus:outline-none focus:border-accent-primary transition-colors"
                    />
                    <button
                      onClick={() => handleSendMessage()}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-accent-primary hover:text-accent-glow transition-colors"
                    >
                      <Send size={18} />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "notes" && (
              <motion.div
                key="notes"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex flex-col h-full space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono uppercase tracking-widest text-text-muted">Study Notes</span>
                  <button
                    onClick={handleExportNotes}
                    className="flex items-center gap-2 text-[10px] font-bold text-accent-secondary hover:underline"
                  >
                    <Download size={12} />
                    Export .txt
                  </button>
                </div>
                <textarea
                  value={notes}
                  onChange={(e) => handleSaveNotes(e.target.value)}
                  placeholder="Start writing your notes here..."
                  className="flex-1 w-full glass bg-white/5 rounded-2xl p-6 text-sm text-text-primary focus:outline-none resize-none font-sans leading-relaxed min-h-[400px]"
                />
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
    </motion.div>
  );
}
