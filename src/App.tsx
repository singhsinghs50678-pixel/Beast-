/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  Settings, 
  MessageSquare, 
  Send, 
  ShieldCheck, 
  Users, 
  Target, 
  FileText, 
  Volume2, 
  Rocket, 
  Trash2, 
  PlusCircle, 
  ChevronRight,
  Info,
  Terminal,
  Cpu,
  Brain,
  Save,
  Library,
  Copy,
  Layout,
  Video,
  Maximize
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AgentConfig, sendMessageStream } from './services/gemini';

interface Message {
  role: 'user' | 'model';
  message: string;
}

const DEFAULT_CONFIG: AgentConfig = {
  id: 'default-pro',
  name: 'Default Enterprise Pro',
  goal: 'Act as a professional enterprise assistant handling complex product queries and policy adherence.',
  users: 'Enterprise employees and customers',
  outputType: 'Concise, accurate text ensuring compliance with company rules.',
  constraints: '- Do not provide false information.\n- If unsure, say "I don\'t know".\n- Do not generate harmful or sensitive content.\n- Keep responses concise and useful.',
  tone: 'Professional, Neutral, and Helpful',
  platform: 'Internal Web Portal',
  integrationType: 'Secure API Gateway',
  model: 'gemini-1.5-pro',
  temperature: 0.5,
  maxTokens: 1000,
  language: 'English',
  context: 'Standard Company Operating Procedures:\n1. Respect user privacy at all times.\n2. Prioritize accuracy over speed.\n3. Escalate technical bugs to IT support.',
  dataSources: '- https://company.com/docs\n- Product Manual V4\n- Internal FAQ Sheet',
  retrievalMethod: 'full_context',
  connectedSystems: '- CRM: Salesforce (Read/Write access to Leads)\n- Payments: Stripe (View-only for invoices)\n- Logistics: FedEx API (Order status retrieval)',
  securityProtocol: '- Mask all PII (Emails, Names) in logs.\n- Do not store credit card details.\n- Follow SOC2 Type II data residency rules.',
  videoType: '',
  aspectRatio: '16:9',
  videoTools: 'Runway ML, Synthesia, ElevenLabs, Canva',
  promptStructure: '',
  videoWorkflow: 'Step 1: Generate script using AI\nStep 2: Convert script to voice (ElevenLabs)\nStep 3: Generate visuals (Runway / Pictory)\nStep 4: Combine voice + visuals\nStep 5: Add subtitles + music',
  voiceStyle: 'Natural / Professional',
  voiceSpeed: '1.0',
  voiceEmotion: 'Helpful'
};

