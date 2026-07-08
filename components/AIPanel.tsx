import React, { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, Loader2, Play, Copy, Terminal, ChevronDown, Plus, RefreshCw } from 'lucide-react';
import { Button } from './UI';
import toast from 'react-hot-toast';
import { AuditReportView } from './AuditReportView';
import { ExplainPanelView } from './ExplainPanelView';
import { ContractExplanation } from '../services/groqService';
import { AuditReport, Vulnerability, BYOKSettings } from '../types';
import { websocketService } from '../services/websocketService';
import { useInfraHealth } from '../contexts/InfraHealthContext';
import { GenerationModeBar, GenerationPanels } from './generation';
import type { SessionState, GenerationMode } from '../types/mcp';

interface ChatMessage {
    role: 'user' | 'model';
    text: string;
    fileUpdates?: { name: string, content: string }[];
    isApplied?: boolean;
    auditReport?: AuditReport;
    stage?: string;
    explanationData?: ContractExplanation;
    isReviewing?: boolean;
    isProgress?: boolean;
    type?: 'chat' | 'generate' | 'edit' | 'audit' | 'repair' | 'fix';
}

interface AIPanelProps {
    history: ChatMessage[];
    onSend: (message: string) => void;
    isBusy: boolean;
    onApply: (updates: { name: string, content: string }[], index: number) => void;
    onAccept?: (index: number) => void;
    onReject?: (index: number) => void;
    onFixVulnerability?: (vuln: Vulnerability) => void;
    draftInput?: string;
    useExternalGenerator?: boolean;
    onToggleExternal?: (val: boolean) => void;
    isWsConnected?: boolean;
    byokSettings?: BYOKSettings;
    generationSession?: SessionState;
    generationMode?: GenerationMode;
    onGenerationModeChange?: (mode: GenerationMode) => void;
    onSubmitSpecAnswers?: (answers: Record<string, unknown>) => void;
    onSubmitSpecMessage?: (message: string) => void;
    onSubmitNeedsInput?: (answers: Record<string, unknown>) => void;
    onConfirmReview?: () => void;
    onModifySpec?: () => void;
    onSaveSpecOnly?: () => void;
    onPickSuggestion?: (prompt: string) => void;
    onConfirmExperimental?: () => void;
    onCancelExperimental?: () => void;
}

