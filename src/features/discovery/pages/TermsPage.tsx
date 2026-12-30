import { Card } from '@/src/components/ui/card';

export function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 space-y-10">
      <header className="space-y-3 border-b border-border pb-6">
        <p className="text-sm font-semibold text-primary">Legal</p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
          Terms of Service
        </h1>
        <p className="text-sm text-muted-foreground">
          Demonstration legal copy for the UGCFYP frontend preview · Effective December 2026
        </p>
      </header>

      <Card className="p-6 sm:p-8 rounded-2xl space-y-8 text-sm sm:text-base leading-relaxed text-muted-foreground">
        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-foreground">1. Purpose of This Preview</h2>
          <p>
            UGCFYP (User Generated Content For You Platform) provides a public frontend experience
            for learning about the platform, browsing demonstration profiles, and previewing account
            workflows. No live financial transactions, binding agreements, or backend user
            registrations occur in this frontend preview.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-foreground">2. Public Profile Families</h2>
          <p>
            Profiles displayed publicly are categorized under Creative (Creator, Musician) and
            Business (Brand, Agency, Record Label) families. Demonstration profiles are sample data
            and do not represent endorsements or real commercial commitments.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-foreground">3. Acceptable Public Use</h2>
          <p>
            Visitors agree not to scrape private data, impersonate real individuals or
            organizations, or misrepresent demonstration profiles as verified commercial accounts.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-foreground">4. Account Access &amp; Optional Membership</h2>
          <p>
            Core earning opportunities remain accessible without a paid subscription requirement.
            Details for optional Membership features and billing are available privately inside an
            authenticated account.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-foreground">5. Updates Before Launch</h2>
          <p>
            Final production Terms of Service will replace this sample preview text prior to public
            backend launch on Laravel 13.
          </p>
        </section>
      </Card>
    </div>
  );
}
