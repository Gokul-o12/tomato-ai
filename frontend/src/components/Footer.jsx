import React from 'react';
import { Sprout } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t bg-white mt-auto">
      <div className="mx-auto w-full max-w-screen-xl p-6 md:flex md:items-center md:justify-between">
        
        {/* Left Side: Logo & Copyright */}
        <span className="text-sm text-slate-500 sm:text-center flex items-center gap-2">
          <div className="bg-primary/10 p-1 rounded-md">
            <Sprout className="h-4 w-4 text-green-600" />
          </div>
          <span>
            © {currentYear} <span className="font-semibold text-slate-700">CropGuard AI™</span>. All Rights Reserved.
          </span>
        </span>

        {/* Right Side: Links */}
        <ul className="flex flex-wrap items-center mt-3 text-sm font-medium text-slate-500 sm:mt-0">
          <li>
            <a href="#" className="hover:text-slate-900 transition-colors me-4 md:me-6">About</a>
          </li>
          <li>
            <a href="#" className="hover:text-slate-900 transition-colors me-4 md:me-6">Privacy Policy</a>
          </li>
          <li>
            <a href="#" className="hover:text-slate-900 transition-colors">Contact Support</a>
          </li>
        </ul>
      </div>
    </footer>
  );
}