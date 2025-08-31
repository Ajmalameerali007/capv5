
import React, { useEffect } from 'react';
import { CarBodyType, View } from '../types';
import { useApp } from '../hooks/useAuth';
import { Icon } from '../components/Icons';
import { WHATSAPP_LINK } from '../constants';

interface HomePageProps {
  onNavigateToCatalogueWithFilter: (filter: { bodyTypes?: CarBodyType[], minPrice?: number, minSeats?: number }) => void;
  onNavigate: (view: View) => void;
}

const CategoryCard: React.FC<{title: string, description: string, onClick: () => void}> = ({ title, description, onClick }) => (
    <a href="#" onClick={(e) => { e.preventDefault(); onClick(); }} className="group flex flex-col h-full justify-between rounded-2xl bg-white ring-1 ring-slate-200/70 p-6 md:p-8 shadow-sm hover:shadow-soft hover:-translate-y-0.5 transition-all">
        <div>
            <h3 className="text-slate-900 font-semibold text-lg">{title}</h3>
            <p className="text-sm text-slate-600 mt-1">{description}</p>
        </div>
        <div className="mt-6 inline-flex items-center gap-1 text-slate-900 font-medium group-hover:gap-2 transition-all">
            Explore <span className="transition-transform">&rarr;</span>
        </div>
    </a>
);


const HomePage: React.FunctionComponent<HomePageProps> = ({ onNavigateToCatalogueWithFilter, onNavigate }) => {
  const { settings } = useApp();

  useEffect(() => {
    const io = new IntersectionObserver((entries)=>{
      entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('show'); io.unobserve(e.target); } });
    }, {threshold: .1});
    document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
    
    return () => {
        document.querySelectorAll('.reveal').forEach(el => io.unobserve(el));
    };
  }, []);

  return (
    <>
      <section className="bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 md:px-10 py-16 md:py-24 grid md:grid-cols-2 gap-10 items-center">
            {/* Left Text Column */}
            <div className="reveal">
                <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                  FAST • FRIENDLY • TRANSPARENT
                </span>
                <h1 className="mt-4 max-w-xl text-5xl md:text-6xl font-extrabold leading-[1.05] tracking-tight text-slate-900" dangerouslySetInnerHTML={{ __html: settings.heroTitle }} />
                <p className="mt-4 max-w-lg text-lg text-slate-600">{settings.heroSubtitle}</p>

                <div className="mt-8 flex flex-wrap gap-4">
                    <a href="#" onClick={(e) => {e.preventDefault(); onNavigate('catalogue')}} className="inline-flex items-center gap-2 rounded-full bg-brand-yellow px-6 py-3 font-semibold text-slate-900 hover:brightness-95 active:brightness-90 focus:outline-none focus:ring-4 focus:ring-brand-yellow/50">
                      Check Availability
                    </a>
                    <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-6 py-3 text-slate-900 font-semibold hover:border-slate-300 focus:outline-none focus:ring-4 focus:ring-brand-yellow/50">
                        <Icon name="whatsapp" className="w-5 h-5" />
                        WhatsApp Quick-Quote
                    </a>
                </div>
            </div>

            {/* Right Media Column */}
            <div className="relative rounded-3xl overflow-hidden shadow-softLg reveal">
                <img src={settings.heroImageUrl} alt="Premium rental car in Abu Dhabi" className="w-full h-[420px] md:h-[520px] object-cover" loading="eager" fetchPriority="high" />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/10 to-transparent"></div>
            </div>
        </div>
        {/* Trust Bar */}
        <div className="max-w-7xl mx-auto px-6 md:px-10 pb-16 md:pb-24">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm text-slate-600 border-t border-slate-200 pt-8 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
              <div className="flex items-center gap-2 justify-center pt-4 sm:pt-0"><Icon name="star" className="w-5 h-5 text-amber-400 fill-current" />4.8/5 • 1,200+ reviews</div>
              <div className="flex items-center gap-2 justify-center pt-4 sm:pt-0 sm:pl-6"><Icon name="shield-check" className="w-5 h-5 text-green-500" />No Hidden Fees</div>
              <div className="flex items-center gap-2 justify-center pt-4 sm:pt-0 sm:pl-6"><Icon name="whatsapp" className="w-5 h-5 text-green-500" />24/7 Support</div>
            </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 md:py-24 bg-slate-100/50 border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 text-center">How it works</h2>
            <div className="mt-10 grid md:grid-cols-3 gap-6 md:gap-8">
                {settings.howItWorksSteps.map((step, index) => (
                    <div key={index} className="group bg-white rounded-2xl ring-1 ring-slate-200/70 p-6 md:p-8 shadow-sm hover:shadow-soft transition-shadow text-center h-full flex flex-col">
                        <div className="mx-auto size-10 grid place-content-center rounded-full bg-slate-100 text-slate-900 font-semibold mb-4">
                            0{index + 1}
                        </div>
                        <h3 className="font-semibold text-slate-900 text-lg">{step.title}</h3>
                        <p className="mt-1 text-sm text-slate-600">{step.description}</p>
                    </div>
                ))}
            </div>
        </div>
      </section>
      
      {/* Popular Categories */}
       <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 text-center">Popular categories</h2>
          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-7">
            <CategoryCard title="Sedan" description="Comfort & efficiency" onClick={() => onNavigateToCatalogueWithFilter({ bodyTypes: [CarBodyType.Sedan] })}/>
            <CategoryCard title="SUV" description="Space & power" onClick={() => onNavigateToCatalogueWithFilter({ bodyTypes: [CarBodyType.SUV] })}/>
            <CategoryCard title="7‑Seater" description="Family & groups" onClick={() => onNavigateToCatalogueWithFilter({ minSeats: 7 })}/>
            <CategoryCard title="Luxury" description="Premium experience" onClick={() => onNavigateToCatalogueWithFilter({ minPrice: 250 })}/>
          </div>
        </div>
      </section>
    </>
  );
};

export default HomePage;