export default function App() {
  const [config, setConfig] = useState<AgentConfig>(DEFAULT_CONFIG);
  const [savedAgents, setSavedAgents] = useState<AgentConfig[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [saveName, setSaveName] = useState('');

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [activeTab, setActiveTab] = useState<'config' | 'chat' | 'library'>('config');
  const [showDeploySuccess, setShowDeploySuccess] = useState(false);
  
  // Load saved agents on mount
  useEffect(() => {
    const stored = localStorage.getItem('agentworks_library');
    if (stored) {
      try {
        setSavedAgents(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to load library', e);
      }
    }
  }, []);

  // Save to library
  const handleSaveToLibrary = () => {
    const newId = `agent-${Date.now()}`;
    const newAgent = { ...config, id: newId, name: saveName || `New Agent ${savedAgents.length + 1}` };
    const updated = [...savedAgents, newAgent];
    setSavedAgents(updated);
    localStorage.setItem('agentworks_library', JSON.stringify(updated));
    setConfig(newAgent);
    setIsSaving(false);
    setSaveName('');
  };

  const deleteAgent = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = savedAgents.filter(a => a.id !== id);
    setSavedAgents(updated);
    localStorage.setItem('agentworks_library', JSON.stringify(updated));
  };
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isStreaming) return;

    const userMessage = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', message: userMessage }]);
    setIsStreaming(true);

    try {
      let fullResponse = '';
      setMessages(prev => [...prev, { role: 'model', message: '' }]);

      const stream = sendMessageStream(config, messages, userMessage);
      
      for await (const chunk of stream) {
        fullResponse += chunk;
        setMessages(prev => {
          const last = prev[prev.length - 1];
          const updated = [...prev];
          updated[prev.length - 1] = { ...last, message: fullResponse };
          return updated;
        });
      }
    } catch (error) {
      console.error('Streaming error:', error);
      setMessages(prev => [...prev, { role: 'model', message: 'ERROR: Critical connection failure to Agent engine.' }]);
    } finally {
      setIsStreaming(false);
    }
  };

  const templates: AgentConfig[] = [
    {
      name: 'Customer Service',
      goal: 'Resolve end-user queries related to account access and billing for an e-commerce platform.',
      users: 'Retail consumers',
      outputType: 'Helpful responses with direct links to help center articles.',
      constraints: 'Follow the 7-step empathy protocol. Never promise delivery dates outside the 48-hour window.',
      tone: 'Warm, Supportive, Reliable',
      platform: 'Web / Zendesk',
      integrationType: 'REST API',
      model: 'gemini-1.5-flash',
      temperature: 0.4,
      maxTokens: 500,
      language: 'English',
      context: 'Billing Policy: Refunds processed in 5-7 days. International shipping takes 14 days.',
      dataSources: 'E-commerce Help Center, FAQ',
      retrievalMethod: 'full_context',
      connectedSystems: 'CRM: HubSpot, Payments: Stripe API',
      securityProtocol: 'PCI-DSS Compliance, TLS 1.3 Encryption only.',
      videoType: '',
      aspectRatio: '16:9',
      videoTools: '',
      promptStructure: '',
      videoWorkflow: '',
      voiceStyle: 'Warm / Empathetic',
      voiceSpeed: '1.0',
      voiceEmotion: 'Helpful'
    },
    {
      name: 'Sales Assistant',
      goal: 'Qualify inbound leads by asking about their tech stack, budget, and timeline.',
      users: 'Prospective enterprise buyers',
      outputType: 'Structured lead summaries for CRM ingestion.',
      constraints: 'Always collect email and phone. Do not quote pricing without a discovery call.',
      tone: 'Confident, Curious, High-Energy',
      platform: 'Salesforce CRM',
      integrationType: 'Connected App',
      model: 'gemini-1.5-pro',
      temperature: 0.8,
      maxTokens: 800,
      language: 'English/Hindi',
      context: 'Product Tier A: $500/mo. Product Tier B: $1200/mo.',
      dataSources: 'Sales Deck 2024, Pricing PDF',
      retrievalMethod: 'vector_retrieval',
      connectedSystems: 'CRM: Salesforce, Calendar: Google Calendar',
      securityProtocol: 'OAuth 2.0 Scoped access only.',
      videoType: '',
      aspectRatio: '16:9',
      videoTools: '',
      promptStructure: '',
      videoWorkflow: '',
      voiceStyle: 'Confident / Professional',
      voiceSpeed: '1.0',
      voiceEmotion: 'Persuasive'
    },
    {
      name: 'HR Policy Bot',
      goal: 'Answer internal employee questions about health benefits, PTO, and office protocols.',
      users: 'Full-time and contract employees',
      outputType: 'Citations from the Employee Handbook (v2.4).',
      constraints: 'Keep all health data confidential. Redirect payroll issues to the finance portal.',
      tone: 'Neutral, Formal, Clear',
      platform: 'Slack / Microsoft Teams',
      integrationType: 'Webhook',
      model: 'gemini-1.5-flash',
      temperature: 0.2,
      maxTokens: 1000,
      language: 'Multilingual',
      context: 'PTO: 20 days per year. Health provider: Blue Shield.',
      dataSources: 'Employee Handbook, HR Portal',
      retrievalMethod: 'full_context',
      connectedSystems: 'HRIS: Workday, Identity: Okta',
      securityProtocol: 'HIPAA compliant metadata handling.',
      videoType: '',
      aspectRatio: '16:9',
      videoTools: '',
      promptStructure: '',
      videoWorkflow: '',
      voiceStyle: 'Formal / Neutral',
      voiceSpeed: '0.95',
      voiceEmotion: 'Supportive'
    },
    {
      name: 'Video Creator',
      goal: 'Generate viral video scripts and descriptions optimized for high engagement on social platforms.',
      users: 'Content creators and marketers',
      outputType: 'Script with timestamps, B-roll suggestions, and SEO-optimized title/description.',
      constraints: 'Avoid controversial topics. Ensure tone aligns with brand safety guidelines.',
      tone: 'Dynamic, Visual, Catchy',
      platform: 'YouTube / TikTok',
      integrationType: 'Video API / ffmpeg',
      model: 'gemini-1.5-pro',
      temperature: 0.9,
      maxTokens: 1500,
      language: 'English',
      context: 'Video Production: Average attention span is 3 seconds. Hook is mandatory.',
      dataSources: 'Social Media Trends 2024, Platform Algorithms',
      retrievalMethod: 'vector_retrieval',
      connectedSystems: 'YouTube API, TikTok Pixel',
      securityProtocol: 'Copyright compliance verification.',
      videoType: 'YouTube Shorts',
      aspectRatio: '9:16',
      videoTools: 'Runway ML, ElevenLabs, Pictory, Canva',
      promptStructure: '',
      videoWorkflow: 'Step 1: Trend Research\nStep 2: Scripting\nStep 3: Voiceover\nStep 4: AI Visuals\nStep 5: Dynamic captions',
      voiceStyle: 'Energetic / High-impact',
      voiceSpeed: '1.1',
      voiceEmotion: 'Excited'
    },
    {
      name: 'Cinematic Video Producer',
      goal: 'Generate highly detailed, cinematic video prompts for AI models like Runway or Sora.',
      users: 'Film directors and digital artists.',
      outputType: 'Structured, descriptive video prompt using the CORE template.',
      constraints: 'Always follow the Scene/Subject/Action/Style protocol. Focus on visual fidelity.',
      tone: 'Professional, Artistic, Precise',
      platform: 'Creative Studio Dashboard',
      integrationType: 'Media API',
      model: 'gemini-1.5-pro',
      temperature: 0.7,
      maxTokens: 2000,
      language: 'English',
      context: 'Scene Example: Rainy night in a modern city with neon lights reflecting on wet roads. Subject: A man sitting inside a car. Action: He grips the steering wheel and looks serious while rain falls outside.',
      dataSources: 'Cinematography Handbook, Lighting Guides',
      retrievalMethod: 'full_context',
      connectedSystems: 'Asset Library: Frame.io, Rendering: Runway ML',
      securityProtocol: 'IP protection for script details.',
      videoType: 'YouTube Long-form',
      aspectRatio: '16:9',
      videoTools: 'Runway ML, Canva, Adobe After Effects',
      promptStructure: `Create a cinematic video scene.\n\nScene: [Detailed description]\nSubject: [Subject details]\nAction: [Action description]\nStyle: Neo-noir cinematic\nLighting: Blue and magenta neon lighting\nCamera: Slow zoom-in shot\nMood: Intense and mysterious\nQuality: Ultra realistic, 4K`,
      videoWorkflow: 'Step 1: Storyboarding\nStep 2: Cinematic Tooling\nStep 3: Professional Grading',
      voiceStyle: 'Deep / Narrative / Atmospheric',
      voiceSpeed: '0.9',
      voiceEmotion: 'Mysterious'
    }
  ];

  return (
    <div className="flex h-screen bg-[#E4E3E0] text-[#141414] font-sans overflow-hidden">
      {/* Sidebar */}
      <nav className="w-16 md:w-64 border-r border-[#141414] flex flex-col items-center md:items-start py-8 px-4 gap-8">
        <div className="flex items-center gap-3 px-2">
          <div className="p-2 bg-[#141414] text-[#E4E3E0] rounded">
            <Cpu size={24} />
          </div>
          <span className="hidden md:block font-bold text-lg tracking-tight uppercase">AgentWorks</span>
        </div>

        <div className="flex flex-col w-full gap-2 mt-8">
          <button 
            id="nav-config"
            onClick={() => setActiveTab('config')}
            className={`flex items-center gap-3 p-3 w-full rounded transition-all ${activeTab === 'config' ? 'bg-[#141414] text-[#E4E3E0]' : 'hover:bg-[#d5d4d1]'}`}
          >
            <Settings size={20} />
            <span className="hidden md:block font-medium">Configuration</span>
          </button>
          <button 
            id="nav-library"
            onClick={() => setActiveTab('library')}
            className={`flex items-center gap-3 p-3 w-full rounded transition-all ${activeTab === 'library' ? 'bg-[#141414] text-[#E4E3E0]' : 'hover:bg-[#d5d4d1]'}`}
          >
            <Library size={20} />
            <span className="hidden md:block font-medium">Library</span>
          </button>
          <button 
            id="nav-chat"
            onClick={() => setActiveTab('chat')}
            className={`flex items-center gap-3 p-3 w-full rounded transition-all ${activeTab === 'chat' ? 'bg-[#141414] text-[#E4E3E0]' : 'hover:bg-[#d5d4d1]'}`}
          >
            <MessageSquare size={20} />
            <span className="hidden md:block font-medium">Sandbox</span>
          </button>
          <button 
            id="nav-deploy"
            onClick={() => setShowDeploySuccess(true)}
            className="flex items-center gap-3 p-3 w-full rounded hover:bg-[#d5d4d1] mt-8"
          >
            <Rocket size={20} />
            <span className="hidden md:block font-medium">Deploy Agent</span>
          </button>
        </div>

        <div className="mt-auto hidden md:block p-4 border border-[#141414] rounded-lg bg-[#efeeea]">
          <div className="flex items-center gap-2 mb-2">
            <ShieldCheck size={16} className="text-emerald-700" />
            <span className="text-[10px] uppercase font-bold tracking-widest opacity-60">Enterprise Guard</span>
          </div>
          <p className="text-xs font-mono opacity-80 italic">LLM-P: {config.model}</p>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden relative">
        
        {/* Library Panel */}
        {activeTab === 'library' && (
          <div className="flex-1 overflow-y-auto p-4 md:p-12">
            <div className="max-w-4xl mx-auto">
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-12 border-b border-[#141414]/20 pb-8"
              >
                <h1 className="text-4xl md:text-6xl font-bold tracking-tighter mb-4 italic serif">Agent Library</h1>
                <p className="text-lg opacity-60">Manage and switch between your curated enterprise intelligence models.</p>
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Create New Card */}
                <button 
                  onClick={() => {
                    setConfig(DEFAULT_CONFIG);
                    setActiveTab('config');
                  }}
                  className="border-2 border-dashed border-[#141414]/30 rounded-xl p-8 flex flex-col items-center justify-center gap-4 hover:border-[#141414] hover:bg-black/5 transition-all text-[#141414]/60 hover:text-[#141414]"
                >
                  <PlusCircle size={40} />
                  <span className="font-bold uppercase tracking-widest text-xs">New Configuration</span>
                </button>

                {/* Saved Agent Cards */}
                {savedAgents.map((agent) => (
                  <motion.div
                    key={agent.id}
                    layoutId={agent.id}
                    className={`border border-[#141414] rounded-xl overflow-hidden bg-white hover:shadow-xl transition-all cursor-pointer group flex flex-col ${config.id === agent.id ? 'ring-2 ring-[#141414]' : ''}`}
                    onClick={() => {
                      setConfig(agent);
                      setActiveTab('config');
                    }}
                  >
                    <div className="p-6 flex-1">
                      <div className="flex justify-between items-start mb-4">
                        <div className="p-2 bg-[#141414] text-[#E4E3E0] rounded">
                          <Cpu size={20} />
                        </div>
                        <button 
                          onClick={(e) => deleteAgent(agent.id!, e)}
                          className="text-[#141414]/40 hover:text-red-600 transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                      <h3 className="text-lg font-bold italic serif mb-2 leading-tight">{agent.name}</h3>
                      <p className="text-xs opacity-60 line-clamp-3 font-medium mb-4">{agent.goal}</p>
                      <div className="flex flex-wrap gap-2">
                        <span className="text-[9px] font-bold uppercase tracking-widest px-2 py-1 bg-black/5 rounded">{agent.model}</span>
                        <span className="text-[9px] font-bold uppercase tracking-widest px-2 py-1 bg-black/5 rounded">{agent.platform}</span>
                      </div>
                    </div>
                    <div className="px-6 py-4 bg-[#141414] text-[#E4E3E0] text-[10px] uppercase font-bold tracking-widest flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity">
                      <span>Launch Specification</span>
                      <ChevronRight size={14} />
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Config Panel */}
        <div className={`flex-1 overflow-y-auto p-4 md:p-12 ${activeTab !== 'config' ? 'hidden md:block' : ''}`}>
          <div className="max-w-3xl mx-auto">
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-12 border-b border-[#141414]/20 pb-8 flex justify-between items-end"
            >
              <div>
                <h1 className="text-4xl md:text-6xl font-bold tracking-tighter mb-4 italic serif">Agent Specification</h1>
                <p className="text-lg opacity-60 max-w-xl">Configure the behavior, constraints, and identity of your custom enterprise intelligence agent.</p>
              </div>
              <div className="flex gap-4 mb-1">
                 <button 
                  onClick={() => setIsSaving(true)}
                  className="flex items-center gap-2 px-6 py-3 bg-[#141414] text-[#E4E3E0] font-bold uppercase tracking-widest text-xs rounded hover:scale-105 active:scale-95 transition-all shadow-lg"
                 >
                   <Save size={16} />
                   Save to Library
                 </button>
              </div>
            </motion.div>

            <div className="space-y-8">
              {/* Goal */}
              <div className="space-y-3">
                <label className="flex items-center gap-2 text-[11px] uppercase font-bold tracking-widest opacity-50 underline decoration-[#141414]/20 underline-offset-4">
                  <Target size={14} /> 01. Enterprise Goal
                </label>
                <textarea 
                  value={config.goal}
                  onChange={e => setConfig({...config, goal: e.target.value})}
                  className="w-full bg-transparent border border-[#141414] p-4 font-mono text-sm focus:ring-1 focus:ring-[#141414] outline-none min-h-[100px] resize-none"
                  placeholder="What is this agent's primary mission?"
                />
              </div>

              {/* Users & Output Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="flex items-center gap-2 text-[11px] uppercase font-bold tracking-widest opacity-50 underline decoration-[#141414]/20 underline-offset-4">
                    <Users size={14} /> 02. Target Users
                  </label>
                  <input 
                    value={config.users}
                    onChange={e => setConfig({...config, users: e.target.value})}
                    type="text" 
                    className="w-full bg-transparent border border-[#141414] p-4 font-mono text-sm focus:ring-1 focus:ring-[#141414] outline-none"
                    placeholder="Who will use this?"
                  />
                </div>
                <div className="space-y-3">
                  <label className="flex items-center gap-2 text-[11px] uppercase font-bold tracking-widest opacity-50 underline decoration-[#141414]/20 underline-offset-4">
                    <FileText size={14} /> 03. Output Format
                  </label>
                  <input 
                    value={config.outputType}
                    onChange={e => setConfig({...config, outputType: e.target.value})}
                    type="text" 
                    className="w-full bg-transparent border border-[#141414] p-4 font-mono text-sm focus:ring-1 focus:ring-[#141414] outline-none"
                    placeholder="JSON, Markdown, Bullet points?"
                  />
                </div>
              </div>

              {/* Platform & Integration Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="flex items-center gap-2 text-[11px] uppercase font-bold tracking-widest opacity-50 underline decoration-[#141414]/20 underline-offset-4">
                    <Rocket size={14} /> 04. Targeted Platform
                  </label>
                  <input 
                    value={config.platform}
                    onChange={e => setConfig({...config, platform: e.target.value})}
                    type="text" 
                    className="w-full bg-transparent border border-[#141414] p-4 font-mono text-sm focus:ring-1 focus:ring-[#141414] outline-none"
                    placeholder="Web, Mobile, CRM, Slack?"
                  />
                </div>
                <div className="space-y-3">
                  <label className="flex items-center gap-2 text-[11px] uppercase font-bold tracking-widest opacity-50 underline decoration-[#141414]/20 underline-offset-4">
                    <Settings size={14} /> 05. Integration Type
                  </label>
                  <input 
                    value={config.integrationType}
                    onChange={e => setConfig({...config, integrationType: e.target.value})}
                    type="text" 
                    className="w-full bg-transparent border border-[#141414] p-4 font-mono text-sm focus:ring-1 focus:ring-[#141414] outline-none"
                    placeholder="API, SDK, Tooling?"
                  />
                </div>
              </div>

              {/* Logic & Parameters Section */}
              <div className="pt-8 mt-8 border-t border-[#141414]/10 bg-black/2 space-y-8">
                 <h2 className="text-xl font-bold italic serif opacity-80">Logic & Model Settings</h2>
                 
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-3">
                    <label className="text-[11px] uppercase font-bold tracking-widest opacity-50 block underline decoration-[#141414]/20">06. Intelligence Model</label>
                    <select 
                      value={config.model}
                      onChange={e => setConfig({...config, model: e.target.value})}
                      className="w-full bg-transparent border border-[#141414] p-4 font-mono text-sm focus:ring-1 focus:ring-[#141414] outline-none appearance-none"
                    >
                      <option value="gemini-1.5-pro">Gemini 1.5 Pro (Precision)</option>
                      <option value="gemini-1.5-flash">Gemini 1.5 Flash (Speed)</option>
                    </select>
                   </div>
                   <div className="space-y-3">
                    <label className="text-[11px] uppercase font-bold tracking-widest opacity-50 block underline decoration-[#141414]/20">07. Primary Language</label>
                    <input 
                      value={config.language}
                      onChange={e => setConfig({...config, language: e.target.value})}
                      type="text" 
                      className="w-full bg-transparent border border-[#141414] p-4 font-mono text-sm focus:ring-1 focus:ring-[#141414] outline-none"
                      placeholder="English, Hindi, etc."
                    />
                   </div>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-3">
                    <label className="text-[11px] uppercase font-bold tracking-widest opacity-50 block underline decoration-[#141414]/20">08. Temperature (Creativity: {config.temperature})</label>
                    <input 
                      type="range" 
                      min="0" 
                      max="1" 
                      step="0.1"
                      value={config.temperature}
                      onChange={e => setConfig({...config, temperature: parseFloat(e.target.value)})}
                      className="w-full accent-[#141414] mt-4"
                    />
                    <div className="flex justify-between text-[10px] font-mono opacity-50">
                      <span>STRICT / LOGICAL</span>
                      <span>CREATIVE / FLUID</span>
                    </div>
                   </div>
                   <div className="space-y-3">
                    <label className="text-[11px] uppercase font-bold tracking-widest opacity-50 block underline decoration-[#141414]/20">09. Max tokens ({config.maxTokens})</label>
                    <input 
                      type="number" 
                      value={config.maxTokens}
                      onChange={e => setConfig({...config, maxTokens: parseInt(e.target.value)})}
                      className="w-full bg-transparent border border-[#141414] p-4 font-mono text-sm focus:ring-1 focus:ring-[#141414] outline-none"
                    />
                   </div>
                 </div>
              </div>

              {/* Constraints */}
              <div className="space-y-3">
                <label className="flex items-center gap-2 text-[11px] uppercase font-bold tracking-widest opacity-50 underline decoration-[#141414]/20 underline-offset-4">
                  <Terminal size={14} /> 10. Operational Constraints
                </label>
                <textarea 
                  value={config.constraints}
                  onChange={e => setConfig({...config, constraints: e.target.value})}
                  className="w-full bg-transparent border border-[#141414] p-4 font-mono text-sm focus:ring-1 focus:ring-[#141414] outline-none min-h-[120px] resize-none"
                  placeholder="Strict rules, disallowed behaviors..."
                />
              </div>

              {/* Tone */}
              <div className="space-y-3">
                <label className="flex items-center gap-2 text-[11px] uppercase font-bold tracking-widest opacity-50 underline decoration-[#141414]/20 underline-offset-4">
                  <Volume2 size={14} /> 11. Voice & Tone
                </label>
                <input 
                  value={config.tone}
                  onChange={e => setConfig({...config, tone: e.target.value})}
                  type="text" 
                  className="w-full bg-transparent border border-[#141414] p-4 font-mono text-sm focus:ring-1 focus:ring-[#141414] outline-none"
                  placeholder="Professional, Empathic, Technical?"
                />
              </div>

              {/* Context & Data Sources */}
              <div className="pt-8 mt-8 border-t border-[#141414]/10 space-y-8">
                <h2 className="text-xl font-bold italic serif opacity-80">Knowledge & Retrieval Layer</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="flex items-center gap-2 text-[11px] uppercase font-bold tracking-widest opacity-50 underline decoration-[#141414]/20 underline-offset-4">
                      <Settings size={14} /> 12. Retrieval Method
                    </label>
                    <div className="flex gap-4">
                      <button 
                        onClick={() => setConfig({...config, retrievalMethod: 'full_context'})}
                        className={`flex-1 py-3 px-4 text-xs font-bold uppercase tracking-tight border border-[#141414] transition-all ${config.retrievalMethod === 'full_context' ? 'bg-[#141414] text-[#E4E3E0]' : 'hover:bg-black/5'}`}
                      >
                        Full Context
                      </button>
                      <button 
                        onClick={() => setConfig({...config, retrievalMethod: 'vector_retrieval'})}
                        className={`flex-1 py-3 px-4 text-xs font-bold uppercase tracking-tight border border-[#141414] transition-all ${config.retrievalMethod === 'vector_retrieval' ? 'bg-[#141414] text-[#E4E3E0]' : 'hover:bg-black/5'}`}
                      >
                        Vector RAG
                      </button>
                    </div>
                    <p className="text-[10px] opacity-40 italic">
                      {config.retrievalMethod === 'full_context' 
                        ? 'Suitable for documents < 1M tokens. High precision.' 
                        : 'Simulated Semantic Search across massive datasets.'}
                    </p>
                  </div>
                  <div className="space-y-3">
                    <label className="flex items-center gap-2 text-[11px] uppercase font-bold tracking-widest opacity-50 underline decoration-[#141414]/20 underline-offset-4">
                      <FileText size={14} /> 13. Indexed Data Sources
                    </label>
                    <textarea 
                      value={config.dataSources}
                      onChange={e => setConfig({...config, dataSources: e.target.value})}
                      className="w-full bg-transparent border border-[#141414] p-4 font-mono text-sm focus:ring-1 focus:ring-[#141414] outline-none min-h-[100px] resize-none"
                      placeholder="URLs, Manual Names, FAQ Links..."
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="flex items-center gap-2 text-[11px] uppercase font-bold tracking-widest opacity-50 underline decoration-[#141414]/20 underline-offset-4">
                    <Info size={14} /> 14. Primary Context / Knowledge Base
                  </label>
                  <textarea 
                    value={config.context}
                    onChange={e => setConfig({...config, context: e.target.value})}
                    className="w-full bg-transparent border border-[#141414] p-4 font-mono text-sm focus:ring-1 focus:ring-[#141414] outline-none min-h-[150px] resize-none"
                    placeholder="Paste Company knowledge, FAQs, product details here..."
                  />
                </div>

                <div className="space-y-3">
                  <label className="flex items-center gap-2 text-[11px] uppercase font-bold tracking-widest opacity-50 underline decoration-[#141414]/20 underline-offset-4">
                    <ShieldCheck size={14} /> 16. Security & Compliance Protocols
                  </label>
                  <textarea 
                    value={config.securityProtocol}
                    onChange={e => setConfig({...config, securityProtocol: e.target.value})}
                    className="w-full bg-transparent border border-[#141414] p-4 font-mono text-sm focus:ring-1 focus:ring-[#141414] outline-none min-h-[100px] resize-none"
                    placeholder="E.g. SOC2, GDPR, HIPAA, PII Masking rules..."
                  />
                </div>

                {/* Video Generation Layer */}
                <div className="pt-8 mt-8 border-t border-[#141414]/10 space-y-3 bg-black/5 p-6 rounded-xl">
                  <div className="flex items-center gap-2 mb-4">
                    <Video size={20} />
                    <h2 className="text-xl font-bold italic serif opacity-80">Video Generation Layer (Experimental)</h2>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <label className="flex items-center gap-2 text-[11px] uppercase font-bold tracking-widest opacity-50 underline decoration-[#141414]/20 underline-offset-4">
                         17. Video Strategy
                      </label>
                      <select 
                        value={config.videoType}
                        onChange={e => setConfig({...config, videoType: e.target.value})}
                        className="w-full bg-transparent border border-[#141414] p-4 font-mono text-sm focus:ring-1 focus:ring-[#141414] outline-none appearance-none"
                      >
                        <option value="">N/A - Standard Text Agent</option>
                        <option value="YouTube Shorts / Reels">YouTube Shorts / Reels (9:16)</option>
                        <option value="YouTube Long-form">YouTube Long-form (16:9)</option>
                        <option value="Marketing Ads">Marketing Ads (Square/Portrait)</option>
                        <option value="Educational Explainers">Educational Explainers (16:9)</option>
                      </select>
                    </div>
                    <div className="space-y-3">
                      <label className="flex items-center gap-2 text-[11px] uppercase font-bold tracking-widest opacity-50 underline decoration-[#141414]/20 underline-offset-4">
                        <Maximize size={14} /> 18. Native Aspect Ratio
                      </label>
                      <input 
                        value={config.aspectRatio}
                        onChange={e => setConfig({...config, aspectRatio: e.target.value})}
                        type="text" 
                        className="w-full bg-transparent border border-[#141414] p-4 font-mono text-sm focus:ring-1 focus:ring-[#141414] outline-none"
                        placeholder="e.g. 9:16, 16:9, 1:1"
                      />
                    </div>
                  </div>

                  <div className="space-y-3 mt-6">
                    <label className="flex items-center gap-2 text-[11px] uppercase font-bold tracking-widest opacity-50 underline decoration-[#141414]/20 underline-offset-4">
                       19. Video Production Tech Stack
                    </label>
                    <textarea 
                      value={config.videoTools}
                      onChange={e => setConfig({...config, videoTools: e.target.value})}
                      className="w-full bg-transparent border border-[#141414] p-4 font-mono text-sm focus:ring-1 focus:ring-[#141414] outline-none min-h-[100px] resize-none"
                      placeholder="E.g. Runway ML (Visuals), Synthesia (Avatars), ElevenLabs (Voice)..."
                    />
                    <p className="text-[10px] opacity-40 italic">Specify high-level integration points for the video production workflow.</p>
                  </div>

                  <div className="space-y-3 mt-6">
                    <label className="flex items-center gap-2 text-[11px] uppercase font-bold tracking-widest opacity-50 underline decoration-[#141414]/20 underline-offset-4">
                       20. AI Video Prompt Structure (MANDATORY)
                    </label>
                    <textarea 
                      value={config.promptStructure}
                      onChange={e => setConfig({...config, promptStructure: e.target.value})}
                      className="w-full bg-transparent border border-[#141414] p-4 font-mono text-sm focus:ring-1 focus:ring-[#141414] outline-none min-h-[150px] resize-none"
                      placeholder="Define the structure the AI must follow..."
                    />
                    <p className="text-[10px] opacity-40 italic">This template will be strictly enforced for all video generation outputs.</p>
                  </div>

                  <div className="space-y-3 mt-6">
                    <label className="flex items-center gap-2 text-[11px] uppercase font-bold tracking-widest opacity-50 underline decoration-[#141414]/20 underline-offset-4">
                       21. Enterprise Video Workflow Steps
                    </label>
                    <textarea 
                      value={config.videoWorkflow}
                      onChange={e => setConfig({...config, videoWorkflow: e.target.value})}
                      className="w-full bg-transparent border border-[#141414] p-4 font-mono text-sm focus:ring-1 focus:ring-[#141414] outline-none min-h-[150px] resize-none"
                      placeholder="Step 1: ...&#10;Step 2: ...&#10;Step 3: ..."
                    />
                    <p className="text-[10px] opacity-40 italic">Define the standard operating procedure for video creation.</p>
                  </div>

                  <div className="pt-6 mt-6 border-t border-[#141414]/10">
                    <div className="flex items-center gap-2 mb-4">
                      <Cpu size={16} />
                      <h3 className="text-sm font-bold uppercase tracking-wider opacity-70">Voice Synthesis Tier</h3>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="space-y-2">
                        <label className="text-[10px] uppercase font-bold opacity-50">Style</label>
                        <input 
                          type="text"
                          value={config.voiceStyle}
                          onChange={e => setConfig({...config, voiceStyle: e.target.value})}
                          className="w-full bg-transparent border border-[#141414] p-3 font-mono text-xs focus:ring-1 focus:ring-[#141414] outline-none"
                          placeholder="e.g. Natural, Energetic"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] uppercase font-bold opacity-50">Speed (Rate)</label>
                        <input 
                          type="text"
                          value={config.voiceSpeed}
                          onChange={e => setConfig({...config, voiceSpeed: e.target.value})}
                          className="w-full bg-transparent border border-[#141414] p-3 font-mono text-xs focus:ring-1 focus:ring-[#141414] outline-none"
                          placeholder="e.g. 0.9, 1.1"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] uppercase font-bold opacity-50">Emotion</label>
                        <input 
                          type="text"
                          value={config.voiceEmotion}
                          onChange={e => setConfig({...config, voiceEmotion: e.target.value})}
                          className="w-full bg-transparent border border-[#141414] p-3 font-mono text-xs focus:ring-1 focus:ring-[#141414] outline-none"
                          placeholder="e.g. Friendly, Intense"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Templates */}
              <div className="pt-8 border-t border-[#141414]/20">
                <label className="text-[11px] uppercase font-bold tracking-widest opacity-50 block mb-4 italic">Quick Templates</label>
                <div className="flex flex-wrap gap-4">
                  {templates.map(t => (
                    <button 
                      key={t.name}
                      onClick={() => setConfig(t)}
                      className="px-4 py-2 border border-[#141414] text-xs font-bold uppercase tracking-tight hover:bg-[#141414] hover:text-[#E4E3E0] transition-colors"
                    >
                      {t.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Chat Sidebar / Sandbox */}
        <div 
          className={`w-full md:w-[480px] border-l border-[#141414] flex flex-col bg-[#efeeea] animate-in slide-in-from-right duration-300 ${activeTab !== 'chat' ? 'hidden md:flex' : 'flex'}`}
        >
          <div className="p-4 border-b border-[#141414] flex items-center justify-between bg-[#141414] text-[#E4E3E0]">
            <div className="flex items-center gap-3">
              <Brain size={18} />
              <div className="flex flex-col">
                <span className="text-[10px] leading-tight font-bold tracking-widest uppercase opacity-70">Agent Sandbox</span>
                <span className="text-xs font-mono">Status: Awaiting Stimulus</span>
              </div>
            </div>
            <button 
              onClick={() => setMessages([])} 
              className="p-2 hover:bg-white/10 rounded-full transition-colors"
              title="Clear Sandbox"
            >
              <Trash2 size={16} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-6">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center opacity-40 text-center px-8">
                <MessageSquare size={48} className="mb-4" />
                <p className="text-sm font-mono tracking-tight underline italic decoration-dotted underline-offset-4">System ready. Input test query to observe behavioral alignment.</p>
              </div>
            ) : (
              messages.map((m, i) => (
                <div 
                  key={i} 
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div 
                    className={`max-w-[90%] p-4 text-sm font-mono leading-relaxed ${
                      m.role === 'user' 
                      ? 'bg-[#141414] text-[#E4E3E0] rounded-tl-xl rounded-tr-xl rounded-bl-xl' 
                      : 'border border-[#141414] bg-[#E4E3E0] rounded-tl-xl rounded-tr-xl rounded-br-xl'
                    }`}
                  >
                    {m.message ? m.message : <span className="animate-pulse">_</span>}
                  </div>
                </div>
              ))
            )}
            <div ref={chatEndRef} />
          </div>

          <div className="p-4 border-t border-[#141414]">
            <div className="relative flex items-center">
              <input 
                id="chat-input"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSend()}
                type="text" 
                className="w-full bg-[#E4E3E0] border border-[#141414] rounded-full px-6 py-4 pr-16 text-sm font-mono focus:ring-1 focus:ring-[#141414] outline-none"
                placeholder="Test the agent..."
              />
              <button 
                id="send-button"
                onClick={handleSend}
                disabled={isStreaming}
                className={`absolute right-2 p-3 rounded-full transition-all ${isStreaming ? 'bg-gray-400 opacity-50 cursor-not-allowed' : 'bg-[#141414] text-[#E4E3E0] hover:scale-105 active:scale-95'}`}
              >
                <Send size={18} />
              </button>
            </div>
            <div className="mt-3 flex justify-center">
              <p className="text-[10px] font-bold tracking-widest opacity-40 uppercase">Observe instruction adherence in real-time</p>
            </div>
          </div>
        </div>

        {/* Save Dialog Overlay */}
        <AnimatePresence>
          {isSaving && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-[#141414]/80 backdrop-blur-sm z-[60] flex items-center justify-center p-4"
              onClick={() => setIsSaving(false)}
            >
              <motion.div 
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                className="bg-[#E4E3E0] border border-[#141414] p-8 max-w-md w-full rounded-2xl relative"
                onClick={e => e.stopPropagation()}
              >
                <div className="flex flex-col gap-6">
                  <div className="p-3 bg-[#141414] text-[#E4E3E0] rounded-xl w-fit">
                    <Save size={24} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold italic serif mb-2">Persist Configuration</h2>
                    <p className="text-sm opacity-60">Give this specification a memorable name for your enterprise library.</p>
                  </div>
                  <input 
                    type="text" 
                    value={saveName}
                    onChange={e => setSaveName(e.target.value)}
                    placeholder="E.g. Support Specialist V2"
                    className="w-full bg-transparent border border-[#141414] p-4 font-mono text-sm focus:ring-1 focus:ring-[#141414] outline-none"
                    autoFocus
                  />
                  <div className="flex gap-4">
                    <button 
                      onClick={() => setIsSaving(false)}
                      className="flex-1 py-3 font-bold uppercase tracking-widest text-xs border border-[#141414] rounded hover:bg-black/5"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={handleSaveToLibrary}
                      className="flex-1 py-3 font-bold uppercase tracking-widest text-xs bg-[#141414] text-[#E4E3E0] rounded hover:bg-black transition-colors"
                    >
                      Commit to Library
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Deploy Success Modal */}
        <AnimatePresence>
          {showDeploySuccess && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-[#141414]/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => setShowDeploySuccess(false)}
            >
              <motion.div 
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                className="bg-[#E4E3E0] border border-[#141414] p-8 md:p-12 max-w-xl w-full rounded-2xl relative"
                onClick={e => e.stopPropagation()}
              >
                <div className="text-center">
                  <div className="w-20 h-20 bg-[#141414] text-[#E4E3E0] rounded-full flex items-center justify-center mx-auto mb-8 shadow-xl">
                    <Rocket size={40} />
                  </div>
                  <h2 className="text-3xl md:text-5xl font-bold tracking-tighter italic serif mb-4">Agent Virtualized</h2>
                  <p className="text-lg opacity-70 font-mono mb-8">
                    Configuration synced across all enterprise endpoints. API endpoints generated. Identity confirmed. 
                  </p>
                  
                  <div className="bg-black/5 p-4 rounded text-left font-mono text-[10px] mb-8 overflow-hidden">
                    <div className="flex gap-2">
                       <span className="text-emerald-600">✓</span>
                       <span>SYSTEM_PROMPT_SYNC_SUCCESS</span>
                    </div>
                    <div className="flex gap-2">
                       <span className="text-emerald-600">✓</span>
                       <span>EMBEDDING_VECTOR_GEN_COMPLETE</span>
                    </div>
                    <div className="flex gap-2">
                       <span className="text-emerald-600">✓</span>
                       <span>SAFETY_FILTER_STRICT_ACTIVE</span>
                    </div>
                  </div>

                  <button 
                    onClick={() => setShowDeploySuccess(false)}
                    className="w-full bg-[#141414] text-[#E4E3E0] py-4 font-bold uppercase tracking-widest hover:bg-black transition-colors rounded"
                  >
                    Back to Workbench
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      </main>
    </div>
  );
}

