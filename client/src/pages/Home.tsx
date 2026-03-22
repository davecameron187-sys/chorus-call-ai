import { ArrowRight, TrendingUp, Shield, Zap, CheckCircle2, BarChart3, Users, Target, Globe, Briefcase, Cpu, DollarSign, Mic, FileText, AlertCircle, Lightbulb, Rocket, ChevronDown, Upload } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/_core/hooks/useAuth";

const Card = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`rounded-lg ${className}`}>{children}</div>
);

export default function Home() {
  const [, navigate] = useLocation();
  // The userAuth hooks provides authentication state
  // To implement login/logout functionality, simply call logout() or redirect to getLoginUrl()
  const { user, loading, error, isAuthenticated, logout } = useAuth();

  const [activeTab, setActiveTab] = useState('transcription');
  const [activeFinancialTab, setActiveFinancialTab] = useState('overview');
  const [roiCustomers, setRoiCustomers] = useState(10);
  const [roiPricing, setRoiPricing] = useState(1500);
  const [roiMonthlyCost, setRoiMonthlyCost] = useState(12000);
  const [activeFaqCategory, setActiveFaqCategory] = useState('general');
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [activeServicesTab, setActiveServicesTab] = useState('upload');

  // ROI Calculations
  const monthlyRevenue = roiCustomers * roiPricing;
  const monthlyGrossProfit = monthlyRevenue - roiMonthlyCost;
  const monthlyGrossMargin = monthlyRevenue > 0 ? ((monthlyGrossProfit / monthlyRevenue) * 100).toFixed(1) : 0;
  const yearlyRevenue = monthlyRevenue * 12;
  const yearlyGrossProfit = monthlyGrossProfit * 12;
  const breakEvenCustomers = Math.ceil(roiMonthlyCost / roiPricing);

  const faqData = {
    general: [
      {
        q: "Why now? Why not wait and see how the market develops?",
        a: "Competitors are already moving. BigMarker (with basic AI features), Otter.ai, and custom builds are capturing market share. However, none are focused on compliance-grade recording for regulated industries. The window to establish Chorus Call as the compliance-grade leader is closing. First-mover advantage in regulated industries is significant."
      },
      {
        q: "How is this different from BigMarker, Otter.ai, or Rev?",
        a: "ChorusCall.ai is compliance-grade (MiFID II, FINRA, HIPAA ready), multilingual (6 languages), and integrates seamlessly with Chorus Call's existing platform. BigMarker has basic AI but lacks enterprise compliance features. Otter.ai and Rev are generic tools without compliance heritage or platform integration."
      },
      {
        q: "What if we're wrong about the market size?",
        a: "Our Year 1 target is conservative: just 18-20 customers across 4 verticals. Even if we only hit 50% of this (10 customers), we'd generate R900K-R1.2M revenue with 40%+ margins. The downside is limited."
      }
    ],
    execution: [
      {
        q: "Do we have the team to execute this?",
        a: "Phase 1 requires 4 people: 1 Product Manager, 1 Sales Lead, 1 Customer Success Manager, 1 Operations/Finance person. We can hire or reallocate existing staff. Total cost: R200K-R300K for 3 months."
      },
      {
        q: "How long until we see revenue?",
        a: "30 days. We can have the first customer live and paying within 4 weeks. This is faster than any competitor because we're using proven AI platforms (Recall.ai, Gladia, OpenAI) instead of building from scratch."
      },
      {
        q: "What if we can't find customers?",
        a: "We have existing relationships with 50+ Chorus Call customers in legal, financial, and healthcare. We'll start with warm outreach to these existing customers. Our conversion rate assumption is 30-40%, which is conservative for warm leads."
      },
      {
        q: "What if the AI platforms we're using go out of business?",
        a: "We're using market leaders (Recall.ai, Gladia, OpenAI) with strong funding and large customer bases. If one fails, we can switch to alternatives (e.g., AssemblyAI instead of Gladia). Our architecture is platform-agnostic."
      }
    ],
    financial: [
      {
        q: "Why are the margins so low in Year 1 (40-45%)?",
        a: "We're investing heavily in customer success, compliance, and product development. As we scale to 50+ customers in Year 2, margins improve to 55-60% because platform costs don't scale linearly."
      },
      {
        q: "What's the payback period for a customer?",
        a: "4-6 months. If a customer pays R1,500/month, we recover the R15K-R25K CAC within 6 months. After that, it's pure profit (minus platform costs)."
      },
      {
        q: "What if we need to discount pricing to win deals?",
        a: "We've built in 20-30% pricing flexibility. Even at R1,000/month (vs. R1,500 base), payback is still 8-9 months and LTV:CAC is 5:1 (healthy). We can afford some discounting."
      }
    ],
    market: [
      {
        q: "Is the market really R2B+?",
        a: "Yes. The global AI transcription market is $25B+. South Africa represents ~0.08% of that market (R2B+). We're targeting just 0.04% of the South African market in Year 1, which is highly achievable."
      },
      {
        q: "What about competition from Microsoft Teams, Zoom, and Google Meet?",
        a: "These platforms offer basic transcription, not compliance-grade recording or industry-specific AI. They're not targeting regulated industries. ChorusCall.ai is purpose-built for legal, financial, and healthcare compliance."
      },
      {
        q: "Will this cannibalize our IR revenue?",
        a: "No. In fact, it should increase IR revenue by 5-10%. IR customers will see ChorusCall.ai as a premium add-on service, not a replacement. We're expanding the value proposition, not replacing it."
      }
    ]
  };

  const risks = [
    {
      risk: "Customer Acquisition Slower Than Expected",
      probability: "Medium",
      impact: "High",
      mitigation: "Start with warm leads from existing Chorus Call customers. Offer 30-day free trial to reduce friction. Allocate 50% of sales time to outbound."
    },
    {
      risk: "AI Platform Outages or Performance Issues",
      probability: "Low",
      impact: "High",
      mitigation: "Use redundant platforms (e.g., AssemblyAI as backup to Gladia). Build SLA monitoring. Have incident response plan. Communicate proactively with customers."
    },
    {
      risk: "Pricing Pressure from Competitors",
      probability: "High",
      impact: "Medium",
      mitigation: "Build switching costs through integrations and customer success. Focus on compliance/regulatory value, not just price. Offer volume discounts for multi-year deals."
    },
    {
      risk: "Regulatory Changes (e.g., POPIA, FAIS)",
      probability: "Low",
      impact: "High",
      mitigation: "Monitor regulatory changes closely. Build compliance flexibility into product. Maintain relationships with compliance consultants. Update documentation quarterly."
    },
    {
      risk: "Team Execution Risk",
      probability: "Medium",
      impact: "High",
      mitigation: "Hire experienced product and sales leaders. Set clear KPIs and accountability. Weekly check-ins on progress. Contingency hiring plan if key people leave."
    }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white relative">
      {/* Navigation Button */}
      <div className="fixed top-4 right-4 z-50">
        <Button
          onClick={() => navigate("/dashboard")}
          className="bg-cyan-600 hover:bg-cyan-700 text-white flex items-center gap-2 shadow-lg"
        >
          <Zap className="w-4 h-4" />
          Go to Dashboard
        </Button>
      </div>
      {/* Hero Section */}
      <section className="relative w-full h-96 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `url('https://d2xsxph8kpxj0f.cloudfront.net/310519663387446759/H8LCZV366VbpDWtDjprtb4/chorus-ai-hero-TZjtddHQwzCzeToJdxSEaT.webp')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/40" />
        <div className="relative h-full flex flex-col justify-center px-12">
          <h1 className="text-5xl font-bold text-white mb-4 max-w-2xl">
            ChorusCall.ai: Transform Chorus Call Into An AI-Powered Platform
          </h1>
          <p className="text-xl text-gray-100 max-w-xl mb-8">
            From declining operator-assisted services to growing AI transcription revenue. Zero capital. 30 days to first customer.
          </p>
          <div className="flex gap-4">
            <Button size="lg" className="bg-cyan-500 hover:bg-cyan-600 text-white">
              Scroll to Learn More <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* The Crisis Section */}
      <section className="py-16 px-12 bg-red-50 border-l-8 border-l-red-500">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <AlertCircle className="w-10 h-10 text-red-600" />
            <h2 className="text-4xl font-bold text-slate-900">The Crisis: Why Operator-Assisted Services Alone Won't Sustain Growth</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-8">
            <Card className="p-8 border-l-4 border-l-red-500 bg-white rounded-lg">
              <h3 className="text-2xl font-bold text-slate-900 mb-4">Market Commoditization</h3>
              <p className="text-gray-600 mb-4">
                Operator-assisted services are becoming commoditized. Pricing pressure is intense, and customers increasingly want automation, not more operators.
              </p>
              <p className="text-sm text-red-600 font-semibold">Revenue declining 8-12% annually</p>
            </Card>

            <Card className="p-8 border-l-4 border-l-red-500 bg-white rounded-lg">
              <h3 className="text-2xl font-bold text-slate-900 mb-4">Customer Expectations Shifting</h3>
              <p className="text-gray-600 mb-4">
                Customers want real-time transcription, AI summaries, and compliance automation—not just human operators. The market has moved on.
              </p>
              <p className="text-sm text-red-600 font-semibold">Competitors offering AI solutions</p>
            </Card>

            <Card className="p-8 border-l-4 border-l-red-500 bg-white rounded-lg">
              <h3 className="text-2xl font-bold text-slate-900 mb-4">Competitive Threat</h3>
              <p className="text-gray-600 mb-4">
                BigMarker, Otter.ai, and custom builds are capturing market share. If we don't move now, we'll be left behind.
              </p>
              <p className="text-sm text-red-600 font-semibold">Window to lead is closing</p>
            </Card>
          </div>
        </div>
      </section>

      {/* The Opportunity Section */}
      <section className="py-16 px-12 bg-gradient-to-br from-cyan-50 to-blue-50">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <Lightbulb className="w-10 h-10 text-cyan-600" />
            <h2 className="text-4xl font-bold text-slate-900">The Opportunity: AI Transcription for Regulated Industries</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-8">
            <Card className="p-8 border-2 border-cyan-300 bg-white rounded-lg">
              <TrendingUp className="w-8 h-8 text-cyan-600 mb-4" />
              <h3 className="text-2xl font-bold text-slate-900 mb-4">Market Size</h3>
              <p className="text-gray-600 mb-4">
                Global AI transcription market: <strong>$25B+</strong>
              </p>
              <p className="text-gray-600">
                South Africa opportunity: <strong>R2B+</strong> (0.08% of global)
              </p>
            </Card>

            <Card className="p-8 border-2 border-cyan-300 bg-white rounded-lg">
              <Target className="w-8 h-8 text-cyan-600 mb-4" />
              <h3 className="text-2xl font-bold text-slate-900 mb-4">Our Target</h3>
              <p className="text-gray-600 mb-4">
                Year 1: <strong>0.04% of market</strong> (18-20 customers)
              </p>
              <p className="text-gray-600">
                Revenue: <strong>R800K-R1.5M</strong> (conservative)
              </p>
            </Card>

            <Card className="p-8 border-2 border-cyan-300 bg-white rounded-lg">
              <DollarSign className="w-8 h-8 text-cyan-600 mb-4" />
              <h3 className="text-2xl font-bold text-slate-900 mb-4">Margins</h3>
              <p className="text-gray-600 mb-4">
                Year 1: <strong>40-45%</strong> gross margin
              </p>
              <p className="text-gray-600">
                Year 3: <strong>55-60%</strong> gross margin
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Why Chorus Call Wins */}
      <section className="py-16 px-12 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <Shield className="w-10 h-10 text-cyan-600" />
            <h2 className="text-4xl font-bold text-slate-900">Why Chorus Call Wins</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
            <Card className="p-8 border-2 border-cyan-300 bg-gradient-to-br from-cyan-50 to-blue-50 rounded-lg">
              <h3 className="text-xl font-bold text-slate-900 mb-4">Our Advantages</h3>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700"><strong>Compliance Heritage:</strong> 15+ years in regulated industries (IR, legal, financial)</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700"><strong>Platform Infrastructure:</strong> Existing Chorus Call platform, customer relationships, compliance expertise</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700"><strong>Zero Capital Required:</strong> Use AI platforms (Recall.ai, Gladia, OpenAI) instead of building</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700"><strong>30-Day Launch:</strong> Faster than any competitor</span>
                </li>
              </ul>
            </Card>

            <Card className="p-8 border-2 border-red-300 bg-gradient-to-br from-red-50 to-orange-50 rounded-lg">
              <h3 className="text-xl font-bold text-slate-900 mb-4">Competitor Gaps</h3>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700"><strong>BigMarker:</strong> Has basic AI (lead scoring, video highlights, translation, networking), but lacks compliance-grade recording, enterprise security, and multilingual transcription for regulated industries</span>
                </li>
                <li className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700"><strong>Otter.ai:</strong> No compliance heritage, not enterprise-ready, generic pricing</span>
                </li>
                <li className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700"><strong>Rev:</strong> Manual transcription, slow, expensive, not real-time</span>
                </li>
                <li className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700"><strong>Custom Builds:</strong> R5M+ investment, 6-12 months, ongoing maintenance</span>
                </li>
              </ul>
            </Card>
          </div>
        </div>
      </section>

      {/* Services Hub - NEW SECTION */}
      <section className="py-16 px-12 bg-gradient-to-br from-purple-50 to-indigo-50">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <Zap className="w-10 h-10 text-purple-600" />
            <h2 className="text-4xl font-bold text-slate-900">ChorusCall.ai Services Hub</h2>
          </div>
          <p className="text-lg text-gray-600 mb-12">Internal team access to all 6 AI services for meeting analysis and intelligence</p>

          {/* Service Tabs */}
          <div className="flex gap-2 mb-8 flex-wrap">
            {['upload', 'transcripts', 'sentiment', 'heatmaps', 'actions', 'inclusivity'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveServicesTab(tab)}
                className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                  activeServicesTab === tab
                    ? 'bg-purple-600 text-white'
                    : 'bg-white text-slate-900 border-2 border-gray-200 hover:border-purple-400'
                }`}
              >
                {tab === 'upload' && 'Upload Recording'}
                {tab === 'transcripts' && 'Transcripts'}
                {tab === 'sentiment' && 'Sentiment Analysis'}
                {tab === 'heatmaps' && 'Engagement Heatmaps'}
                {tab === 'actions' && 'Action Items'}
                {tab === 'inclusivity' && 'Inclusivity Metrics'}
              </button>
            ))}
          </div>

          {/* Service Content */}
          {activeServicesTab === 'upload' && (
            <Card className="p-8 border-2 border-purple-300 bg-white rounded-lg">
              <div className="flex items-center gap-3 mb-6">
                <Upload className="w-8 h-8 text-purple-600" />
                <h3 className="text-2xl font-bold text-slate-900">Upload Recording</h3>
              </div>
              <p className="text-gray-600 mb-8">Upload MP4, WAV, or any audio format for processing</p>
              <div className="border-2 border-dashed border-purple-300 rounded-lg p-12 text-center bg-purple-50">
                <Upload className="w-12 h-12 text-purple-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-4">Drag and drop your recording here or click to browse</p>
                <Button className="bg-purple-600 hover:bg-purple-700 text-white">Select File</Button>
              </div>
              <p className="text-sm text-gray-500 mt-6">Supported formats: MP4, WAV, MP3, M4A, OGG | Max size: 500MB</p>
            </Card>
          )}

          {activeServicesTab === 'transcripts' && (
            <Card className="p-8 border-2 border-purple-300 bg-white rounded-lg">
              <h3 className="text-2xl font-bold text-slate-900 mb-6">Transcripts & Recordings</h3>
              <div className="space-y-4">
                <div className="p-4 bg-purple-50 rounded-lg border-l-4 border-l-purple-500">
                  <p className="text-sm text-gray-500 uppercase font-semibold mb-2">Service</p>
                  <p className="text-gray-700"><strong>Real-time & post-event transcription</strong> in 6 languages</p>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg border-l-4 border-l-purple-500">
                  <p className="text-sm text-gray-500 uppercase font-semibold mb-2">Features</p>
                  <p className="text-gray-700">Searchable transcripts, speaker identification, timestamps, compliance-grade recording archive</p>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg border-l-4 border-l-purple-500">
                  <p className="text-sm text-gray-500 uppercase font-semibold mb-2">Use Case</p>
                  <p className="text-gray-700">Legal depositions, financial calls, healthcare consultations, corporate meetings</p>
                </div>
              </div>
            </Card>
          )}

          {activeServicesTab === 'sentiment' && (
            <Card className="p-8 border-2 border-purple-300 bg-white rounded-lg">
              <h3 className="text-2xl font-bold text-slate-900 mb-6">Sentiment Analysis</h3>
              <div className="space-y-4">
                <div className="p-4 bg-purple-50 rounded-lg border-l-4 border-l-purple-500">
                  <p className="text-sm text-gray-500 uppercase font-semibold mb-2">Service</p>
                  <p className="text-gray-700"><strong>Real-time sentiment tracking</strong> for each speaker throughout the meeting</p>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg border-l-4 border-l-purple-500">
                  <p className="text-sm text-gray-500 uppercase font-semibold mb-2">Metrics</p>
                  <p className="text-gray-700">Overall meeting sentiment, speaker-level sentiment trends, emotional intensity, agreement/disagreement patterns</p>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg border-l-4 border-l-purple-500">
                  <p className="text-sm text-gray-500 uppercase font-semibold mb-2">Use Case</p>
                  <p className="text-gray-700">Detect client satisfaction, identify conflict points, measure negotiation progress</p>
                </div>
              </div>
            </Card>
          )}

          {activeServicesTab === 'heatmaps' && (
            <Card className="p-8 border-2 border-purple-300 bg-white rounded-lg">
              <h3 className="text-2xl font-bold text-slate-900 mb-6">Engagement Heatmaps</h3>
              <div className="space-y-4">
                <div className="p-4 bg-purple-50 rounded-lg border-l-4 border-l-purple-500">
                  <p className="text-sm text-gray-500 uppercase font-semibold mb-2">Service</p>
                  <p className="text-gray-700"><strong>Visual engagement analysis</strong> showing when participants are most/least engaged</p>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg border-l-4 border-l-purple-500">
                  <p className="text-sm text-gray-500 uppercase font-semibold mb-2">Metrics</p>
                  <p className="text-gray-700">Speaking frequency, interruption patterns, silence periods, energy levels, topic engagement</p>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg border-l-4 border-l-purple-500">
                  <p className="text-sm text-gray-500 uppercase font-semibold mb-2">Use Case</p>
                  <p className="text-gray-700">Identify disengaged participants, optimize meeting structure, improve facilitation</p>
                </div>
              </div>
            </Card>
          )}

          {activeServicesTab === 'actions' && (
            <Card className="p-8 border-2 border-purple-300 bg-white rounded-lg">
              <h3 className="text-2xl font-bold text-slate-900 mb-6">Automated Action Item Extraction</h3>
              <div className="space-y-4">
                <div className="p-4 bg-purple-50 rounded-lg border-l-4 border-l-purple-500">
                  <p className="text-sm text-gray-500 uppercase font-semibold mb-2">Service</p>
                  <p className="text-gray-700"><strong>AI-powered action item identification</strong> from meeting transcripts</p>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg border-l-4 border-l-purple-500">
                  <p className="text-sm text-gray-500 uppercase font-semibold mb-2">Metrics</p>
                  <p className="text-gray-700">Action items with owner assignment, due dates, priority levels, dependencies, status tracking</p>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg border-l-4 border-l-purple-500">
                  <p className="text-sm text-gray-500 uppercase font-semibold mb-2">Use Case</p>
                  <p className="text-gray-700">Eliminate manual note-taking, ensure accountability, track follow-ups automatically</p>
                </div>
              </div>
            </Card>
          )}

          {activeServicesTab === 'inclusivity' && (
            <Card className="p-8 border-2 border-purple-300 bg-white rounded-lg">
              <h3 className="text-2xl font-bold text-slate-900 mb-6">Inclusivity Metrics</h3>
              <div className="space-y-4">
                <div className="p-4 bg-purple-50 rounded-lg border-l-4 border-l-purple-500">
                  <p className="text-sm text-gray-500 uppercase font-semibold mb-2">Service</p>
                  <p className="text-gray-700"><strong>Diversity & inclusion analysis</strong> for meeting participation</p>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg border-l-4 border-l-purple-500">
                  <p className="text-sm text-gray-500 uppercase font-semibold mb-2">Metrics</p>
                  <p className="text-gray-700">Speaking time distribution, interruption rates, gender/role representation, voice equity score</p>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg border-l-4 border-l-purple-500">
                  <p className="text-sm text-gray-500 uppercase font-semibold mb-2">Use Case</p>
                  <p className="text-gray-700">Improve meeting inclusivity, identify bias patterns, ensure all voices are heard</p>
                </div>
              </div>
            </Card>
          )}
        </div>
      </section>

      {/* AI Education */}
      <section className="py-16 px-12 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <Cpu className="w-10 h-10 text-cyan-600" />
            <h2 className="text-4xl font-bold text-slate-900">What Is AI Transcription & Why Does It Matter?</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mt-8">
            <div>
              <h3 className="text-2xl font-bold text-slate-900 mb-6">How It Works</h3>
              <div className="space-y-4">
                <div className="p-4 bg-white rounded-lg border-l-4 border-l-cyan-500">
                  <p className="text-sm text-gray-500 uppercase font-semibold mb-1">Step 1</p>
                  <p className="text-gray-700"><strong>Recording:</strong> Bot joins meeting, records audio in real-time</p>
                </div>
                <div className="p-4 bg-white rounded-lg border-l-4 border-l-cyan-500">
                  <p className="text-sm text-gray-500 uppercase font-semibold mb-1">Step 2</p>
                  <p className="text-gray-700"><strong>Transcription:</strong> AI converts speech to text in real-time or post-event</p>
                </div>
                <div className="p-4 bg-white rounded-lg border-l-4 border-l-cyan-500">
                  <p className="text-sm text-gray-500 uppercase font-semibold mb-1">Step 3</p>
                  <p className="text-gray-700"><strong>Intelligence:</strong> AI generates summaries, action items, compliance reports</p>
                </div>
                <div className="p-4 bg-white rounded-lg border-l-4 border-l-cyan-500">
                  <p className="text-sm text-gray-500 uppercase font-semibold mb-1">Step 4</p>
                  <p className="text-gray-700"><strong>Archive:</strong> Searchable, encrypted, compliance-grade storage</p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-2xl font-bold text-slate-900 mb-6">Why It Matters</h3>
              <div className="space-y-4">
                <div className="p-4 bg-white rounded-lg border-l-4 border-l-green-500">
                  <p className="text-sm text-gray-500 uppercase font-semibold mb-1">Compliance</p>
                  <p className="text-gray-700">Meets MiFID II, FINRA, HIPAA, POPIA requirements for recording and retention</p>
                </div>
                <div className="p-4 bg-white rounded-lg border-l-4 border-l-green-500">
                  <p className="text-sm text-gray-500 uppercase font-semibold mb-1">Efficiency</p>
                  <p className="text-gray-700">Reduces manual documentation by 25-40%, frees up staff time</p>
                </div>
                <div className="p-4 bg-white rounded-lg border-l-4 border-l-green-500">
                  <p className="text-sm text-gray-500 uppercase font-semibold mb-1">Risk Management</p>
                  <p className="text-gray-700">Complete audit trail, dispute resolution, regulatory proof</p>
                </div>
                <div className="p-4 bg-white rounded-lg border-l-4 border-l-green-500">
                  <p className="text-sm text-gray-500 uppercase font-semibold mb-1">Revenue</p>
                  <p className="text-gray-700">Premium pricing (R500-R2K/event) for compliance-grade solution</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Verticals Section */}
      <section className="py-16 px-12 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <Briefcase className="w-10 h-10 text-cyan-600" />
            <h2 className="text-4xl font-bold text-slate-900">Three High-Value Verticals</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-8">
            <Card className="p-8 border-2 border-cyan-300 bg-gradient-to-br from-cyan-50 to-blue-50 rounded-lg">
              <FileText className="w-8 h-8 text-cyan-600 mb-4" />
              <h3 className="text-2xl font-bold text-slate-900 mb-4">Legal Services</h3>
              <p className="text-gray-600 mb-6">Privilege-protected transcription for attorney-client confidentiality</p>
              <div className="space-y-2 text-sm">
                <p><strong>Pricing:</strong> R2,500-R4,000/user/month</p>
                <p><strong>Year 1 Target:</strong> 5 customers</p>
                <p><strong>Year 1 Revenue:</strong> R675K-R1.95M</p>
                <p className="text-cyan-600 font-semibold">80-85% of total revenue</p>
              </div>
            </Card>

            <Card className="p-8 border-2 border-cyan-300 bg-gradient-to-br from-cyan-50 to-blue-50 rounded-lg">
              <DollarSign className="w-8 h-8 text-cyan-600 mb-4" />
              <h3 className="text-2xl font-bold text-slate-900 mb-4">Financial Services</h3>
              <p className="text-gray-600 mb-6">MiFID II & FINRA compliance for call recording and retention</p>
              <div className="space-y-2 text-sm">
                <p><strong>Pricing:</strong> R25K-R50K/year per firm</p>
                <p><strong>Year 1 Target:</strong> 2-4 customers</p>
                <p><strong>Year 1 Revenue:</strong> R50K-R150K</p>
                <p className="text-cyan-600 font-semibold">High-margin deals</p>
              </div>
            </Card>

            <Card className="p-8 border-2 border-cyan-300 bg-gradient-to-br from-cyan-50 to-blue-50 rounded-lg">
              <Users className="w-8 h-8 text-cyan-600 mb-4" />
              <h3 className="text-2xl font-bold text-slate-900 mb-4">Healthcare</h3>
              <p className="text-gray-600 mb-6">HIPAA-compliant AI scribes for telehealth documentation</p>
              <div className="space-y-2 text-sm">
                <p><strong>Pricing:</strong> R1,500-R2,500/provider/month</p>
                <p><strong>Year 1 Target:</strong> 5 practices</p>
                <p><strong>Year 1 Revenue:</strong> R27K-R60K</p>
                <p className="text-cyan-600 font-semibold">Growing segment</p>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Events & Webcast Section with Tabs */}
      <section className="py-16 px-12 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <Mic className="w-10 h-10 text-cyan-600" />
            <h2 className="text-4xl font-bold text-slate-900">Events & Webcast: AI-Powered Opportunities</h2>
          </div>
          <p className="text-lg text-gray-600 mb-12">Leverage existing event business with AI features</p>

          {/* Tabs */}
          <div className="flex gap-4 mb-8 flex-wrap border-b-2 border-gray-200">
            {['transcription', 'summaries', 'qa', 'revenue'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-3 font-semibold border-b-4 transition-colors ${
                  activeTab === tab
                    ? 'border-b-cyan-600 text-cyan-600'
                    : 'border-b-transparent text-gray-600 hover:text-cyan-600'
                }`}
              >
                {tab === 'transcription' && 'Live Transcription'}
                {tab === 'summaries' && 'AI Summaries & Analytics'}
                {tab === 'qa' && 'Intelligent Q&A'}
                {tab === 'revenue' && 'Revenue Opportunity'}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {activeTab === 'transcription' && (
            <Card className="p-8 border-2 border-cyan-300 bg-white rounded-lg">
              <h3 className="text-2xl font-bold text-slate-900 mb-6">Live Event Transcription</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h4 className="text-lg font-bold text-slate-900 mb-4">Features</h4>
                  <ul className="space-y-3">
                    <li className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">Real-time transcription with &lt;500ms latency</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">Live captions in 6 languages</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">Real-time translation for international audiences</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">Searchable transcript archive</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">Compliance-grade recording with audit trails</span>
                    </li>
                  </ul>
                </div>
                <div>
                  <h4 className="text-lg font-bold text-slate-900 mb-4">Pricing & Impact</h4>
                  <div className="space-y-4">
                    <div className="p-4 bg-cyan-50 rounded-lg">
                      <p className="text-sm text-gray-500 uppercase font-semibold mb-1">Pricing</p>
                      <p className="text-2xl font-bold text-cyan-600">R500-R2,000/event</p>
                    </div>
                    <div className="p-4 bg-cyan-50 rounded-lg">
                      <p className="text-sm text-gray-500 uppercase font-semibold mb-1">Customer ROI</p>
                      <p className="text-gray-700">Eliminates manual note-taking, improves compliance, enables post-event clips</p>
                    </div>
                    <div className="p-4 bg-cyan-50 rounded-lg">
                      <p className="text-sm text-gray-500 uppercase font-semibold mb-1">Use Case</p>
                      <p className="text-gray-700">Financial earnings calls, legal depositions, healthcare conferences, corporate events</p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          )}

          {activeTab === 'summaries' && (
            <Card className="p-8 border-2 border-cyan-300 bg-white rounded-lg">
              <h3 className="text-2xl font-bold text-slate-900 mb-6">AI Summaries & Engagement Analytics</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h4 className="text-lg font-bold text-slate-900 mb-4">AI Event Summaries</h4>
                  <ul className="space-y-3 mb-8">
                    <li className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">Executive summaries (2-3 min read)</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">Key moment extraction</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">Social media clips (30-60 sec)</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">Action item identification</span>
                    </li>
                  </ul>
                  <p className="text-sm text-gray-500 uppercase font-semibold mb-2">Pricing</p>
                  <p className="text-2xl font-bold text-cyan-600">R200-R500/event</p>
                </div>
                <div>
                  <h4 className="text-lg font-bold text-slate-900 mb-4">Engagement Analytics</h4>
                  <ul className="space-y-3 mb-8">
                    <li className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">Engagement scoring per attendee</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">Predictive lead scoring</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">Sentiment analysis</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">Attention heatmaps</span>
                    </li>
                  </ul>
                  <p className="text-sm text-gray-500 uppercase font-semibold mb-2">Pricing</p>
                  <p className="text-2xl font-bold text-cyan-600">R500-R2,000/event</p>
                </div>
              </div>
            </Card>
          )}

          {activeTab === 'qa' && (
            <Card className="p-8 border-2 border-cyan-300 bg-white rounded-lg">
              <h3 className="text-2xl font-bold text-slate-900 mb-6">Intelligent Q&A Management</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h4 className="text-lg font-bold text-slate-900 mb-4">Features</h4>
                  <ul className="space-y-3">
                    <li className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">AI moderation (spam/inappropriate detection)</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">Question clustering (groups similar questions)</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">AI-suggested answers</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">Sentiment analysis</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">Post-event summary with unanswered questions flagged</span>
                    </li>
                  </ul>
                </div>
                <div>
                  <h4 className="text-lg font-bold text-slate-900 mb-4">Business Impact</h4>
                  <div className="space-y-4">
                    <div className="p-4 bg-cyan-50 rounded-lg">
                      <p className="text-sm text-gray-500 uppercase font-semibold mb-1">Pricing</p>
                      <p className="text-2xl font-bold text-cyan-600">R300-R1,000/event</p>
                    </div>
                    <div className="p-4 bg-cyan-50 rounded-lg">
                      <p className="text-sm text-gray-500 uppercase font-semibold mb-1">Customer ROI</p>
                      <p className="text-gray-700">Improves attendee experience, reduces moderator burden, captures leads</p>
                    </div>
                    <div className="p-4 bg-cyan-50 rounded-lg">
                      <p className="text-sm text-gray-500 uppercase font-semibold mb-1">Use Case</p>
                      <p className="text-gray-700">Earnings calls, webinars, virtual conferences, product launches</p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          )}

          {activeTab === 'revenue' && (
            <Card className="p-8 border-2 border-cyan-300 bg-white rounded-lg">
              <h3 className="text-2xl font-bold text-slate-900 mb-6">Events & Webcast Revenue Opportunity</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h4 className="text-lg font-bold text-slate-900 mb-4">Revenue Projections</h4>
                  <div className="space-y-4">
                    <div className="p-4 bg-cyan-50 rounded-lg">
                      <p className="text-sm text-gray-500 uppercase font-semibold mb-1">Year 1</p>
                      <p className="text-2xl font-bold text-cyan-600">R600K-R1.2M</p>
                      <p className="text-sm text-gray-600">(50-100 events/month)</p>
                    </div>
                    <div className="p-4 bg-cyan-50 rounded-lg">
                      <p className="text-sm text-gray-500 uppercase font-semibold mb-1">Year 2</p>
                      <p className="text-2xl font-bold text-cyan-600">R1.7M-R3.4M</p>
                      <p className="text-sm text-gray-600">(150-250 events/month)</p>
                    </div>
                    <div className="p-4 bg-cyan-50 rounded-lg">
                      <p className="text-sm text-gray-500 uppercase font-semibold mb-1">Year 3</p>
                      <p className="text-2xl font-bold text-cyan-600">R3.4M-R6.6M</p>
                      <p className="text-sm text-gray-600">(300-500 events/month)</p>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="text-lg font-bold text-slate-900 mb-4">Key Metrics</h4>
                  <div className="space-y-4">
                    <div className="p-4 bg-green-50 rounded-lg border-l-4 border-l-green-500">
                      <p className="text-sm text-gray-500 uppercase font-semibold mb-1">% of Total Revenue</p>
                      <p className="text-xl font-bold text-green-600">40-50% by Year 3</p>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg border-l-4 border-l-green-500">
                      <p className="text-sm text-gray-500 uppercase font-semibold mb-1">Gross Margin</p>
                      <p className="text-xl font-bold text-green-600">60-70%</p>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg border-l-4 border-l-green-500">
                      <p className="text-sm text-gray-500 uppercase font-semibold mb-1">Advantage</p>
                      <p className="text-gray-700">Leverages existing event business, quick cash flow, high margins</p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          )}
        </div>
      </section>

      {/* Financial Projections Section with Tabs */}
      <section className="py-16 px-12 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <BarChart3 className="w-10 h-10 text-cyan-600" />
            <h2 className="text-4xl font-bold text-slate-900">Financial Projections by Segment</h2>
          </div>

          {/* Tabs */}
          <div className="flex gap-4 mb-8 flex-wrap border-b-2 border-gray-200">
            {['overview', 'year1', 'year2', 'year3'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveFinancialTab(tab)}
                className={`px-6 py-3 font-semibold border-b-4 transition-colors ${
                  activeFinancialTab === tab
                    ? 'border-b-cyan-600 text-cyan-600'
                    : 'border-b-transparent text-gray-600 hover:text-cyan-600'
                }`}
              >
                {tab === 'overview' && 'Overview'}
                {tab === 'year1' && 'Year 1'}
                {tab === 'year2' && 'Year 2'}
                {tab === 'year3' && 'Year 3'}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {activeFinancialTab === 'overview' && (
            <Card className="p-8 border-2 border-cyan-300 bg-white rounded-lg">
              <h3 className="text-2xl font-bold text-slate-900 mb-6">3-Year Revenue Forecast</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b-2 border-gray-300">
                      <th className="text-left py-3 px-4 font-bold text-slate-900">Segment</th>
                      <th className="text-right py-3 px-4 font-bold text-slate-900">Year 1</th>
                      <th className="text-right py-3 px-4 font-bold text-slate-900">Year 2</th>
                      <th className="text-right py-3 px-4 font-bold text-slate-900">Year 3</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-gray-200 bg-cyan-50">
                      <td className="py-3 px-4 font-semibold text-slate-900">Legal Services</td>
                      <td className="text-right py-3 px-4 text-cyan-600 font-bold">R1.95M</td>
                      <td className="text-right py-3 px-4 text-cyan-600 font-bold">R6.57M</td>
                      <td className="text-right py-3 px-4 text-cyan-600 font-bold">R15.41M</td>
                    </tr>
                    <tr className="border-b border-gray-200">
                      <td className="py-3 px-4 font-semibold text-slate-900">Financial Services</td>
                      <td className="text-right py-3 px-4">R150K</td>
                      <td className="text-right py-3 px-4">R630K</td>
                      <td className="text-right py-3 px-4">R1.8M</td>
                    </tr>
                    <tr className="border-b border-gray-200">
                      <td className="py-3 px-4 font-semibold text-slate-900">Healthcare</td>
                      <td className="text-right py-3 px-4">R60K</td>
                      <td className="text-right py-3 px-4">R262.5K</td>
                      <td className="text-right py-3 px-4">R675K</td>
                    </tr>
                    <tr className="border-b border-gray-200">
                      <td className="py-3 px-4 font-semibold text-slate-900">Events & Webcast</td>
                      <td className="text-right py-3 px-4">R120K</td>
                      <td className="text-right py-3 px-4">R540K</td>
                      <td className="text-right py-3 px-4">R1.35M</td>
                    </tr>
                    <tr className="bg-gradient-to-r from-green-50 to-emerald-50 border-t-2 border-green-300">
                      <td className="py-3 px-4 font-bold text-slate-900">TOTAL</td>
                      <td className="text-right py-3 px-4 font-bold text-green-600">R2.28M</td>
                      <td className="text-right py-3 px-4 font-bold text-green-600">R8.0M</td>
                      <td className="text-right py-3 px-4 font-bold text-green-600">R19.24M</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {activeFinancialTab === 'year1' && (
            <Card className="p-8 border-2 border-cyan-300 bg-white rounded-lg">
              <h3 className="text-2xl font-bold text-slate-900 mb-6">Year 1: Market Entry & Validation</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h4 className="text-lg font-bold text-slate-900 mb-4">Revenue by Segment</h4>
                  <div className="space-y-3">
                    <div className="p-3 bg-cyan-50 rounded-lg">
                      <p className="text-sm text-gray-600">Legal Services</p>
                      <p className="text-lg font-bold text-cyan-600">R1.95M (85%)</p>
                    </div>
                    <div className="p-3 bg-cyan-50 rounded-lg">
                      <p className="text-sm text-gray-600">Financial Services</p>
                      <p className="text-lg font-bold text-cyan-600">R150K (7%)</p>
                    </div>
                    <div className="p-3 bg-cyan-50 rounded-lg">
                      <p className="text-sm text-gray-600">Healthcare</p>
                      <p className="text-lg font-bold text-cyan-600">R60K (3%)</p>
                    </div>
                    <div className="p-3 bg-cyan-50 rounded-lg">
                      <p className="text-sm text-gray-600">Events & Webcast</p>
                      <p className="text-lg font-bold text-cyan-600">R120K (5%)</p>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="text-lg font-bold text-slate-900 mb-4">Key Metrics</h4>
                  <div className="space-y-3">
                    <div className="p-3 bg-green-50 rounded-lg border-l-4 border-l-green-500">
                      <p className="text-sm text-gray-600">Total ARR</p>
                      <p className="text-lg font-bold text-green-600">R2.28M</p>
                    </div>
                    <div className="p-3 bg-green-50 rounded-lg border-l-4 border-l-green-500">
                      <p className="text-sm text-gray-600">Gross Margin</p>
                      <p className="text-lg font-bold text-green-600">40-45%</p>
                    </div>
                    <div className="p-3 bg-green-50 rounded-lg border-l-4 border-l-green-500">
                      <p className="text-sm text-gray-600">Gross Profit</p>
                      <p className="text-lg font-bold text-green-600">R912K-R1.0M</p>
                    </div>
                    <div className="p-3 bg-orange-50 rounded-lg border-l-4 border-l-orange-500">
                      <p className="text-sm text-gray-600">Customers</p>
                      <p className="text-lg font-bold text-orange-600">18-20 total</p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          )}

          {activeFinancialTab === 'year2' && (
            <Card className="p-8 border-2 border-cyan-300 bg-white rounded-lg">
              <h3 className="text-2xl font-bold text-slate-900 mb-6">Year 2: Scale & Expansion</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h4 className="text-lg font-bold text-slate-900 mb-4">Revenue by Segment</h4>
                  <div className="space-y-3">
                    <div className="p-3 bg-cyan-50 rounded-lg">
                      <p className="text-sm text-gray-600">Legal Services</p>
                      <p className="text-lg font-bold text-cyan-600">R6.57M (82%)</p>
                    </div>
                    <div className="p-3 bg-cyan-50 rounded-lg">
                      <p className="text-sm text-gray-600">Financial Services</p>
                      <p className="text-lg font-bold text-cyan-600">R630K (8%)</p>
                    </div>
                    <div className="p-3 bg-cyan-50 rounded-lg">
                      <p className="text-sm text-gray-600">Healthcare</p>
                      <p className="text-lg font-bold text-cyan-600">R262.5K (3%)</p>
                    </div>
                    <div className="p-3 bg-cyan-50 rounded-lg">
                      <p className="text-sm text-gray-600">Events & Webcast</p>
                      <p className="text-lg font-bold text-cyan-600">R540K (7%)</p>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="text-lg font-bold text-slate-900 mb-4">Key Metrics</h4>
                  <div className="space-y-3">
                    <div className="p-3 bg-green-50 rounded-lg border-l-4 border-l-green-500">
                      <p className="text-sm text-gray-600">Total ARR</p>
                      <p className="text-lg font-bold text-green-600">R8.0M</p>
                    </div>
                    <div className="p-3 bg-green-50 rounded-lg border-l-4 border-l-green-500">
                      <p className="text-sm text-gray-600">Gross Margin</p>
                      <p className="text-lg font-bold text-green-600">50-55%</p>
                    </div>
                    <div className="p-3 bg-green-50 rounded-lg border-l-4 border-l-green-500">
                      <p className="text-sm text-gray-600">Gross Profit</p>
                      <p className="text-lg font-bold text-green-600">R4.0M-R4.4M</p>
                    </div>
                    <div className="p-3 bg-orange-50 rounded-lg border-l-4 border-l-orange-500">
                      <p className="text-sm text-gray-600">Customers</p>
                      <p className="text-lg font-bold text-orange-600">40-50 total</p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          )}

          {activeFinancialTab === 'year3' && (
            <Card className="p-8 border-2 border-cyan-300 bg-white rounded-lg">
              <h3 className="text-2xl font-bold text-slate-900 mb-6">Year 3: Africa Expansion</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h4 className="text-lg font-bold text-slate-900 mb-4">Revenue by Segment</h4>
                  <div className="space-y-3">
                    <div className="p-3 bg-cyan-50 rounded-lg">
                      <p className="text-sm text-gray-600">Legal Services</p>
                      <p className="text-lg font-bold text-cyan-600">R15.41M (80%)</p>
                    </div>
                    <div className="p-3 bg-cyan-50 rounded-lg">
                      <p className="text-sm text-gray-600">Financial Services</p>
                      <p className="text-lg font-bold text-cyan-600">R1.8M (9%)</p>
                    </div>
                    <div className="p-3 bg-cyan-50 rounded-lg">
                      <p className="text-sm text-gray-600">Healthcare</p>
                      <p className="text-lg font-bold text-cyan-600">R675K (4%)</p>
                    </div>
                    <div className="p-3 bg-cyan-50 rounded-lg">
                      <p className="text-sm text-gray-600">Events & Webcast</p>
                      <p className="text-lg font-bold text-cyan-600">R1.35M (7%)</p>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="text-lg font-bold text-slate-900 mb-4">Key Metrics</h4>
                  <div className="space-y-3">
                    <div className="p-3 bg-green-50 rounded-lg border-l-4 border-l-green-500">
                      <p className="text-sm text-gray-600">Total ARR</p>
                      <p className="text-lg font-bold text-green-600">R19.24M</p>
                    </div>
                    <div className="p-3 bg-green-50 rounded-lg border-l-4 border-l-green-500">
                      <p className="text-sm text-gray-600">Gross Margin</p>
                      <p className="text-lg font-bold text-green-600">55-60%</p>
                    </div>
                    <div className="p-3 bg-green-50 rounded-lg border-l-4 border-l-green-500">
                      <p className="text-sm text-gray-600">Gross Profit</p>
                      <p className="text-lg font-bold text-green-600">R10.6M-R11.5M</p>
                    </div>
                    <div className="p-3 bg-orange-50 rounded-lg border-l-4 border-l-orange-500">
                      <p className="text-sm text-gray-600">Customers</p>
                      <p className="text-lg font-bold text-orange-600">80-100+ across Africa</p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          )}
        </div>
      </section>

      {/* ROI Calculator Section */}
      <section className="py-16 px-12 bg-gradient-to-br from-blue-50 to-cyan-50">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <TrendingUp className="w-10 h-10 text-cyan-600" />
            <h2 className="text-4xl font-bold text-slate-900">Interactive ROI Calculator</h2>
          </div>
          <p className="text-lg text-gray-600 mb-12 max-w-3xl">Play with the assumptions and see the financial impact in real-time.</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {/* Input Section */}
            <Card className="p-8 border-2 border-cyan-300 bg-white rounded-lg">
              <h3 className="text-2xl font-bold text-slate-900 mb-8">Your Assumptions</h3>
              
              <div className="space-y-8">
                {/* Customers */}
                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-3">
                    Number of Customers (Year 1)
                  </label>
                  <input
                    type="range"
                    min="5"
                    max="30"
                    value={roiCustomers}
                    onChange={(e) => setRoiCustomers(parseInt(e.target.value))}
                    className="w-full h-2 bg-cyan-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between items-center mt-3">
                    <span className="text-sm text-gray-600">5 customers</span>
                    <span className="text-2xl font-bold text-cyan-600">{roiCustomers}</span>
                    <span className="text-sm text-gray-600">30 customers</span>
                  </div>
                </div>

                {/* Average Pricing */}
                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-3">
                    Average Monthly Pricing per Customer
                  </label>
                  <input
                    type="range"
                    min="1000"
                    max="3000"
                    step="100"
                    value={roiPricing}
                    onChange={(e) => setRoiPricing(parseInt(e.target.value))}
                    className="w-full h-2 bg-cyan-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between items-center mt-3">
                    <span className="text-sm text-gray-600">R1,000</span>
                    <span className="text-2xl font-bold text-cyan-600">R{roiPricing.toLocaleString()}</span>
                    <span className="text-sm text-gray-600">R3,000</span>
                  </div>
                </div>

                {/* Monthly Cost */}
                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-3">
                    Total Monthly Platform Cost
                  </label>
                  <input
                    type="range"
                    min="8000"
                    max="20000"
                    step="1000"
                    value={roiMonthlyCost}
                    onChange={(e) => setRoiMonthlyCost(parseInt(e.target.value))}
                    className="w-full h-2 bg-cyan-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between items-center mt-3">
                    <span className="text-sm text-gray-600">R8,000</span>
                    <span className="text-2xl font-bold text-cyan-600">R{roiMonthlyCost.toLocaleString()}</span>
                    <span className="text-sm text-gray-600">R20,000</span>
                  </div>
                </div>
              </div>
            </Card>

            {/* Results Section */}
            <Card className="p-8 border-2 border-cyan-300 bg-white rounded-lg">
              <h3 className="text-2xl font-bold text-slate-900 mb-8">Financial Impact</h3>
              
              <div className="space-y-6">
                {/* Monthly Metrics */}
                <div className="p-4 bg-gradient-to-br from-cyan-50 to-blue-50 rounded-lg">
                  <p className="text-xs text-gray-500 uppercase font-semibold mb-2">Monthly Revenue</p>
                  <p className="text-3xl font-bold text-cyan-600">R{monthlyRevenue.toLocaleString()}</p>
                </div>

                <div className="p-4 bg-gradient-to-br from-cyan-50 to-blue-50 rounded-lg">
                  <p className="text-xs text-gray-500 uppercase font-semibold mb-2">Monthly Gross Profit</p>
                  <p className="text-3xl font-bold text-cyan-600">R{monthlyGrossProfit.toLocaleString()}</p>
                  <p className="text-sm text-gray-600 mt-2">Gross Margin: {monthlyGrossMargin}%</p>
                </div>

                {/* Annual Metrics */}
                <div className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg border-2 border-green-300">
                  <p className="text-xs text-gray-500 uppercase font-semibold mb-2">Year 1 Revenue (ARR)</p>
                  <p className="text-3xl font-bold text-green-600">R{yearlyRevenue.toLocaleString()}</p>
                </div>

                <div className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg border-2 border-green-300">
                  <p className="text-xs text-gray-500 uppercase font-semibold mb-2">Year 1 Gross Profit</p>
                  <p className="text-3xl font-bold text-green-600">R{yearlyGrossProfit.toLocaleString()}</p>
                </div>

                {/* Break-even */}
                <div className="p-4 bg-orange-50 rounded-lg">
                  <p className="text-xs text-gray-500 uppercase font-semibold mb-2">Break-Even Point</p>
                  <p className="text-xl font-bold text-orange-600">{breakEvenCustomers} customers needed</p>
                  <p className="text-sm text-gray-600 mt-1">You have {Math.max(0, roiCustomers - breakEvenCustomers)} customers above break-even</p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Risk Register Section */}
      <section className="py-16 px-12 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <Shield className="w-10 h-10 text-cyan-600" />
            <h2 className="text-4xl font-bold text-slate-900">Risk Register & Mitigation</h2>
          </div>
          <p className="text-lg text-gray-600 mb-12 max-w-3xl">We've identified the top 5 risks and have specific mitigation strategies for each.</p>
          
          <div className="space-y-4">
            {risks.map((risk, idx) => (
              <Card key={idx} className="border-2 border-gray-200 rounded-lg overflow-hidden hover:border-cyan-400 transition-colors">
                <div className="p-6 bg-white">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-slate-900 mb-3">{risk.risk}</h3>
                      <div className="grid grid-cols-3 gap-4 mb-4">
                        <div>
                          <p className="text-xs text-gray-500 uppercase font-semibold">Probability</p>
                          <p className={`text-sm font-bold ${risk.probability === 'High' ? 'text-red-600' : risk.probability === 'Medium' ? 'text-orange-600' : 'text-green-600'}`}>
                            {risk.probability}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 uppercase font-semibold">Impact</p>
                          <p className={`text-sm font-bold ${risk.impact === 'High' ? 'text-red-600' : 'text-orange-600'}`}>
                            {risk.impact}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 uppercase font-semibold">Risk Level</p>
                          <p className="text-sm font-bold text-cyan-600">
                            {risk.probability === 'High' || risk.impact === 'High' ? 'Medium-High' : 'Medium'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="pt-4 border-t border-gray-200">
                    <p className="text-xs text-gray-500 uppercase font-semibold mb-2">Mitigation Strategy</p>
                    <p className="text-sm text-gray-700">{risk.mitigation}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <Card className="mt-8 p-8 border-l-4 border-l-cyan-500 bg-gradient-to-r from-cyan-50 to-blue-50 rounded-lg">
            <h3 className="text-xl font-bold text-slate-900 mb-4">Overall Risk Assessment</h3>
            <p className="text-gray-700 mb-4">
              The ChorusCall.ai project has <strong>Medium overall risk</strong> with clear mitigation strategies for each identified risk. The biggest risks (customer acquisition, execution) are addressable through experienced hiring and phased rollout. The smallest risks (platform outages, regulatory changes) have contingency plans in place.
            </p>
            <p className="text-gray-700">
              <strong>Key Risk Mitigators:</strong> Warm lead pipeline from existing Chorus Call customers, proven AI platforms with strong track records, conservative Year 1 targets, and experienced team with compliance expertise.
            </p>
          </Card>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 px-12 bg-gray-50">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <FileText className="w-10 h-10 text-cyan-600" />
            <h2 className="text-4xl font-bold text-slate-900">Frequently Asked Questions</h2>
          </div>
          <p className="text-lg text-gray-600 mb-12">Common questions from directors and stakeholders.</p>
          
          {/* Category Tabs */}
          <div className="flex gap-4 mb-8 flex-wrap">
            {Object.keys(faqData).map((category) => (
              <button
                key={category}
                onClick={() => {
                  setActiveFaqCategory(category);
                  setExpandedFaq(null);
                }}
                className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                  activeFaqCategory === category
                    ? 'bg-cyan-600 text-white'
                    : 'bg-white text-slate-900 border-2 border-gray-200 hover:border-cyan-400'
                }`}
              >
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </button>
            ))}
          </div>

          {/* FAQ Items */}
          <div className="space-y-4">
            {faqData[activeFaqCategory as keyof typeof faqData].map((item: any, idx: number) => (
              <Card key={idx} className="border-2 border-gray-200 rounded-lg overflow-hidden bg-white">
                <button
                  onClick={() => setExpandedFaq(expandedFaq === idx ? null : idx)}
                  className="w-full p-6 text-left hover:bg-gray-50 transition-colors flex items-start justify-between"
                >
                  <h3 className="text-lg font-bold text-slate-900 flex-1">{item.q}</h3>
                  <ChevronDown
                    className={`w-5 h-5 text-cyan-600 flex-shrink-0 ml-4 transition-transform ${
                      expandedFaq === idx ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {expandedFaq === idx && (
                  <div className="px-6 pb-6 border-t border-gray-200 bg-gradient-to-br from-cyan-50 to-blue-50">
                    <p className="text-gray-700">{item.a}</p>
                  </div>
                )}
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20 px-12 bg-gradient-to-r from-slate-900 to-slate-800 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-6">The Window Is Closing</h2>
          <p className="text-xl text-gray-100 mb-8">
            Competitors are moving fast. Customer expectations are changing. The revenue opportunity is significant. Chorus Call has unique advantages to win—but only if we move now.
          </p>
          <div className="flex gap-4 justify-center">
            <Button size="lg" className="bg-cyan-500 hover:bg-cyan-600 text-white">
              Approve Phase 1 <Rocket className="ml-2 w-4 h-4" />
            </Button>
            <Button size="lg" variant="outline" className="text-white border-white hover:bg-white/10">
              Schedule Discussion <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-12 bg-gray-900 text-gray-400">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <h4 className="text-white font-bold mb-4">ChorusCall.ai</h4>
              <p className="text-sm">Transform Chorus Call into an AI-powered platform company</p>
            </div>
            <div>
              <h4 className="text-white font-bold mb-4">Verticals</h4>
              <ul className="text-sm space-y-2">
                <li><a href="#" className="hover:text-white">Legal Services</a></li>
                <li><a href="#" className="hover:text-white">Financial Services</a></li>
                <li><a href="#" className="hover:text-white">Healthcare</a></li>
                <li><a href="#" className="hover:text-white">Events & Webcast</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold mb-4">Contact</h4>
              <p className="text-sm">[Your Name]</p>
              <p className="text-sm">[Your Email]</p>
              <p className="text-sm">[Your Phone]</p>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-sm">
            <p>&copy; 2026 ChorusCall.ai. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
