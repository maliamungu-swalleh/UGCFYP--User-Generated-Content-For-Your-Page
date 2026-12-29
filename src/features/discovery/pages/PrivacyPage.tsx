import { Card } from '@/src/components/ui/card';

export function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 space-y-10">
      <header className="space-y-3 border-b border-border pb-6">
        <p className="text-sm font-semibold text-primary">Legal</p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
          Privacy Policy
        </h1>
        <p className="text-sm text-muted-foreground">
          Demonstration privacy summary for the UGCFYP frontend preview · Effective December 2026
        </p>
      </header>

      <Card className="p-6 sm:p-8 rounded-2xl space-y-8 text-sm sm:text-base leading-relaxed text-muted-foreground">
        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-foreground">1. Public vs. Private Information</h2>
          <p>
            UGCFYP strictly separates public profile projections from private account information.
            Public visitors may only view intentionally public fields: display name, handle,
            biography, categories, niches, genres, optional public location, website, external
            links, and public showcase items.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-foreground">2. Never Displayed Publicly</h2>
          <p>
            Private email addresses, passwords, authentication credentials, private contact details,
            wallet balances, transaction histories, private documents, private workspace data,
            private settings, and unpublished profiles are excluded from Guest Discovery.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-foreground">3. Server-Side Enforcement</h2>
          <p>
            In this frontend preview, TypeScript types and demonstration filters model this privacy
            boundary for inspection only. In production, access control and explicit allowlist
            serialization will be enforced server-side in Laravel 13 — never relying solely on
            client-side UI hiding.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-foreground">4. Local Browser Preferences</h2>
          <p>
            This preview stores no personal tracking profiles and sends no form submissions to
            external services. Only display preferences, public directory bookmarks, and non-sensitive
            preview workspace state are saved locally in your browser.
          </p>
        </section>
      </Card>
    </div>
  );
}
