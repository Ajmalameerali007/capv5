
import React from 'react';
import { View } from '../types';
import { CONTACT_EMAIL, CONTACT_PHONE, BUSINESS_HOURS, LOCATION_ADDRESS, WHATSAPP_LINK } from '../constants';
import { Icon } from './Icons';


interface FooterProps {
  onNavigate: (view: View) => void;
}

const Footer: React.FunctionComponent<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white hidden md:block">
      <div className="max-w-7xl mx-auto px-6 md:px-10 py-12 md:py-16 grid md:grid-cols-4 gap-10 md:gap-14">
        {/* Column 1: Brand */}
        <div>
           <a href="#" onClick={(e) => {e.preventDefault(); onNavigate('home')}} className="flex items-center gap-2 font-extrabold text-xl text-slate-900">
              <span className="inline-block h-3 w-3 rounded-full bg-brand-yellow"></span>
              Capital Rental Cars
            </a>
          <p className="text-slate-600 mt-3 max-w-sm text-sm/6">Seamless booking with a quality-checked fleet and 24/7 support.</p>
           <div className="mt-4 flex gap-3 text-slate-500">
              <a href="#" aria-label="X/Twitter" className="size-10 grid place-content-center rounded-full border border-slate-200 hover:bg-slate-100 transition-colors"><Icon name="x-twitter" className="w-5 h-5"/></a>
              <a href="#" aria-label="Instagram" className="size-10 grid place-content-center rounded-full border border-slate-200 hover:bg-slate-100 transition-colors"><Icon name="instagram" className="w-5 h-5"/></a>
              <a href="#" aria-label="Facebook" className="size-10 grid place-content-center rounded-full border border-slate-200 hover:bg-slate-100 transition-colors"><Icon name="facebook" className="w-5 h-5"/></a>
              <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="size-10 grid place-content-center rounded-full border border-slate-200 hover:bg-slate-100 transition-colors"><Icon name="whatsapp" className="w-5 h-5"/></a>
            </div>
        </div>
        
        {/* Column 2: Links */}
        <div>
          <h4 className="font-semibold text-slate-900">Links</h4>
          <ul className="mt-3 space-y-3 text-sm">
            <li><a href="#" onClick={(e) => {e.preventDefault(); onNavigate('home');}} className="text-slate-800 hover:text-black hover:underline">Home</a></li>
            <li><a href="#" onClick={(e) => {e.preventDefault(); onNavigate('catalogue');}} className="text-slate-800 hover:text-black hover:underline">Explore Cars</a></li>
            <li><a href="#" onClick={(e) => {e.preventDefault(); onNavigate('profile');}} className="text-slate-800 hover:text-black hover:underline">My Profile</a></li>
          </ul>
        </div>

        {/* Column 3: Legal */}
        <div>
          <h4 className="font-semibold text-slate-900">Legal</h4>
          <ul className="mt-3 space-y-3 text-sm">
            <li><a href="#" onClick={(e) => {e.preventDefault(); onNavigate('privacy');}} className="text-slate-800 hover:text-black hover:underline">Privacy Policy</a></li>
            <li><a href="#" onClick={(e) => {e.preventDefault(); onNavigate('terms');}} className="text-slate-800 hover:text-black hover:underline">Terms of Service</a></li>
          </ul>
        </div>
        
        {/* Column 4: Contact */}
        <div>
          <h4 className="font-semibold text-slate-900">Contact</h4>
          <ul className="mt-3 space-y-3 text-sm text-slate-600">
            <li>{LOCATION_ADDRESS}</li>
            <li>{BUSINESS_HOURS}</li>
            <li><a href={`mailto:${CONTACT_EMAIL}`} className="text-slate-800 hover:underline">{CONTACT_EMAIL}</a></li>
            <li className="font-semibold text-slate-900"><a href={`tel:${CONTACT_PHONE}`} className="hover:underline">{CONTACT_PHONE}</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-200 py-6 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} Capital Rental Cars. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;