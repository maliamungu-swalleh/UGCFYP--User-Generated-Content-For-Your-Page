import type { PublicRouteKey } from '@/src/types/discovery';
import { BrandMark } from '@/src/components/shared/BrandMark';
import { PWAInstallButton } from '@/src/components/shared/PWAControls';

interface PublicFooterProps {
  onNavigate: (route: PublicRouteKey) => void;
  isAuthenticated?: boolean;
}

export function PublicFooter({ onNavigate, isAuthenticated = false }: PublicFooterProps) {
  const linkBtn = (route: PublicRouteKey, label: string) => (
    <button
      key={route + label}
      type="button"
      onClick={() => onNavigate(route)}
      className="text-left text-sm text-slate-300 hover:text-white transition-colors cursor-pointer"
    >
      {label}
    </button>
  );

  return (
    <footer className="bg-navy text-slate-200 border-t border-slate-800">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-5">
          {/* Brand column */}
          <div className="lg:col-span-2 space-y-4">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 rounded-md"
            >
              <BrandMark inverted />
            </button>
            <p className="max-w-sm text-sm leading-relaxed text-slate-300">
              User Generated Content For You Platform — connecting Creative professionals
              (Creators and Musicians) with Businesses (Brands, Agencies, and Record Labels)
              through transparent public profiles.
            </p>
            <div className="pt-1">
              <PWAInstallButton />
            </div>
          </div>

          {/* Discovery */}
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-white">Discovery</h2>
            <nav aria-label="Footer discovery links" className="flex flex-col gap-2.5">
              {linkBtn('explore', 'Explore')}
              {linkBtn('yellow_pages', 'Yellow Pages')}
              {linkBtn('for_creatives', 'For Creatives')}
              {linkBtn('for_businesses', 'For Businesses')}
              {linkBtn('how_it_works', 'How It Works')}
              {linkBtn('features', 'Features')}
            </nav>
          </div>

          {/* Company */}
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-white">Company</h2>
            <nav aria-label="Footer company links" className="flex flex-col gap-2.5">
              {linkBtn('about', 'About')}
              {linkBtn('pricing', 'Pricing')}
              {linkBtn('help', 'Help Center')}
              {linkBtn('contact', 'Contact')}
            </nav>
          </div>

          {/* Account & Legal */}
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-white">Account &amp; Legal</h2>
            <nav aria-label="Footer account and legal links" className="flex flex-col gap-2.5">
              {isAuthenticated ? (
                linkBtn('account', 'Account & Security')
              ) : (
                <>
                  {linkBtn('login', 'Sign In')}
                  {linkBtn('register', 'Create Account')}
                </>
              )}
              {linkBtn('verify_email', 'Verify Email')}
              {linkBtn('terms', 'Terms')}
              {linkBtn('privacy', 'Privacy')}
            </nav>
            <p className="pt-3 text-xs leading-relaxed text-slate-400">
              Built for Creators, Musicians, Brands, Agencies, and Record Labels.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-slate-800 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} UGCFYP (User Generated Content For You Platform). All rights reserved.</p>
          <p>International creator economy platform · Interactive preview</p>
        </div>
      </div>
    </footer>
  );
}