export const AIPanel: React.FC<AIPanelProps> = ({
    history, onSend, isBusy, onApply, onAccept, onReject, onFixVulnerability, draftInput,
    useExternalGenerator = false, onToggleExternal, isWsConnected = false, byokSettings,
    generationSession,
    generationMode = 'fast',
    onGenerationModeChange,
    onSubmitSpecAnswers,
    onSubmitSpecMessage,
    onSubmitNeedsInput,
    onConfirmReview,
    onModifySpec,
    onSaveSpecOnly,
    onPickSuggestion,
    onConfirmExperimental,
    onCancelExperimental,
}) => {
    const infra = useInfraHealth();
    const backendUrl = (import.meta.env.VITE_BACKEND_URL as string | undefined)?.trim();
    const [input, setInput] = useState('');
    const [showCommands, setShowCommands] = useState(false);
    const [filteredCommands, setFilteredCommands] = useState<string[]>([]);
    const [selectedIndex, setSelectedIndex] = useState(0);
    const scrollRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const availableCommands = ['/generate', '/design', '/edit', '/audit', '/repair'];

    // Update input when draftInput changes
    useEffect(() => {
        if (draftInput) {
            setInput(draftInput);
        }
    }, [draftInput]);

    // Auto-scroll to bottom
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [history, isBusy]);

    const handleInputChange = (val: string) => {
        setInput(val);

        if (val.startsWith('/') && isWsConnected) {
            const filtered = availableCommands.filter(cmd => cmd.startsWith(val));
            setFilteredCommands(filtered);
            setShowCommands(filtered.length > 0);
            setSelectedIndex(0);
        } else {
            setShowCommands(false);
        }
    };

    const handleSelectCommand = (cmd: string) => {
        setInput(cmd + ' ');
        setShowCommands(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (showCommands) {
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIndex(prev => (prev + 1) % filteredCommands.length);
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIndex(prev => (prev - 1 + filteredCommands.length) % filteredCommands.length);
            } else if (e.key === 'Enter' || e.key === 'Tab') {
                e.preventDefault();
                handleSelectCommand(filteredCommands[selectedIndex]);
            } else if (e.key === 'Escape') {
                setShowCommands(false);
            }
            return;
        }

        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            if (input.trim() && !isBusy) {
                onSend(input);
                setInput('');
            }
        }
    };

    return (
        <div className="flex flex-col h-full bg-[#0d0d0d] font-mono text-xs text-gray-300">
            {/* Context / Segmented Control Bar */}
            <div className="flex items-center justify-between px-3 py-2 border-b border-[#2a2a2a] bg-[#111]">
                <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 px-2 py-0.5 border border-[#2a2a2a] rounded cursor-pointer hover:bg-[#222] transition-colors text-gray-400">
                        <span className="font-medium">Agent</span>
                        <ChevronDown size={10} />
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    {byokSettings?.apiKey && (
                        <div className="flex items-center gap-2 px-2 py-0.5 bg-green-500/10 border border-green-500/20 rounded">
                            <span className="w-1 h-1 rounded-full bg-green-500 animate-pulse"></span>
                            <span className="text-[8px] font-black text-green-500 uppercase tracking-widest">BYOK: {byokSettings.provider}</span>
                        </div>
                    )}
                    <div className="flex items-center gap-2">
                        {(() => {
                            const svcOk = infra.api.status === 'ok';
                            const svcDown = infra.api.status === 'down';
                            let dot: string;
                            let label: string;
                            let textCls: string;
                            if (!backendUrl) {
                                dot = isWsConnected
                                    ? 'bg-nexus-cyan shadow-[0_0_8px_rgba(6,182,212,0.6)] animate-pulse'
                                    : 'bg-red-500';
                                label = isWsConnected ? 'MCP: ACTIVE' : 'MCP: OFFLINE';
                                textCls = isWsConnected ? 'text-nexus-cyan' : 'text-red-500';
                            } else if (svcOk && isWsConnected) {
                                dot = 'bg-nexus-cyan shadow-[0_0_8px_rgba(6,182,212,0.6)] animate-pulse';
                                label = 'MCP: LIVE';
                                textCls = 'text-nexus-cyan';
                            } else if (svcOk && !isWsConnected) {
                                dot = 'bg-amber-500 shadow-[0_0_6px_rgba(245,158,11,0.45)]';
                                label = 'MCP: READY';
                                textCls = 'text-amber-400';
                            } else if (svcDown && !isWsConnected) {
                                dot = 'bg-red-500';
                                label = 'MCP: DOWN';
                                textCls = 'text-red-500';
                            } else {
                                dot = isWsConnected
                                    ? 'bg-nexus-cyan shadow-[0_0_8px_rgba(6,182,212,0.6)] animate-pulse'
                                    : 'bg-amber-500';
                                label = isWsConnected ? 'MCP: LIVE' : 'MCP: READY';
                                textCls = isWsConnected ? 'text-nexus-cyan' : 'text-amber-400';
                            }
                            return (
                                <>
                                    <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
                                    <span
                                        className={`text-[9px] font-bold uppercase tracking-tighter ${textCls}`}
                                        title={
                                            backendUrl
                                                ? `Service (HTTP): ${infra.api.status}${infra.api.detail ? ` — ${infra.api.detail}` : ''}\nBridge (WS): ${isWsConnected ? 'connected' : 'disconnected'}`
                                                : 'Set VITE_BACKEND_URL for service vs bridge status.'
                                        }
                                    >
                                        {label}
                                    </span>
                                </>
                            );
                        })()}
                        <button
                            onClick={() => websocketService.connect()}
                            className="p-1 hover:bg-white/10 rounded transition-colors"
                            title="Reconnect MCP"
                        >
                            <RefreshCw size={10} className={`text-slate-400 hover:text-white transition-colors ${!isWsConnected ? 'animate-spin' : ''}`} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Output Panel */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto custom-scrollbar p-0">
                {history.length === 0 && (
                    <div className="h-full flex flex-col items-center justify-center text-gray-600 opacity-50">
                        <Terminal size={32} className="mb-2" />
                        <p>AI Developer Console Ready</p>
                    </div>
                )}

                {history.map((msg, i) => (
                    <div key={i} className="border-b border-[#1a1a1a] last:border-0">
                        <div className={`p-4 ${msg.role === 'user' ? 'bg-[#151515]' : ''}`}>
                            <div className="flex items-start gap-3">
                                {/* Indicator Line instead of Avatar */}
                                <div className={`w-0.5 self-stretch ${msg.role === 'user' ? 'bg-nexus-cyan' : 'bg-purple-500/50'}`}></div>

                                <div className="flex-1 overflow-hidden">
                                    {/* Role Label - minimal */}
                                    <div className="mb-1 text-[10px] opacity-40 uppercase tracking-widest font-bold">
                                        {msg.role === 'user' ? 'Input' : 'Output'}
                                    </div>

                                    {/* Content */}
                                    <div className="whitespace-pre-wrap leading-relaxed text-gray-300">
                                        {msg.isProgress ? (
                                            <div className="flex items-center gap-3 bg-[#0a0a0a] border border-nexus-cyan/20 p-2.5 rounded border-l-2 border-l-nexus-cyan animate-pulse">
                                                <div className="w-1.5 h-1.5 rounded-full bg-nexus-cyan animate-ping"></div>
                                                <div className="flex flex-col">
                                                    <span className="text-[10px] text-green-500 font-bold uppercase tracking-widest flex items-center gap-2">
                                                        <Terminal size={10} />
                                                        {msg.stage || 'Generator'}
                                                    </span>
                                                    <span className="text-yellow-500/90 font-mono text-[11px] mt-0.5">
                                                        {msg.text.split('] ')[1] || msg.text}
                                                    </span>
                                                </div>
                                            </div>
                                        ) : (
                                            msg.text
                                        )}
                                    </div>

                                    {/* Actions for Model Responses */}
                                    {msg.role === 'model' && (
                                        <div className="mt-3 flex flex-col gap-2">
                                            {msg.explanationData && (
                                                <ExplainPanelView data={msg.explanationData} />
                                            )}
                                            {msg.auditReport && (
                                                <AuditReportView
                                                    report={msg.auditReport}
                                                    onFix={(v) => onFixVulnerability && onFixVulnerability(v)}
                                                />
                                            )}

                                            {msg.type !== 'chat' && (
                                                <div className="flex items-center gap-2">
                                                    {msg.fileUpdates && (
                                                        msg.isReviewing ? (
                                                            <>
                                                                <button
                                                                    onClick={() => onAccept && onAccept(i)}
                                                                    className="flex items-center gap-1.5 px-3 py-1 bg-[#0078d4] hover:bg-[#106ebe] text-white rounded border border-[#0078d4] transition-colors text-xs shadow-sm"
                                                                >
                                                                    Accept Alt+↵
                                                                </button>
                                                                <button
                                                                    onClick={() => onReject && onReject(i)}
                                                                    className="flex items-center gap-1.5 px-3 py-1 bg-[#252526] hover:bg-[#2d2d30] text-gray-300 rounded border border-[#3e3e42] transition-colors text-xs shadow-sm"
                                                                >
                                                                    Reject Shift+Alt+⌦
                                                                </button>
                                                            </>
                                                        ) : (
                                                            <button
                                                                onClick={() => onApply(msg.fileUpdates!, i)}
                                                                disabled={msg.isApplied}
                                                                className={`
                                                                flex items-center gap-1.5 px-2 py-1 rounded border transition-colors
                                                                ${msg.isApplied
                                                                        ? 'border-green-900/30 bg-green-900/10 text-green-500 cursor-default'
                                                                        : 'border-[#2a2a2a] bg-[#1a1a1a] hover:bg-[#252525] text-gray-400 hover:text-white'
                                                                    }
                                                            `}
                                                            >
                                                                <Plus size={10} />
                                                                {msg.isApplied ? 'Applied' : 'Insert'}
                                                            </button>
                                                        )
                                                    )}
                                                    {(!msg.fileUpdates || !msg.isReviewing) && (
                                                        <button
                                                            onClick={() => {
                                                                const textToCopy = msg.fileUpdates && msg.fileUpdates.length > 0
                                                                    ? msg.fileUpdates[0].content
                                                                    : msg.text;

                                                                if (navigator.clipboard && navigator.clipboard.writeText) {
                                                                    navigator.clipboard.writeText(textToCopy)
                                                                        .then(() => toast.success(msg.fileUpdates ? "Code copied" : "Copied to clipboard"))
                                                                        .catch(() => {
                                                                            // Fallback for failed clipboard API
                                                                            const textArea = document.createElement("textarea");
                                                                            textArea.value = textToCopy;
                                                                            document.body.appendChild(textArea);
                                                                            textArea.select();
                                                                            try {
                                                                                document.execCommand('copy');
                                                                                toast.success(msg.fileUpdates ? "Code copied" : "Copied to clipboard");
                                                                            } catch (err) {
                                                                                toast.error("Failed to copy");
                                                                            }
                                                                            document.body.removeChild(textArea);
                                                                        });
                                                                } else {
                                                                    const textArea = document.createElement("textarea");
                                                                    textArea.value = textToCopy;
                                                                    document.body.appendChild(textArea);
                                                                    textArea.select();
                                                                    try {
                                                                        document.execCommand('copy');
                                                                        toast.success(msg.fileUpdates ? "Code copied" : "Copied to clipboard");
                                                                    } catch (err) {
                                                                        toast.error("Failed to copy");
                                                                    }
                                                                    document.body.removeChild(textArea);
                                                                }
                                                            }}
                                                            className="flex items-center gap-1.5 px-2 py-1 rounded border border-[#2a2a2a] bg-[#1a1a1a] hover:bg-[#252525] text-gray-400 hover:text-white transition-colors"
                                                        >
                                                            <Copy size={10} />
                                                            Copy
                                                        </button>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
                {generationSession && generationSession.phase !== 'idle' && onSubmitSpecAnswers && (
                    <div className="p-3 border-t border-[#1a1a1a]">
                        <GenerationPanels
                            session={generationSession}
                            onSubmitSpecAnswers={onSubmitSpecAnswers}
                            onSubmitSpecMessage={onSubmitSpecMessage || (() => {})}
                            onSubmitNeedsInput={onSubmitNeedsInput || (() => {})}
                            onConfirmReview={onConfirmReview || (() => {})}
                            onModifySpec={onModifySpec || (() => {})}
                            onSaveSpecOnly={onSaveSpecOnly || (() => {})}
                            onPickSuggestion={onPickSuggestion || (() => {})}
                            onConfirmExperimental={onConfirmExperimental || (() => {})}
                            onCancelExperimental={onCancelExperimental || (() => {})}
                        />
                    </div>
                )}
            </div>

            {/* Command Bar */}
            <div className="p-3 bg-[#0d0d0d] border-t border-[#2a2a2a] relative space-y-2">
                {onGenerationModeChange && isWsConnected && (
                    <GenerationModeBar
                        mode={generationMode}
                        onModeChange={onGenerationModeChange}
                        disabled={isBusy}
                    />
                )}
                {showCommands && (
                    <div className="absolute bottom-full left-3 right-3 mb-2 bg-[#151515] border border-[#2a2a2a] rounded-md shadow-2xl overflow-hidden z-50">
                        {filteredCommands.map((cmd, idx) => (
                            <div
                                key={cmd}
                                className={`px-3 py-2 cursor-pointer border-b border-[#2a2a2a] last:border-0 flex items-center justify-between transition-colors ${idx === selectedIndex ? 'bg-nexus-cyan/20 text-nexus-cyan' : 'hover:bg-[#222] text-gray-400'}`}
                                onClick={() => handleSelectCommand(cmd)}
                            >
                                <div className="flex items-center gap-2">
                                    <Terminal size={12} className={idx === selectedIndex ? 'text-nexus-cyan' : 'text-gray-500'} />
                                    <span className="font-bold">{cmd}</span>
                                </div>
                                <span className="text-[10px] opacity-40 italic">
                                    {cmd === '/generate' ? 'fast generate' : cmd === '/design' ? 'guided spec' : cmd === '/edit' ? 'modify contract' : cmd.slice(1)}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
                <div className="
                    flex items-center px-3 py-2 
                    bg-[#151515] border border-[#2a2a2a] 
                    rounded-md focus-within:border-nexus-cyan/50 focus-within:ring-1 focus-within:ring-nexus-cyan/20
                    transition-all
                ">
                    <input
                        className="flex-1 bg-transparent outline-none text-sm text-gray-200 placeholder-gray-600"
                        placeholder="Add a follow-up..."
                        value={input}
                        onChange={(e) => handleInputChange(e.target.value)}
                        onKeyDown={handleKeyDown}
                        disabled={isBusy}
                        autoFocus
                    />

                    <div className="flex items-center gap-3 ml-2 pl-2 border-l border-[#2a2a2a]">
                        <button className="text-gray-500 hover:text-gray-300 transition-colors" title="Attach Context">
                            <Paperclip size={14} />
                        </button>

                        {input.length > 0 && !isBusy && (
                            <button
                                onClick={() => {
                                    if (input.trim()) {
                                        onSend(input);
                                        setInput('');
                                    }
                                }}
                                className="text-nexus-cyan hover:text-nexus-cyan/80 transition-colors"
                            >
                                <Send size={14} />
                            </button>
                        )}

                        {isBusy && (
                            <Loader2 size={14} className="animate-spin text-nexus-cyan" />
                        )}
                    </div>
                </div>
                <div className="flex justify-between items-center mt-1.5 px-1">
                    <span className="text-[9px] text-gray-600">Enter to submit, Shift+Enter for newline</span>
                    {isWsConnected && (
                        <span className="text-[9px] text-nexus-cyan/80 font-medium">
                            <code className="bg-nexus-cyan/10 px-1 rounded">/generate</code> fast · <code className="bg-nexus-cyan/10 px-1 rounded">/design</code> guided · <code className="bg-nexus-cyan/10 px-1 rounded">/edit</code> modify · <code className="bg-nexus-cyan/10 px-1 rounded">/audit</code> audit
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
};

