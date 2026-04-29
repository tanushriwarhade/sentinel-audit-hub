import React, { useState, useEffect } from 'react';
import { Shield, Code, BookOpen, Cpu, Terminal, AlertTriangle, CheckCircle, Search, Download, Github } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { DEFAULT_SOLIDITY_TEMPLATE, SECURITY_PATTERNS, GAS_TIPS } from './constants';
import { auditContract } from './services/geminiService';
import { AuditReport, Vulnerability } from './types';
import Prism from 'prismjs';
import './lib/solidity-prism';
import 'prismjs/themes/prism-tomorrow.css';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [activeTab, setActiveTab] = useState<'audit' | 'knowledge' | 'gas'>('audit');
  const [code, setCode] = useState(DEFAULT_SOLIDITY_TEMPLATE);
  const [report, setReport] = useState<AuditReport | null>(null);
  const [isAuditing, setIsAuditing] = useState(false);

  useEffect(() => {
    Prism.highlightAll();
  }, [code, report]);

  const handleAudit = async () => {
    setIsAuditing(true);
    try {
      const result = await auditContract(code);
      setReport(result);
    } catch (e) {
      console.error(e);
    } finally {
      setIsAuditing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0C0C0E] text-[#E4E3E0] font-sans selection:bg-orange-500/30">
      {/* Structural Grid Background */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] overflow-hidden">
        <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      </div>

      <nav className="sticky top-0 z-50 border-b border-[#2D2D30] bg-[#0C0C0E]/80 backdrop-blur-md">
        <div className="max-w-[1600px] mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-600 rounded-lg flex items-center justify-center shadow-[0_0_20px_rgba(234,88,12,0.3)]">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-mono font-bold tracking-tight text-xl leading-none">SentinEL</h1>
              <span className="text-[10px] uppercase tracking-widest text-[#8E9299]">AI Security Protocol v3.1</span>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-[#1A1A1C] p-1 rounded-full border border-[#2D2D30]">
            {[
              { id: 'audit', label: 'Auditor', icon: Search },
              { id: 'knowledge', label: 'Patterns', icon: BookOpen },
              { id: 'gas', label: 'Gas Lab', icon: Cpu },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  "flex items-center gap-2 px-5 py-2 rounded-full text-sm font-medium transition-all duration-200",
                  activeTab === tab.id 
                    ? "bg-[#2D2D30] text-white shadow-lg" 
                    : "text-[#8E9299] hover:text-white"
                )}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <button className="flex items-center gap-2 text-sm text-[#8E9299] hover:text-white transition-colors">
              <Github className="w-4 h-4" />
              <span>Docs</span>
            </button>
            <div className="h-4 w-px bg-[#2D2D30]" />
            <div className="flex items-center gap-2 px-3 py-1 bg-green-500/10 border border-green-500/20 rounded text-green-500 text-[10px] font-mono animate-pulse">
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
              SYSTEM OK
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-[1600px] mx-auto p-6 relative">
        <AnimatePresence mode="wait">
          {activeTab === 'audit' && (
            <motion.div
              key="audit"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-12 gap-6"
            >
              {/* Left Column: Editor */}
              <div className="col-span-12 lg:col-span-7 space-y-4">
                <div className="bg-[#151518] border border-[#2D2D30] rounded-xl overflow-hidden shadow-2xl">
                  <div className="px-4 py-3 border-b border-[#2D2D30] flex items-center justify-between bg-[#1A1A1D]">
                    <div className="flex items-center gap-2">
                      <Code className="w-4 h-4 text-orange-500" />
                      <span className="text-sm font-mono text-[#8E9299]">contract.sol</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={handleAudit}
                        disabled={isAuditing}
                        className={cn(
                          "px-4 py-1.5 rounded-md text-sm font-bold transition-all flex items-center gap-2",
                          isAuditing 
                            ? "bg-orange-600/50 cursor-not-allowed text-white/50" 
                            : "bg-orange-600 hover:bg-orange-500 text-white shadow-[0_0_15px_rgba(234,88,12,0.2)]"
                        )}
                      >
                        {isAuditing ? (
                          <>
                            <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ANALYZING...
                          </>
                        ) : (
                          <>
                            <Terminal className="w-4 h-4" />
                            RUN AUDIT
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                  <div className="relative h-[650px] overflow-auto scrollbar-hide">
                    <textarea
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      className="absolute inset-0 w-full h-full p-6 font-mono text-sm leading-relaxed bg-transparent text-transparent caret-white resize-none focus:outline-none z-10"
                      spellCheck="false"
                    />
                    <pre className="p-6 font-mono text-sm leading-relaxed pointer-events-none">
                      <code className="language-solidity">{code}</code>
                    </pre>
                  </div>
                </div>
              </div>

              {/* Right Column: Panel */}
              <div className="col-span-12 lg:col-span-5 space-y-6">
                {!report && !isAuditing && (
                  <div className="h-full flex flex-col items-center justify-center p-12 text-center border-2 border-dashed border-[#2D2D30] rounded-xl bg-[#151518]/50">
                    <div className="w-16 h-16 bg-[#2D2D30] rounded-full flex items-center justify-center mb-6">
                      <Terminal className="w-8 h-8 text-[#8E9299]" />
                    </div>
                    <h3 className="text-xl font-bold mb-2">Ready for Analysis</h3>
                    <p className="text-[#8E9299] max-w-sm">Paste your Solidity contract code to perform a deep security scan powered by Gemini 3.1 Pro.</p>
                  </div>
                )}

                {isAuditing && (
                  <div className="space-y-4">
                    <div className="p-6 bg-[#151518] border border-[#2D2D30] rounded-xl animate-pulse">
                      <div className="h-4 w-32 bg-[#2D2D30] rounded mb-4" />
                      <div className="h-24 w-full bg-[#2D2D30] rounded mb-4" />
                      <div className="flex gap-2">
                        <div className="h-8 w-24 bg-[#2D2D30] rounded" />
                        <div className="h-8 w-24 bg-[#2D2D30] rounded" />
                      </div>
                    </div>
                    <div className="p-6 bg-[#151518] border border-[#2D2D30] rounded-xl overflow-hidden relative">
                      <div className="absolute top-0 left-0 w-full h-1 bg-orange-600/30">
                        <motion.div 
                          className="h-full bg-orange-500"
                          initial={{ width: "0%" }}
                          animate={{ width: "100%" }}
                          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        />
                      </div>
                      <p className="font-mono text-xs text-orange-500 mb-2">SCANNING BYTECODE...</p>
                      <p className="text-sm">Gemini is analyzing logic flows and identifying potential SWC vulnerabilities.</p>
                    </div>
                  </div>
                )}

                {report && !isAuditing && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-[#151518] border border-[#2D2D30] rounded-xl">
                        <span className="text-[10px] text-[#8E9299] uppercase font-bold tracking-widest">Security Score</span>
                        <div className="flex items-end gap-2 mt-1">
                          <span className={cn(
                            "text-3xl font-mono font-bold leading-none",
                            report.score > 80 ? "text-green-500" : report.score > 60 ? "text-yellow-500" : "text-red-500"
                          )}>
                            {report.score}
                          </span>
                          <span className="text-sm text-[#8E9299] mb-1">/100</span>
                        </div>
                      </div>
                      <div className="p-4 bg-[#151518] border border-[#2D2D30] rounded-xl">
                        <span className="text-[10px] text-[#8E9299] uppercase font-bold tracking-widest">Efficiency</span>
                        <div className="flex items-end gap-2 mt-1">
                          <span className="text-3xl font-mono font-bold leading-none text-blue-500">{report.gasEfficiency}</span>
                          <span className="text-sm text-[#8E9299] mb-1">/100</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-6 bg-[#151518] border border-[#2D2D30] rounded-xl">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="font-bold">Summary</h4>
                        <div className={cn(
                          "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                          report.securityPosture === 'Excellent' ? "bg-green-500/10 text-green-500 border border-green-500/20" :
                          report.securityPosture === 'Good' ? "bg-blue-500/10 text-blue-500 border border-blue-500/20" :
                          "bg-red-500/10 text-red-500 border border-red-500/20"
                        )}>
                          {report.securityPosture} Status
                        </div>
                      </div>
                      <p className="text-sm text-[#8E9299] leading-relaxed">{report.summary}</p>
                    </div>

                    <div className="space-y-4">
                       <h4 className="font-mono text-xs uppercase text-[#8E9299] tracking-widest flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-orange-500" />
                        Findings ({report.vulnerabilities.length})
                      </h4>
                      <div className="space-y-3 max-h-[400px] overflow-auto pr-2 custom-scrollbar">
                        {report.vulnerabilities.map((v) => (
                          <VulnerabilityItem key={v.id} vulnerability={v} />
                        ))}
                      </div>
                    </div>

                    <button className="w-full py-3 bg-[#1A1A1C] border border-[#2D2D30] rounded-xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-[#2D2D30] transition-colors">
                      <Download className="w-4 h-4" />
                      EXPORT SECURITY DOCS
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'knowledge' && (
            <motion.div
              key="knowledge"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {SECURITY_PATTERNS.map((pattern) => (
                <div key={pattern.id} className="bg-[#151518] border border-[#2D2D30] rounded-xl overflow-hidden flex flex-col group">
                  <div className="p-6 flex-1">
                    <div className="flex items-center justify-between mb-4">
                      <div className="px-2 py-1 bg-[#1A1A1C] border border-[#2D2D30] rounded text-[10px] font-mono text-[#8E9299] uppercase tracking-wider">
                        {pattern.category}
                      </div>
                      <BookOpen className="w-5 h-5 text-orange-500 opacity-50 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <h3 className="text-lg font-bold mb-3">{pattern.title}</h3>
                    <p className="text-sm text-[#8E9299] mb-4">{pattern.description}</p>
                    <div className="bg-[#0C0C0E] border border-[#2D2D30] rounded-lg p-4 mb-4 relative overflow-hidden">
                      <div className="absolute top-2 right-2 text-[10px] font-mono text-[#444] uppercase">Solidity</div>
                      <pre className="text-[11px] font-mono leading-relaxed text-[#DCDCDC] overflow-x-auto">
                        <code>{pattern.code}</code>
                      </pre>
                    </div>
                    <div className="bg-blue-500/5 border border-blue-500/10 rounded-lg p-3">
                      <div className="flex items-center gap-2 text-[10px] font-bold text-blue-500 uppercase tracking-widest mb-1">
                        <CheckCircle className="w-3 h-3" />
                        Rationale
                      </div>
                      <p className="text-[11px] text-[#8E9299] italic">{pattern.why}</p>
                    </div>
                  </div>
                  <div className="p-4 border-t border-[#2D2D30] bg-[#1A1A1D]/50 flex justify-between items-center">
                    <span className="text-[10px] font-mono text-[#555]">PATTERN_ID: {pattern.id}</span>
                    <button className="text-xs font-bold text-orange-500 hover:text-orange-400">COPY SNIPPET</button>
                  </div>
                </div>
              ))}
            </motion.div>
          )}

          {activeTab === 'gas' && (
            <motion.div
              key="gas"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="max-w-4xl mx-auto py-12"
            >
              <div className="text-center mb-12">
                <Cpu className="w-12 h-12 text-blue-500 mx-auto mb-4" />
                <h2 className="text-3xl font-bold mb-4 italic serif">Gas Optimization Labs</h2>
                <p className="text-[#8E9299]">Advanced heuristics for minimizing on-chain execution costs while maintaining immutability.</p>
              </div>

              <div className="grid gap-4">
                {GAS_TIPS.map((tip, idx) => (
                  <div key={idx} className="bg-[#151518] border border-[#2D2D30] rounded-xl p-6 flex items-start gap-4 hover:border-blue-500/30 transition-colors">
                    <div className="w-8 h-8 rounded bg-blue-500/10 border border-blue-500/20 flex items-center justify-center flex-shrink-0 text-blue-500 font-mono text-sm">
                      {idx + 1}
                    </div>
                    <div>
                      <h3 className="font-bold text-lg mb-1">{tip.title}</h3>
                      <p className="text-sm text-[#8E9299]">{tip.tip}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-12 p-8 border border-dashed border-[#2D2D30] rounded-xl text-center">
                <p className="text-sm font-mono text-[#555] mb-4">EXPERIMENTAL FEATURE</p>
                <button className="px-6 py-2 bg-blue-600/10 border border-blue-600/30 text-blue-500 rounded-full text-sm font-bold hover:bg-blue-600/20 transition-all">
                  ACTIVATE REAL-TIME ESTIMATOR
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="mt-20 border-t border-[#2D2D30] py-8 text-center text-[#555] text-[10px] tracking-widest font-mono uppercase">
        © 2026 SentinEL Protocol Security • Built for the Ethereum Ecosystem
      </footer>
    </div>
  );
}

function VulnerabilityItem({ vulnerability }: { vulnerability: Vulnerability }) {
  const [isOpen, setIsOpen] = useState(false);

  const severityColor = {
    Critical: 'text-red-500 bg-red-500/10 border-red-500/20',
    High: 'text-orange-500 bg-orange-500/10 border-orange-500/20',
    Medium: 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20',
    Low: 'text-blue-500 bg-blue-500/10 border-blue-500/20',
    Optimization: 'text-zinc-500 bg-zinc-500/10 border-zinc-500/20',
  }[vulnerability.severity];

  return (
    <div className="bg-[#1A1A1D] border border-[#2D2D30] rounded-lg overflow-hidden transition-all duration-300">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full text-left p-4 flex items-center justify-between group"
      >
        <div className="flex items-center gap-4">
          <div className={cn("px-2 py-0.5 rounded text-[10px] font-bold border", severityColor)}>
            {vulnerability.severity}
          </div>
          <div>
            <h5 className="text-sm font-bold group-hover:text-orange-400 transition-colors">{vulnerability.title}</h5>
            <span className="text-[10px] font-mono text-[#555]">{vulnerability.swcId}</span>
          </div>
        </div>
        <motion.div animate={{ rotate: isOpen ? 180 : 0 }}>
          <Code className="w-4 h-4 text-[#555]" />
        </motion.div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-[#2D2D30] overflow-hidden"
          >
            <div className="p-4 space-y-4">
              <div>
                <span className="text-[10px] font-bold text-[#8E9299] uppercase tracking-widest block mb-1">Affected Code</span>
                <pre className="bg-[#0C0C0E] p-3 rounded text-[11px] font-mono text-orange-200/80 border border-orange-500/10">
                  <code>{vulnerability.affectedCode || 'No specific snippet provided.'}</code>
                </pre>
              </div>
              
              <div>
                <span className="text-[10px] font-bold text-[#8E9299] uppercase tracking-widest block mb-1">Details</span>
                <p className="text-xs text-[#8E9299] leading-relaxed">{vulnerability.description}</p>
              </div>

              <div className="p-3 bg-green-500/5 border border-green-500/10 rounded">
                <span className="text-[10px] font-bold text-green-500 uppercase tracking-widest block mb-1">Recommendation</span>
                <p className="text-xs text-[#8E9299]">{vulnerability.recommendation}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

