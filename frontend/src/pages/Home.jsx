import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sparkles,
  Compass,
  Globe2,
  ShieldCheck,
  Printer,
  ArrowRight,
  Clock,
  Orbit,
  Star,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { useAuth } from '../hooks/useAuth';

const FEATURES = [
  {
    icon: Orbit,
    title: 'Real Ephemeris Calculations',
    description:
      'Every chart is computed live via the Free Astrology API using topocentric and sidereal Lahiri coordinates.',
  },
  {
    icon: Globe2,
    title: 'Global Geocoding & Timezones',
    description:
      'Search any birthplace worldwide with OpenStreetMap Nominatim and automatic historical UTC offset resolution.',
  },
  {
    icon: ShieldCheck,
    title: 'Encrypted Private Archive',
    description:
      'Your birth records and generated charts are stored in your personal MongoDB vault behind HTTP-only JWT sessions.',
  },
  {
    icon: Printer,
    title: 'Print-Ready Chart Dossiers',
    description:
      'Review structured planetary cards, zodiac degrees, retrograde states, and export clean print layouts anytime.',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Enter Birth Coordinates',
    description:
      'Provide the exact date, 24-hour time, and search your birthplace anywhere on Earth to lock in latitude and longitude.',
  },
  {
    step: '02',
    title: 'Confirm Timezone & System',
    description:
      'Verify the UTC offset for your birth date and select your preferred Ayanamsha reference frame.',
  },
  {
    step: '03',
    title: 'Receive Cosmic Blueprint',
    description:
      'View your Ascendant, full zodiacal longitudes, sign degrees, and retrograde statuses saved to your dashboard.',
  },
];

const BENEFITS = [
  {
    icon: Compass,
    title: 'Precision to Arcseconds',
    text: 'Exact full degree and normalized sign-degree readings displayed in degrees, minutes, and seconds.',
  },
  {
    icon: Clock,
    title: 'Instant Historical Recall',
    text: 'Revisit past birth charts for yourself, family, or clients from a calm, distraction-free SaaS workspace.',
  },
  {
    icon: Star,
    title: 'Transparent Data Provenance',
    text: 'Zero fabricated predictions—every figure comes straight from verified astronomical API outputs.',
  },
];

