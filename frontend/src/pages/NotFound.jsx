import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import Navbar from '../components/Navbar';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col relative z-10">
      <Navbar />
      <div className="flex-1 flex flex-col items-center justify-center px-4 text-center">
        <div className="h-16 w-16 rounded-2xl bg-violet-500/15 border border-violet-400/25 flex items-center justify-center mb-6">
          <Compass className="w-8 h-8 text-[#D8B46A]" />
        </div>
        <h1 className="font-display text-5xl font-semibold text-slate-100">404</h1>
        <p className="mt-2 text-lg text-slate-300">These coordinates lie outside our star map.</p>
        <p className="mt-1 text-sm text-slate-400 max-w-md">
          The page you are looking for does not exist or has shifted orbit.
        </p>
        <Link to="/" className="mt-7 cosmic-btn-primary">
          <ArrowLeft className="w-4 h-4" />
          <span>Return Home</span>
        </Link>
      </div>
    </div>
  );
}
