import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { 
  Sparkles, Database, Shield, Zap, Code2, BarChart3, 
  MessageSquare, Workflow, CreditCard, Send, Webhook,
  Check, ArrowRight, Menu, X, Lock, Users,
  FileCode, Layers, Mail, Bell, LogOut, User
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { useAuth } from './lib/auth-context';
import { aiApi } from './lib/api';

gsap.registerPlugin(ScrollTrigger);

function App() {
  const { user, isAuthenticated, isLoading, login, register, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [showAuthDialog, setShowAuthDialog] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('signup');
  const [authForm, setAuthForm] = useState({ email: '', password: '', name: '' });
  const [authError, setAuthError] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  
  const heroRef = useRef<HTMLDivElement>(null);
  const builderRef = useRef<HTMLDivElement>(null);
  const capabilitiesRef = useRef<HTMLDivElement>(null);
  const agentRef = useRef<HTMLDivElement>(null);
  const dataRef = useRef<HTMLDivElement>(null);
  const automationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Hero entrance animation
      const heroTl = gsap.timeline({ delay: 0.2 });
      heroTl.fromTo('.hero-eyebrow', 
        { y: -12, opacity: 0 }, 
        { y: 0, opacity: 1, duration: 0.6, ease: 'power2.out' }
      )
      .fromTo('.hero-word', 
        { y: 26, opacity: 0 }, 
        { y: 0, opacity: 1, duration: 0.5, stagger: 0.04, ease: 'power2.out' }, 
        '-=0.3'
      )
      .fromTo('.hero-sub', 
        { y: 14, opacity: 0 }, 
        { y: 0, opacity: 1, duration: 0.5, ease: 'power2.out' }, 
        '-=0.2'
      )
      .fromTo('.hero-input', 
        { y: 18, scale: 0.96, opacity: 0 }, 
        { y: 0, scale: 1, opacity: 1, duration: 0.6, ease: 'power2.out' }, 
        '-=0.3'
      )
      .fromTo('.hero-chip', 
        { scale: 0.92, opacity: 0 }, 
        { scale: 1, opacity: 1, duration: 0.4, stagger: 0.06, ease: 'power2.out' }, 
        '-=0.3'
      );

      // Hero scroll exit animation
      ScrollTrigger.create({
        trigger: heroRef.current,
        start: 'top top',
        end: '+=130%',
        pin: true,
        scrub: 0.6,
        onUpdate: (self) => {
          const progress = self.progress;
          if (progress > 0.7) {
            const exitProgress = (progress - 0.7) / 0.3;
            gsap.set('.hero-headline', { y: -22 * exitProgress + 'vh', opacity: 1 - exitProgress * 0.75 });
            gsap.set('.hero-input', { y: 18 * exitProgress + 'vh', scale: 1 - exitProgress * 0.04, opacity: 1 - exitProgress * 0.65 });
          }
        }
      });

      // Builder Preview Section
      ScrollTrigger.create({
        trigger: builderRef.current,
        start: 'top top',
        end: '+=140%',
        pin: true,
        scrub: 0.7,
        onUpdate: (self) => {
          const progress = self.progress;
          const chatPanel = document.querySelector('.builder-chat');
          const previewPanel = document.querySelector('.builder-preview');
          
          if (progress <= 0.3) {
            const enterProgress = progress / 0.3;
            gsap.set(chatPanel, { x: -55 * (1 - enterProgress) + 'vw', opacity: enterProgress });
            gsap.set(previewPanel, { x: 55 * (1 - enterProgress) + 'vw', opacity: enterProgress });
          } else if (progress > 0.7) {
            const exitProgress = (progress - 0.7) / 0.3;
            gsap.set(chatPanel, { x: -18 * exitProgress + 'vw', opacity: 1 - exitProgress * 0.65 });
            gsap.set(previewPanel, { x: 18 * exitProgress + 'vw', opacity: 1 - exitProgress * 0.65 });
          } else {
            gsap.set(chatPanel, { x: 0, opacity: 1 });
            gsap.set(previewPanel, { x: 0, opacity: 1 });
          }
        }
      });

      // Capabilities Section
      gsap.fromTo('.capability-card',
        { y: 40, opacity: 0, scale: 0.98 },
        {
          y: 0, opacity: 1, scale: 1,
          duration: 0.6, stagger: 0.1,
          scrollTrigger: {
            trigger: capabilitiesRef.current,
            start: 'top 80%',
            end: 'top 40%',
            scrub: true
          }
        }
      );

      // Agent Chat Section
      ScrollTrigger.create({
        trigger: agentRef.current,
        start: 'top top',
        end: '+=130%',
        pin: true,
        scrub: 0.6,
        onUpdate: (self) => {
          const progress = self.progress;
          const chatPanel = document.querySelector('.agent-chat-panel');
          const leftTool = document.querySelector('.agent-left-tool');
          const rightTool = document.querySelector('.agent-right-tool');
          
          if (progress <= 0.3) {
            const enterProgress = progress / 0.3;
            gsap.set(chatPanel, { y: 80 * (1 - enterProgress) + 'vh', scale: 0.96 + 0.04 * enterProgress, opacity: enterProgress });
            gsap.set(leftTool, { x: -30 * (1 - Math.min(enterProgress * 1.5, 1)) + 'vw', opacity: Math.min(enterProgress * 1.5, 1) });
            gsap.set(rightTool, { x: 30 * (1 - Math.min(enterProgress * 1.2, 1)) + 'vw', opacity: Math.min(enterProgress * 1.2, 1) });
          } else if (progress > 0.7) {
            const exitProgress = (progress - 0.7) / 0.3;
            gsap.set(chatPanel, { y: -18 * exitProgress + 'vh', opacity: 1 - exitProgress * 0.65 });
            gsap.set(leftTool, { x: -20 * exitProgress + 'vw', opacity: 1 - exitProgress * 0.7 });
            gsap.set(rightTool, { x: 20 * exitProgress + 'vw', opacity: 1 - exitProgress * 0.7 });
          }
        }
      });

      // Data & Integrations Section
      ScrollTrigger.create({
        trigger: dataRef.current,
        start: 'top top',
        end: '+=140%',
        pin: true,
        scrub: 0.7,
        onUpdate: (self) => {
          const progress = self.progress;
          const tablePanel = document.querySelector('.data-table');
          const integrations = document.querySelector('.data-integrations');
          
          if (progress <= 0.3) {
            const enterProgress = progress / 0.3;
            gsap.set(tablePanel, { x: -60 * (1 - enterProgress) + 'vw', opacity: enterProgress });
            gsap.set(integrations, { x: 60 * (1 - enterProgress) + 'vw', opacity: enterProgress });
          } else if (progress > 0.7) {
            const exitProgress = (progress - 0.7) / 0.3;
            gsap.set(tablePanel, { x: -14 * exitProgress + 'vw', opacity: 1 - exitProgress * 0.65 });
            gsap.set(integrations, { x: 14 * exitProgress + 'vw', opacity: 1 - exitProgress * 0.65 });
          } else {
            gsap.set(tablePanel, { x: 0, opacity: 1 });
            gsap.set(integrations, { x: 0, opacity: 1 });
          }
        }
      });

      // Automation Section
      ScrollTrigger.create({
        trigger: automationRef.current,
        start: 'top top',
        end: '+=130%',
        pin: true,
        scrub: 0.6,
        onUpdate: (self) => {
          const progress = self.progress;
          const autoCard = document.querySelector('.automation-card');
          const autoInfo = document.querySelector('.automation-info');
          
          if (progress <= 0.3) {
            const enterProgress = progress / 0.3;
            gsap.set(autoCard, { x: -60 * (1 - enterProgress) + 'vw', opacity: enterProgress });
            gsap.set(autoInfo, { x: 60 * (1 - enterProgress) + 'vw', opacity: enterProgress });
          } else if (progress > 0.7) {
            const exitProgress = (progress - 0.7) / 0.3;
            gsap.set(autoCard, { y: 16 * exitProgress + 'vh', opacity: 1 - exitProgress * 0.65 });
            gsap.set(autoInfo, { y: -12 * exitProgress + 'vh', opacity: 1 - exitProgress * 0.65 });
          } else {
            gsap.set(autoCard, { x: 0, y: 0, opacity: 1 });
            gsap.set(autoInfo, { x: 0, y: 0, opacity: 1 });
          }
        }
      });

    });

    return () => ctx.revert();
  }, []);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    
    if (!isAuthenticated) {
      setShowAuthDialog(true);
      setAuthMode('signup');
      return;
    }
    
    setIsGenerating(true);
    setAuthError('');
    
    try {
      const response = await aiApi.generate(prompt);
      alert(`App "${response.app.name}" generated successfully! Check console for details.`);
      console.log('Generated app:', response.app);
    } catch (error: any) {
      setAuthError(error.message || 'Failed to generate app');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    
    try {
      if (authMode === 'login') {
        await login(authForm.email, authForm.password);
      } else {
        await register(authForm.email, authForm.password, authForm.name);
      }
      setShowAuthDialog(false);
      setAuthForm({ email: '', password: '', name: '' });
    } catch (error: any) {
      setAuthError(error.message);
    }
  };

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setIsMenuOpen(false);
  };

  return (
    <div className="relative min-h-screen bg-[#070A12]">
      <div className="noise-overlay" />
      
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 px-6 lg:px-10 py-4">
        <div className="glass-panel px-6 py-3 flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-[#39FF14]" />
            <span className="text-xl font-semibold text-[#F4F6FF]">Pakrate</span>
          </div>
          
          <div className="hidden md:flex items-center gap-8">
            <button onClick={() => scrollToSection('capabilities')} className="text-sm text-[#A7B1C8] hover:text-[#F4F6FF] transition-colors">Product</button>
            <button onClick={() => scrollToSection('usecases')} className="text-sm text-[#A7B1C8] hover:text-[#F4F6FF] transition-colors">Solutions</button>
            <button onClick={() => scrollToSection('pricing')} className="text-sm text-[#A7B1C8] hover:text-[#F4F6FF] transition-colors">Pricing</button>
            <button onClick={() => scrollToSection('faq')} className="text-sm text-[#A7B1C8] hover:text-[#F4F6FF] transition-colors">Docs</button>
            {user?.isAdmin && (
              <button onClick={() => window.location.href = '/admin'} className="text-sm text-[#39FF14] hover:text-[#39FF14]/80 transition-colors">Admin</button>
            )}
          </div>
          
          <div className="flex items-center gap-4">
            {isLoading ? (
              <div className="w-6 h-6 border-2 border-[#39FF14] border-t-transparent rounded-full animate-spin" />
            ) : isAuthenticated ? (
              <>
                <span className="hidden sm:block text-sm text-[#A7B1C8]">
                  {user?.name}
                </span>
                <div className="relative group">
                  <button className="w-8 h-8 rounded-full bg-[#39FF14]/20 flex items-center justify-center">
                    <User className="w-4 h-4 text-[#39FF14]" />
                  </button>
                  <div className="absolute right-0 top-full mt-2 w-48 glass-panel py-2 hidden group-hover:block z-50">
                    <div className="px-4 py-2 border-b border-white/[0.08]">
                      <p className="text-sm text-[#F4F6FF]">{user?.name}</p>
                      <p className="text-xs text-[#A7B1C8]">{user?.email}</p>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-xs bg-[#39FF14]/10 text-[#39FF14]">
                        {user?.plan}
                      </span>
                    </div>
                    <button 
                      onClick={logout}
                      className="w-full px-4 py-2 text-left text-sm text-[#A7B1C8] hover:text-[#F4F6FF] hover:bg-white/[0.04] flex items-center gap-2"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign out
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <button 
                  onClick={() => { setShowAuthDialog(true); setAuthMode('login'); setAuthError(''); }}
                  className="hidden sm:block text-sm text-[#A7B1C8] hover:text-[#F4F6FF] transition-colors"
                >
                  Sign in
                </button>
                <button 
                  onClick={() => { setShowAuthDialog(true); setAuthMode('signup'); setAuthError(''); }}
                  className="btn-primary text-sm"
                >
                  Start building
                </button>
              </>
            )}
            <button 
              className="md:hidden text-[#F4F6FF]"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
        
        {isMenuOpen && (
          <div className="md:hidden glass-panel mt-2 p-4 max-w-7xl mx-auto">
            <div className="flex flex-col gap-4">
              <button onClick={() => scrollToSection('capabilities')} className="text-left text-[#A7B1C8] hover:text-[#F4F6FF]">Product</button>
              <button onClick={() => scrollToSection('usecases')} className="text-left text-[#A7B1C8] hover:text-[#F4F6FF]">Solutions</button>
              <button onClick={() => scrollToSection('pricing')} className="text-left text-[#A7B1C8] hover:text-[#F4F6FF]">Pricing</button>
              <button onClick={() => scrollToSection('faq')} className="text-left text-[#A7B1C8] hover:text-[#F4F6FF]">Docs</button>
            </div>
          </div>
        )}
      </nav>

      {/* Section 1: Hero */}
      <section ref={heroRef} className="relative h-screen w-full flex items-center justify-center gradient-bg" style={{ zIndex: 10 }}>
        <div className="w-full max-w-4xl mx-auto px-6 text-center pt-20">
          <p className="hero-eyebrow eyebrow mb-6 opacity-0">AI App Builder</p>
          
          <h1 className="hero-headline section-heading mb-6">
            <span className="hero-word inline-block opacity-0">Turn</span>{' '}
            <span className="hero-word inline-block opacity-0">ideas</span>{' '}
            <span className="hero-word inline-block opacity-0">into</span>{' '}
            <span className="hero-word inline-block opacity-0">apps—</span>
            <br />
            <span className="hero-word inline-block neon-text opacity-0">just</span>{' '}
            <span className="hero-word inline-block neon-text opacity-0">by</span>{' '}
            <span className="hero-word inline-block neon-text opacity-0">describing</span>{' '}
            <span className="hero-word inline-block neon-text opacity-0">them.</span>
          </h1>
          
          <p className="hero-sub section-subheading mb-10 max-w-2xl mx-auto opacity-0">
            Pakrate generates the UI, database, and logic. You refine in chat.
          </p>
          
          <div className="hero-input glass-panel p-2 flex items-center gap-3 max-w-3xl mx-auto opacity-0">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
              placeholder="Describe the app you want to build..."
              className="flex-1 bg-transparent px-4 py-3 text-[#F4F6FF] placeholder:text-[#A7B1C8]/60 outline-none text-base"
            />
            <button 
              onClick={handleGenerate} 
              className="btn-primary flex items-center gap-2"
              disabled={isGenerating}
            >
              {isGenerating ? (
                <span className="w-4 h-4 border-2 border-[#070A12] border-t-transparent rounded-full animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              {isGenerating ? 'Generating...' : 'Generate'}
            </button>
          </div>
          
          <p className="hero-sub text-sm text-[#A7B1C8]/60 mt-3 opacity-0">Press Enter to generate</p>
          
          <div className="flex flex-wrap justify-center gap-3 mt-8">
            {['CRM', 'Booking system', 'Dashboard', 'Landing page'].map((chip) => (
              <button
                key={chip}
                onClick={() => setPrompt(`Build a ${chip.toLowerCase()}`)}
                className="hero-chip glass-card px-4 py-2 text-sm text-[#A7B1C8] hover:text-[#F4F6FF] hover:border-[#39FF14]/30 transition-all opacity-0"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Section 2: Live Builder Preview */}
      <section ref={builderRef} className="relative h-screen w-full flex items-center justify-center bg-[#070A12]" style={{ zIndex: 20 }}>
        <div className="w-full px-6 lg:px-12 flex gap-6 h-[72vh]">
          {/* Chat Panel */}
          <div className="builder-chat glass-panel flex-1 max-w-[34vw] flex flex-col opacity-0">
            <div className="p-4 border-b border-white/[0.08]">
              <p className="eyebrow text-[10px]">Live Preview</p>
            </div>
            <div className="flex-1 p-4 overflow-y-auto space-y-4">
              <div className="chat-bubble-user">
                <p className="text-sm text-[#F4F6FF]">Build a client portal with login and a projects table.</p>
              </div>
              <div className="chat-bubble-agent">
                <p className="text-sm text-[#F4F6FF]">Creating pages… setting up auth… adding a Projects collection.</p>
              </div>
              <div className="chat-bubble-agent">
                <p className="text-sm text-[#F4F6FF]">Done. You can now invite users and manage projects.</p>
              </div>
              <div className="flex items-center gap-2 ml-4">
                <div className="typing-dot" />
                <div className="typing-dot" />
                <div className="typing-dot" />
              </div>
            </div>
          </div>
          
          {/* Preview Panel */}
          <div className="builder-preview glass-panel flex-[1.5] flex flex-col opacity-0">
            <div className="p-4 border-b border-white/[0.08] flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-[#F4F6FF]">Client Portal</h3>
                <p className="text-xs text-[#A7B1C8]">Projects · Team · Settings</p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs bg-[#39FF14]/10 text-[#39FF14] border border-[#39FF14]/20">
                Ready
              </span>
            </div>
            <div className="flex-1 p-6">
              <div className="flex gap-4 mb-6">
                <button className="px-4 py-2 rounded-lg bg-[#39FF14]/10 text-[#39FF14] text-sm">Projects</button>
                <button className="px-4 py-2 rounded-lg text-[#A7B1C8] text-sm hover:text-[#F4F6FF]">Team</button>
                <button className="px-4 py-2 rounded-lg text-[#A7B1C8] text-sm hover:text-[#F4F6FF]">Settings</button>
              </div>
              <div className="glass-card overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-white/[0.04]">
                    <tr>
                      <th className="px-4 py-3 text-left text-[#A7B1C8]">Project</th>
                      <th className="px-4 py-3 text-left text-[#A7B1C8]">Status</th>
                      <th className="px-4 py-3 text-left text-[#A7B1C8]">Due Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {['Website Redesign', 'Mobile App', 'API Integration'].map((project, i) => (
                      <tr key={i} className="border-t border-white/[0.04]">
                        <td className="px-4 py-3 text-[#F4F6FF]">{project}</td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-1 rounded-full text-xs bg-[#39FF14]/10 text-[#39FF14]">Active</span>
                        </td>
                        <td className="px-4 py-3 text-[#A7B1C8]">Dec {15 + i}, 2025</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Capabilities Grid */}
      <section id="capabilities" ref={capabilitiesRef} className="relative py-24 bg-[#070A12]" style={{ zIndex: 30 }}>
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="mb-12">
            <p className="eyebrow mb-4">Capabilities</p>
            <h2 className="section-heading mb-4">A full stack—generated for you.</h2>
            <p className="section-subheading max-w-xl">From the interface to the database to integrations.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              { icon: Sparkles, title: 'AI Generation', desc: 'Describe features; Pakrate builds pages, components, and schema.' },
              { icon: Database, title: 'Databases & Auth', desc: 'Users, roles, and collections—ready out of the box.' },
              { icon: Zap, title: 'Integrations', desc: 'Connect Stripe, Slack, SendGrid, webhooks, and more.' },
              { icon: Workflow, title: 'Automations', desc: 'Trigger actions, send notifications, schedule jobs.' },
              { icon: Code2, title: 'Code Export', desc: 'Download clean code or deploy instantly.' },
              { icon: BarChart3, title: 'Analytics', desc: 'Track events, funnels, and user activity.' },
            ].map((cap, i) => (
              <div key={i} className="capability-card glass-card p-6 hover:-translate-y-1 transition-transform cursor-pointer group">
                <cap.icon className="w-8 h-8 text-[#39FF14] mb-4" />
                <h3 className="text-lg font-semibold text-[#F4F6FF] mb-2">{cap.title}</h3>
                <p className="text-sm text-[#A7B1C8] mb-4">{cap.desc}</p>
                <ArrowRight className="w-5 h-5 text-[#39FF14] opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4: Agent Chat Deep-Dive */}
      <section ref={agentRef} className="relative h-screen w-full flex items-center justify-center bg-[#070A12]" style={{ zIndex: 40 }}>
        <div className="agent-left-tool absolute left-[6vw] top-[26vh] w-[220px] glass-card p-4 opacity-0">
          <div className="flex items-center gap-2 mb-2">
            <Layers className="w-5 h-5 text-[#39FF14]" />
            <span className="text-sm font-medium text-[#F4F6FF]">Auto-layout</span>
          </div>
          <p className="text-xs text-[#A7B1C8]">Responsive by default</p>
        </div>
        
        <div className="agent-chat-panel glass-panel w-[min(980px,88vw)] h-[74vh] flex flex-col opacity-0">
          <div className="p-4 border-b border-white/[0.08]">
            <p className="eyebrow text-[10px]">Agent Chat</p>
          </div>
          <div className="flex-1 p-6 overflow-y-auto space-y-4">
            <div className="chat-bubble-user">
              <p className="text-sm text-[#F4F6FF]">Add a booking calendar and email confirmations.</p>
            </div>
            <div className="chat-bubble-agent">
              <p className="text-sm text-[#F4F6FF]">Adding Calendar component… connecting SendGrid… done.</p>
            </div>
            <div className="chat-bubble-agent">
              <p className="text-sm text-[#F4F6FF]">You can now set availability and send branded emails.</p>
            </div>
          </div>
        </div>
        
        <div className="agent-right-tool absolute right-[6vw] top-[54vh] w-[220px] glass-card p-4 opacity-0">
          <div className="flex items-center gap-2 mb-2">
            <FileCode className="w-5 h-5 text-[#39FF14]" />
            <span className="text-sm font-medium text-[#F4F6FF]">Version history</span>
          </div>
          <p className="text-xs text-[#A7B1C8]">One-click rollback</p>
        </div>
      </section>

      {/* Section 5: Data & Integrations */}
      <section ref={dataRef} className="relative h-screen w-full flex items-center justify-center bg-[#070A12]" style={{ zIndex: 50 }}>
        <div className="w-full px-6 lg:px-12 flex gap-6 h-[68vh]">
          {/* Table Panel */}
          <div className="data-table glass-panel flex-1 flex flex-col opacity-0">
            <div className="p-4 border-b border-white/[0.08]">
              <h3 className="text-lg font-semibold text-[#F4F6FF]">Orders</h3>
            </div>
            <div className="flex-1 p-4">
              <div className="glass-card overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-white/[0.04]">
                    <tr>
                      <th className="px-4 py-3 text-left text-[#A7B1C8]">Order ID</th>
                      <th className="px-4 py-3 text-left text-[#A7B1C8]">Customer</th>
                      <th className="px-4 py-3 text-left text-[#A7B1C8]">Status</th>
                      <th className="px-4 py-3 text-left text-[#A7B1C8]">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { id: '#ORD-001', customer: 'John Doe', status: 'Completed', total: '$299' },
                      { id: '#ORD-002', customer: 'Jane Smith', status: 'Processing', total: '$149' },
                      { id: '#ORD-003', customer: 'Bob Wilson', status: 'Pending', total: '$499' },
                    ].map((order, i) => (
                      <tr key={i} className="border-t border-white/[0.04]">
                        <td className="px-4 py-3 text-[#F4F6FF]">{order.id}</td>
                        <td className="px-4 py-3 text-[#A7B1C8]">{order.customer}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            order.status === 'Completed' ? 'bg-[#39FF14]/10 text-[#39FF14]' :
                            order.status === 'Processing' ? 'bg-blue-500/10 text-blue-400' :
                            'bg-amber-500/10 text-amber-400'
                          }`}>{order.status}</span>
                        </td>
                        <td className="px-4 py-3 text-[#F4F6FF]">{order.total}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          
          {/* Integrations Stack */}
          <div className="data-integrations flex-1 flex flex-col gap-4 opacity-0">
            {[
              { icon: CreditCard, name: 'Stripe', desc: 'Payments' },
              { icon: Send, name: 'Slack', desc: 'Notifications' },
              { icon: Webhook, name: 'Webhook', desc: 'Custom flows' },
            ].map((integration, i) => (
              <div key={i} className="glass-card flex-1 flex items-center gap-4 px-6">
                <div className="w-12 h-12 rounded-xl bg-[#39FF14]/10 flex items-center justify-center">
                  <integration.icon className="w-6 h-6 text-[#39FF14]" />
                </div>
                <div>
                  <h4 className="font-medium text-[#F4F6FF]">{integration.name}</h4>
                  <p className="text-sm text-[#A7B1C8]">{integration.desc}</p>
                </div>
                <div className="ml-auto">
                  <div className="w-2 h-2 rounded-full bg-[#39FF14] pulse-glow" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 6: Automation */}
      <section ref={automationRef} className="relative h-screen w-full flex items-center justify-center bg-[#070A12]" style={{ zIndex: 60 }}>
        <div className="w-full px-6 lg:px-12 flex gap-8 h-[68vh]">
          {/* Automation Card */}
          <div className="automation-card glass-panel flex-1 flex flex-col p-6 opacity-0">
            <h3 className="text-xl font-semibold text-[#F4F6FF] mb-6">When an order is placed</h3>
            <div className="space-y-4 flex-1">
              {[
                { icon: Mail, text: 'Send confirmation email' },
                { icon: FileCode, text: 'Create invoice' },
                { icon: Bell, text: 'Notify Slack channel' },
              ].map((node, i) => (
                <div key={i} className="glass-card p-4 flex items-center gap-4 float-animation" style={{ animationDelay: `${i * 0.3}s` }}>
                  <div className="w-10 h-10 rounded-lg bg-[#39FF14]/10 flex items-center justify-center">
                    <node.icon className="w-5 h-5 text-[#39FF14]" />
                  </div>
                  <span className="text-[#F4F6FF]">{node.text}</span>
                </div>
              ))}
            </div>
          </div>
          
          {/* Info Panel */}
          <div className="automation-info flex-1 flex flex-col justify-center opacity-0">
            <h2 className="section-heading mb-4">Automations that actually ship.</h2>
            <p className="section-subheading mb-8">Set triggers, conditions, and actions—no scripts required.</p>
            <button className="btn-secondary w-fit flex items-center gap-2">
              See automation templates
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Section 7: Use Cases */}
      <section id="usecases" className="relative py-24 bg-[#070A12]" style={{ zIndex: 70 }}>
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="text-center mb-12">
            <h2 className="section-heading mb-4">Built for your workflow.</h2>
            <p className="section-subheading">Start with a template or from a blank prompt.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { img: '/startup-card-bg.jpg', title: 'Startups', desc: 'Launch fast. Validate ideas. Scale without rewriting.' },
              { img: '/agency-card-bg.jpg', title: 'Agencies', desc: 'Deliver client projects in days—with clean handoffs.' },
              { img: '/internal-tools-bg.jpg', title: 'Internal Tools', desc: 'Replace spreadsheets with real apps.' },
            ].map((useCase, i) => (
              <div key={i} className="group relative h-[56vh] rounded-[28px] overflow-hidden cursor-pointer">
                <img 
                  src={useCase.img} 
                  alt={useCase.title}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#070A12] via-[#070A12]/60 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <h3 className="text-2xl font-semibold text-[#F4F6FF] mb-2">{useCase.title}</h3>
                  <p className="text-[#A7B1C8]">{useCase.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 8: Testimonials */}
      <section className="relative py-24 bg-[#070A12]" style={{ zIndex: 80 }}>
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <h2 className="section-heading mb-12">Loved by builders.</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { 
                quote: 'We shipped a client portal in a weekend. The AI understood context better than expected.',
                name: 'Ava Chen',
                role: 'Product Lead, Northwind Labs',
                avatar: '/avatar-ava.jpg'
              },
              { 
                quote: 'Pakrate cut our internal tool timeline from weeks to days.',
                name: 'Marcus Reid',
                role: 'Engineering Manager, Kite Systems',
                avatar: '/avatar-marcus.jpg'
              },
            ].map((testimonial, i) => (
              <div key={i} className="glass-card p-8">
                <MessageSquare className="w-8 h-8 text-[#39FF14] mb-6" />
                <p className="text-lg text-[#F4F6FF] mb-8">"{testimonial.quote}"</p>
                <div className="flex items-center gap-4">
                  <img src={testimonial.avatar} alt={testimonial.name} className="w-12 h-12 rounded-full object-cover" />
                  <div>
                    <p className="font-medium text-[#F4F6FF]">{testimonial.name}</p>
                    <p className="text-sm text-[#A7B1C8]">{testimonial.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 9: Pricing */}
      <section id="pricing" className="relative py-24 bg-[#070A12]" style={{ zIndex: 90 }}>
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="text-center mb-12">
            <h2 className="section-heading mb-4">Simple plans. Serious power.</h2>
            <p className="section-subheading">Start free. Upgrade when you're ready to ship.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                name: 'Starter',
                price: 'Free',
                period: '',
                features: ['1 app', '100 AI messages', 'Pakrate branding'],
                cta: 'Get started free',
                highlighted: false
              },
              {
                name: 'Pro',
                price: '$29',
                period: '/mo',
                features: ['Unlimited apps', 'Priority AI', 'Custom domain', 'Integrations'],
                cta: 'Start 7-day trial',
                highlighted: true
              },
              {
                name: 'Team',
                price: '$79',
                period: '/mo',
                features: ['Collaboration + roles', 'SSO', 'Audit logs', 'Dedicated support'],
                cta: 'Contact sales',
                highlighted: false
              },
            ].map((plan, i) => (
              <div 
                key={i} 
                className={`glass-card p-8 ${plan.highlighted ? 'border-[#39FF14]/40 neon-glow scale-105' : ''}`}
              >
                <h3 className="text-lg font-medium text-[#F4F6FF] mb-2">{plan.name}</h3>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-4xl font-semibold text-[#F4F6FF]">{plan.price}</span>
                  <span className="text-[#A7B1C8]">{plan.period}</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, j) => (
                    <li key={j} className="flex items-center gap-3 text-sm text-[#A7B1C8]">
                      <Check className="w-4 h-4 text-[#39FF14]" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <button 
                  onClick={() => { 
                    if (isAuthenticated) {
                      if (plan.name === 'Team') {
                        alert('Contact sales: sales@pakrate.com');
                      } else {
                        alert(`Checkout for ${plan.name} plan would open here. Demo mode - no actual payment processing.`);
                      }
                    } else {
                      setShowAuthDialog(true); 
                      setAuthMode('signup');
                      setAuthError('');
                    }
                  }}
                  className={plan.highlighted ? 'btn-primary w-full' : 'btn-secondary w-full'}
                >
                  {plan.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 10: Security */}
      <section className="relative py-16 bg-[#070A12]" style={{ zIndex: 100 }}>
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="glass-panel p-8">
            <h2 className="text-2xl font-semibold text-[#F4F6FF] mb-8 text-center">Enterprise-ready security.</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                { icon: Shield, label: 'SOC 2 Type II' },
                { icon: Lock, label: 'GDPR compliant' },
                { icon: Users, label: 'SSO / SAML' },
                { icon: FileCode, label: 'Audit logs' },
              ].map((item, i) => (
                <div key={i} className="flex flex-col items-center gap-3">
                  <div className="w-14 h-14 rounded-xl bg-[#39FF14]/10 flex items-center justify-center">
                    <item.icon className="w-7 h-7 text-[#39FF14]" />
                  </div>
                  <span className="text-sm text-[#A7B1C8]">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 11: FAQ */}
      <section id="faq" className="relative py-24 bg-[#070A12]" style={{ zIndex: 110 }}>
        <div className="max-w-3xl mx-auto px-6 lg:px-12">
          <h2 className="section-heading mb-12">Questions answered.</h2>
          
          <Accordion type="single" collapsible className="space-y-4">
            {[
              { q: 'Do I need to know how to code?', a: 'Not at all. Pakrate is designed for non-technical users. Just describe what you want, and our AI agents build it for you.' },
              { q: 'Can I export the code?', a: 'Yes! Pro and Team plans allow you to export clean, well-structured code that you can host anywhere or modify as needed.' },
              { q: 'What integrations are supported?', a: 'We support Stripe, Slack, SendGrid, webhooks, and many more. New integrations are added regularly based on user requests.' },
              { q: 'Is there a free tier?', a: 'Yes, our Starter plan is free forever. It includes 1 app and 100 AI messages per month—perfect for trying out Pakrate.' },
              { q: 'How does billing work?', a: 'You can upgrade or downgrade at any time. Pro plans are billed monthly or annually (save 20%). Team plans are billed annually.' },
            ].map((faq, i) => (
              <AccordionItem key={i} value={`item-${i}`} className="glass-card border-0 px-6">
                <AccordionTrigger className="text-[#F4F6FF] hover:no-underline py-4">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-[#A7B1C8] pb-4">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* Section 12: Final CTA + Footer */}
      <section className="relative py-24 bg-[#070A12]" style={{ zIndex: 120 }}>
        <div className="max-w-4xl mx-auto px-6 lg:px-12">
          <div className="glass-panel p-12 text-center mb-16">
            <h2 className="section-heading mb-4">Start building your next idea.</h2>
            <p className="section-subheading mb-8">Describe it. Preview it. Publish it.</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button 
                onClick={() => { 
                  if (isAuthenticated) {
                    alert('Welcome back! Start building by entering a prompt above.');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  } else {
                    setShowAuthDialog(true); 
                    setAuthMode('signup');
                    setAuthError('');
                  }
                }}
                className="btn-primary"
              >
                {isAuthenticated ? 'Start building' : 'Get started free'}
              </button>
              <button 
                onClick={() => alert('Contact sales: sales@pakrate.com')}
                className="btn-secondary"
              >
                Talk to sales
              </button>
            </div>
          </div>
          
          <footer className="flex flex-col md:flex-row items-center justify-between gap-4 pt-8 border-t border-white/[0.08]">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#39FF14]" />
              <span className="text-[#A7B1C8]">© Pakrate</span>
            </div>
            <div className="flex items-center gap-6">
              {['Privacy', 'Terms', 'Security', 'Docs', 'Contact'].map((link) => (
                <button key={link} className="text-sm text-[#A7B1C8] hover:text-[#F4F6FF] transition-colors">
                  {link}
                </button>
              ))}
            </div>
          </footer>
        </div>
      </section>

      {/* Auth Dialog */}
      <Dialog open={showAuthDialog} onOpenChange={setShowAuthDialog}>
        <DialogContent className="glass-panel border-white/[0.08] max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl font-semibold text-[#F4F6FF]">
              {authMode === 'login' ? 'Welcome back' : 'Start building'}
            </DialogTitle>
            <DialogDescription className="text-[#A7B1C8]">
              {authMode === 'login' 
                ? 'Sign in to continue building with Pakrate' 
                : 'Create an account to start generating apps'}
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleAuthSubmit} className="space-y-4 mt-4">
            {authMode === 'signup' && (
              <div>
                <label className="text-sm text-[#A7B1C8] mb-2 block">Name</label>
                <input 
                  type="text" 
                  value={authForm.name}
                  onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                  placeholder="Your name"
                  required={authMode === 'signup'}
                  className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 text-[#F4F6FF] placeholder:text-[#A7B1C8]/50 outline-none focus:border-[#39FF14]/40"
                />
              </div>
            )}
            <div>
              <label className="text-sm text-[#A7B1C8] mb-2 block">Email</label>
              <input 
                type="email" 
                value={authForm.email}
                onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                placeholder="you@example.com"
                required
                className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 text-[#F4F6FF] placeholder:text-[#A7B1C8]/50 outline-none focus:border-[#39FF14]/40"
              />
            </div>
            <div>
              <label className="text-sm text-[#A7B1C8] mb-2 block">Password</label>
              <input 
                type="password" 
                value={authForm.password}
                onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                placeholder="••••••••"
                required
                minLength={8}
                className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 text-[#F4F6FF] placeholder:text-[#A7B1C8]/50 outline-none focus:border-[#39FF14]/40"
              />
            </div>
            
            {authError && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                {authError}
              </div>
            )}
            
            <button 
              type="submit" 
              className="btn-primary w-full"
              disabled={isGenerating}
            >
              {isGenerating ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-[#070A12] border-t-transparent rounded-full animate-spin" />
                  {authMode === 'login' ? 'Signing in...' : 'Creating account...'}
                </span>
              ) : (
                authMode === 'login' ? 'Sign in' : 'Create account'
              )}
            </button>
            
            <div className="text-center">
              <button 
                type="button"
                onClick={() => { setAuthMode(authMode === 'login' ? 'signup' : 'login'); setAuthError(''); }}
                className="text-sm text-[#A7B1C8] hover:text-[#39FF14] transition-colors"
              >
                {authMode === 'login' ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
              </button>
            </div>
            
            <div className="relative py-2">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white/[0.08]" />
              </div>
              <div className="relative flex justify-center">
                <span className="px-4 text-xs text-[#A7B1C8] bg-[#0E1322]">Or continue with</span>
              </div>
            </div>
            
            <button 
              type="button"
              onClick={() => alert('Google OAuth would open here. Demo mode - use email/password instead.')}
              className="w-full btn-secondary flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Google
            </button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default App;