export default function Home() {
  const { isAuthenticated } = useAuth();
  const primaryCtaPath = isAuthenticated ? '/birth-details' : '/register';

  return (
    <div className="min-h-screen flex flex-col relative z-10">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-16 pb-24 sm:pt-24 sm:pb-32 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="inline-flex items-center gap-2 rounded-full border border-[#D8B46A]/35 bg-[#D8B46A]/10 px-4 py-1.5 text-xs font-medium text-[#EAD19A] mb-8"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Precision Sidereal & Planetary Ephemeris Engine</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08 }}
            className="font-display text-4xl sm:text-6xl lg:text-7xl font-semibold tracking-tight text-slate-50 leading-[1.08]"
          >
            Discover the Cosmic Blueprint{' '}
            <span className="bg-gradient-to-r from-[#EAD19A] via-[#D8B46A] to-violet-300 bg-clip-text text-transparent">
              of Your Life.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.16 }}
            className="mt-6 mx-auto max-w-2xl text-base sm:text-lg text-slate-300 leading-relaxed"
          >
            AstroVerse transforms exact birth time and global coordinates into structured,
            astronomically accurate birth chart reports—capturing your Ascendant, planetary
            longitudes, retrograde cycles, and Ayanamsha alignment.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.24 }}
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link to={primaryCtaPath} className="cosmic-btn-primary px-7 py-3.5 text-sm">
              <span>Generate Your Birth Chart</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to={isAuthenticated ? '/dashboard' : '/login'}
              className="cosmic-btn-secondary px-7 py-3.5 text-sm"
            >
              <span>{isAuthenticated ? 'Open Dashboard' : 'Sign In to Workspace'}</span>
            </Link>
          </motion.div>

          {/* Subtle Ephemeris Preview Strip */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.32 }}
            className="mt-16 cosmic-glass rounded-2xl p-6 sm:p-8 text-left grid grid-cols-2 md:grid-cols-4 gap-6"
          >
            <div>
              <p className="text-[11px] uppercase tracking-widest text-slate-400">API Engine</p>
              <p className="mt-1 font-display text-xl text-[#EAD19A]">Free Astrology API</p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-widest text-slate-400">Geocoding</p>
              <p className="mt-1 font-display text-xl text-slate-100">OpenStreetMap Live</p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-widest text-slate-400">Ayanamsha</p>
              <p className="mt-1 font-display text-xl text-slate-100">Lahiri & Tropical</p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-widest text-slate-400">Security</p>
              <p className="mt-1 font-display text-xl text-slate-100">HTTP-Only JWT Vault</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 border-t border-white/[0.06]">
        <div className="mx-auto max-w-6xl">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D8B46A]">
              Platform Capabilities
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-semibold text-slate-100">
              Built for Astronomical Precision
            </h2>
            <p className="mt-3 text-sm text-slate-400">
              Designed like a modern observatory workspace—clean data, verified coordinates, and
              zero guesswork.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURES.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="cosmic-glass-subtle rounded-2xl p-6 hover:border-[#D8B46A]/35 transition-all duration-200"
              >
                <div className="h-10 w-10 rounded-xl bg-violet-500/15 border border-violet-400/25 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-[#D8B46A]" />
                </div>
                <h3 className="font-display text-xl font-semibold text-slate-100">{title}</h3>
                <p className="mt-2 text-xs text-slate-400 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="py-20 px-4 sm:px-6 lg:px-8 bg-[#0B0F21]/50 border-t border-white/[0.06]"
      >
        <div className="mx-auto max-w-6xl">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D8B46A]">
              Workflow
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-semibold text-slate-100">
              From Birth Moment to Structured Chart
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STEPS.map((item) => (
              <div key={item.step} className="cosmic-glass rounded-2xl p-7 relative">
                <span className="font-display text-4xl font-bold text-[#D8B46A]/30">
                  {item.step}
                </span>
                <h3 className="mt-3 font-display text-2xl font-semibold text-slate-100">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm text-slate-400 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Astrology Benefits */}
      <section id="benefits" className="py-20 px-4 sm:px-6 lg:px-8 border-t border-white/[0.06]">
        <div className="mx-auto max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D8B46A]">
              Why AstroVerse
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-semibold text-slate-100 leading-tight">
              Clarity Without Clutter
            </h2>
            <p className="mt-4 text-sm text-slate-300 leading-relaxed">
              Most astrology tools bury raw planetary geometry beneath generic horoscopes.
              AstroVerse presents authentic astronomical positions in an executive, print-ready
              format you can trust.
            </p>
            <div className="mt-7">
              <Link to={primaryCtaPath} className="cosmic-btn-primary">
                <span>Create Free Account</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {BENEFITS.map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="cosmic-glass-subtle rounded-2xl p-5 flex items-start gap-4"
              >
                <div className="h-10 w-10 rounded-xl bg-[#D8B46A]/15 border border-[#D8B46A]/30 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-[#D8B46A]" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-semibold text-slate-100">{title}</h3>
                  <p className="mt-1 text-xs sm:text-sm text-slate-400 leading-relaxed">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-white/[0.08] bg-[#060813] py-10 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 text-[#D8B46A]" />
            <span className="font-display text-lg font-semibold text-slate-200">
              Astro<span className="text-[#D8B46A]">Verse</span>
            </span>
            <span className="text-xs text-slate-500 ml-2">
              © {new Date().getFullYear()} AstroVerse
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400">
            <a href="/#features" className="hover:text-[#D8B46A] transition-colors">
              Features
            </a>
            <a href="/#how-it-works" className="hover:text-[#D8B46A] transition-colors">
              How It Works
            </a>
            <Link to="/login" className="hover:text-[#D8B46A] transition-colors">
              Sign In
            </Link>
            <Link to="/register" className="hover:text-[#D8B46A] transition-colors">
              Register
            </Link>
            <Link to="/birth-details" className="hover:text-[#D8B46A] transition-colors">
              Generate Chart
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
