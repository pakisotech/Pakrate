import { useState } from 'react'
import { Sparkles, Zap, Database, Shield, Code2, Rocket, Check, Menu, X } from 'lucide-react'
import { Button } from './components/ui/button'
import { Input } from './components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs'
import { Label } from './components/ui/label'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

function App() {
  const [prompt, setPrompt] = useState('')
  const [showAuthDialog, setShowAuthDialog] = useState(false)
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [user, setUser] = useState<any>(null)

  const handleGenerate = async () => {
    if (!prompt.trim()) return
    if (!user) {
      setShowAuthDialog(true)
      setAuthMode('signup')
      return
    }
    alert('App generation would start here!')
  }

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' })
    }
    setMobileMenuOpen(false)
  }

  return (
    <div className="min-h-screen bg-dark-900 text-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-lime-500 rounded-lg flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-dark-900" />
              </div>
              <span className="text-xl font-bold">Pakrate</span>
            </div>
            
            <div className="hidden md:flex items-center gap-8">
              <button onClick={() => scrollToSection('features')} className="text-sm text-gray-400 hover:text-lime-400">
                Features
              </button>
              <button onClick={() => scrollToSection('pricing')} className="text-sm text-gray-400 hover:text-lime-400">
                Pricing
              </button>
            </div>

            <div className="hidden md:flex items-center gap-4">
              {user ? (
                <span className="text-sm text-gray-400">{user.email}</span>
              ) : (
                <>
                  <Button variant="ghost" size="sm" onClick={() => { setAuthMode('login'); setShowAuthDialog(true) }}>
                    Log In
                  </Button>
                  <Button size="sm" className="bg-lime-500 text-dark-900 hover:bg-lime-400" onClick={() => { setAuthMode('signup'); setShowAuthDialog(true) }}>
                    Get Started
                  </Button>
                </>
              )}
            </div>

            <button className="md:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden glass border-t border-gray-800 p-4">
            <button onClick={() => scrollToSection('features')} className="block w-full text-left text-gray-400 py-2">Features</button>
            <button onClick={() => scrollToSection('pricing')} className="block w-full text-left text-gray-400 py-2">Pricing</button>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-16">
        <div className="absolute inset-0 bg-gradient-to-b from-lime-500/5 via-transparent to-transparent" />
        <div className="relative z-10 max-w-5xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-lime-500/10 border border-lime-500/20 mb-8">
            <Sparkles className="w-4 h-4 text-lime-400" />
            <span className="text-sm text-lime-400">AI-Powered App Generator</span>
          </div>
          
          <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold mb-6 leading-tight">
            Turn Ideas Into
            <br />
            <span className="gradient-text">Working Apps</span>
          </h1>
          
          <p className="text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto mb-10">
            Describe what you want, and our AI generates complete full-stack applications 
            with frontend, backend, database, and authentication—in minutes.
          </p>
          
          <div className="max-w-2xl mx-auto">
            <div className="glass rounded-2xl p-2 flex flex-col sm:flex-row gap-2">
              <Input
                placeholder="e.g., Build a CRM for my dog walking business..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="flex-1 bg-transparent border-0 text-white placeholder:text-gray-500 h-12"
              />
              <Button 
                onClick={handleGenerate}
                className="bg-lime-500 text-dark-900 hover:bg-lime-400 h-12 px-6 font-semibold"
              >
                <Sparkles className="w-5 h-5 mr-2" />
                Generate App
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Everything You Need</h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Generate complete applications with all the features modern apps require
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: Code2, title: 'Full-Stack Generation', description: 'Frontend, backend, and database generated automatically from your description.' },
              { icon: Database, title: 'PostgreSQL Database', description: 'Production-ready database with automatic schema generation and migrations.' },
              { icon: Shield, title: 'Authentication', description: 'Secure user authentication with JWT tokens and password hashing built-in.' },
              { icon: Zap, title: 'Instant Deployment', description: 'Your app is live immediately with automatic hosting and SSL certificates.' },
              { icon: Rocket, title: 'API Generation', description: 'RESTful APIs with proper endpoints, validation, and error handling.' },
              { icon: Sparkles, title: 'AI-Powered', description: 'Advanced AI understands your requirements and generates optimized code.' },
            ].map((feature, index) => (
              <div key={index} className="glass rounded-xl p-6 hover:border-lime-500/50 transition-colors">
                <div className="w-12 h-12 rounded-lg bg-lime-500/10 flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-lime-400" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-gray-400 text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Simple Pricing</h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Start free, upgrade when you need more power
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {[
              { name: 'Starter', price: '$29', period: '/month', features: ['1 app', '100 AI messages/month', 'PostgreSQL database', 'Basic authentication'], highlighted: false },
              { name: 'Pro', price: '$79', period: '/month', features: ['5 apps', 'Unlimited AI messages', 'PostgreSQL database', 'Advanced authentication', 'Custom domains'], highlighted: true },
              { name: 'Enterprise', price: 'Custom', period: '', features: ['Unlimited apps', 'Unlimited AI messages', 'Dedicated infrastructure', 'SSO & advanced security', '24/7 support'], highlighted: false },
            ].map((plan, index) => (
              <div key={index} className={`rounded-xl p-6 ${plan.highlighted ? 'bg-lime-500/10 border-2 border-lime-500/50' : 'glass'} relative`}>
                {plan.highlighted && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <span className="bg-lime-500 text-dark-900 text-xs font-semibold px-3 py-1 rounded-full">Most Popular</span>
                  </div>
                )}
                <h3 className="text-lg font-semibold mb-2">{plan.name}</h3>
                <div className="flex items-baseline mb-4">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  <span className="text-gray-400 ml-1">{plan.period}</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, fIndex) => (
                    <li key={fIndex} className="flex items-center text-sm">
                      <Check className="w-4 h-4 text-lime-400 mr-2" />
                      <span className="text-gray-300">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Button className={`w-full ${plan.highlighted ? 'bg-lime-500 text-dark-900 hover:bg-lime-400' : 'bg-gray-800 hover:bg-gray-700'}`}>
                  Get Started
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-lime-500 rounded-lg flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-dark-900" />
              </div>
              <span className="text-xl font-bold">Pakrate</span>
            </div>
            <p className="text-gray-500 text-sm">© 2025 Pakrate. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {/* Auth Dialog */}
      <Dialog open={showAuthDialog} onOpenChange={setShowAuthDialog}>
        <DialogContent className="glass border-gray-700 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-center">
              {authMode === 'login' ? 'Welcome Back' : 'Create Your Account'}
            </DialogTitle>
          </DialogHeader>
          
          <Tabs value={authMode} onValueChange={(v) => setAuthMode(v as 'login' | 'signup')}>
            <TabsList className="grid w-full grid-cols-2 bg-gray-800">
              <TabsTrigger value="login">Log In</TabsTrigger>
              <TabsTrigger value="signup">Sign Up</TabsTrigger>
            </TabsList>
            
            <TabsContent value="login">
              <form className="space-y-4 mt-4" onSubmit={(e) => { e.preventDefault(); setUser({ email: 'user@example.com' }); setShowAuthDialog(false); }}>
                <div>
                  <Label>Email</Label>
                  <Input type="email" className="bg-gray-800 border-gray-700" />
                </div>
                <div>
                  <Label>Password</Label>
                  <Input type="password" className="bg-gray-800 border-gray-700" />
                </div>
                <Button type="submit" className="w-full bg-lime-500 text-dark-900 hover:bg-lime-400">Log In</Button>
              </form>
            </TabsContent>
            
            <TabsContent value="signup">
              <form className="space-y-4 mt-4" onSubmit={(e) => { e.preventDefault(); setUser({ email: 'user@example.com' }); setShowAuthDialog(false); }}>
                <div>
                  <Label>Name</Label>
                  <Input type="text" className="bg-gray-800 border-gray-700" />
                </div>
                <div>
                  <Label>Email</Label>
                  <Input type="email" className="bg-gray-800 border-gray-700" />
                </div>
                <div>
                  <Label>Password</Label>
                  <Input type="password" className="bg-gray-800 border-gray-700" />
                </div>
                <Button type="submit" className="w-full bg-lime-500 text-dark-900 hover:bg-lime-400">Create Account</Button>
              </form>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default App