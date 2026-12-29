import * as React from 'react';
import { ArrowRight, ChevronDown, Mail, Search, SearchX } from 'lucide-react';
import type { PublicRouteKey } from '@/src/types/discovery';
import { HELP_ARTICLES, HELP_CATEGORIES, HOME_FAQS } from '@/src/features/discovery/data/siteContent';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { cn } from '@/src/lib/utils';

interface HelpCenterPageProps {
  onNavigate: (route: PublicRouteKey) => void;
}

export function HelpCenterPage({ onNavigate }: HelpCenterPageProps) {
  const [query, setQuery] = React.useState('');
  const [category, setCategory] = React.useState<(typeof HELP_CATEGORIES)[number]>('All');
  const [selectedArticleId, setSelectedArticleId] = React.useState<string | null>(
    HELP_ARTICLES[0]?.id ?? null,
  );
  const [openFaq, setOpenFaq] = React.useState<string | null>(HOME_FAQS[0]?.id ?? null);

  const normalized = query.trim().toLowerCase();

  const matchingArticles = React.useMemo(() => {
    return HELP_ARTICLES.filter((article) => {
      if (category !== 'All' && article.category !== category) return false;
      if (!normalized) return true;
      return (
        article.title.toLowerCase().includes(normalized) ||
        article.summary.toLowerCase().includes(normalized) ||
        article.category.toLowerCase().includes(normalized) ||
        article.body.some((p) => p.toLowerCase().includes(normalized))
      );
    });
  }, [category, normalized]);

  const activeArticle =
    matchingArticles.find((a) => a.id === selectedArticleId) ?? matchingArticles[0] ?? null;

  return (
    <div className="pb-16 sm:pb-24">
      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 space-y-8">
          <div className="max-w-2xl space-y-4">
            <p className="text-sm font-semibold text-primary">Help Center</p>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-foreground leading-[1.08]">
              Guides, answers, and platform documentation.
            </h1>
            <p className="text-base sm:text-lg leading-relaxed text-muted-foreground">
              Search guides on public discovery, the Yellow Pages directory, profile families,
              account modes, bookings, wallet basics, pricing, and privacy boundaries.
            </p>
          </div>

          <div className="max-w-xl">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search help articles and guides..."
                aria-label="Search help articles"
                className="pl-10 h-12 bg-background text-base"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 lg:px-8 space-y-14">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="group"
            aria-label="Help article categories"
            className="flex flex-wrap items-center gap-1.5"
          >
            {HELP_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={category === cat}
                onClick={() => setCategory(cat)}
                className={cn(
                  'rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer',
                  category === cat
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-secondary-foreground hover:bg-accent hover:text-accent-foreground',
                )}
              >
                {cat}
              </button>
            ))}
          </div>
          <p className="text-xs font-medium text-muted-foreground tabular-nums shrink-0">
            {matchingArticles.length} {matchingArticles.length === 1 ? 'guide' : 'guides'}
          </p>
        </div>

        {matchingArticles.length === 0 ? (
          <Card className="p-10 text-center space-y-3 rounded-2xl">
            <SearchX className="mx-auto h-8 w-8 text-muted-foreground" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-foreground">No matching guides</h2>
            <p className="text-sm text-muted-foreground">
              Try a broader keyword or switch back to the All category.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setQuery('');
                setCategory('All');
              }}
            >
              Reset search
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-2.5">
              {matchingArticles.map((article) => {
                const selected = activeArticle?.id === article.id;
                return (
                  <button
                    key={article.id}
                    type="button"
                    onClick={() => setSelectedArticleId(article.id)}
                    className={cn(
                      'w-full rounded-xl border p-4 text-left transition-colors cursor-pointer',
                      selected
                        ? 'border-primary bg-accent/50'
                        : 'border-border bg-card hover:bg-secondary/50',
                    )}
                  >
                    <p className="text-xs font-medium text-primary">{article.category}</p>
                    <h2 className="mt-1 font-display text-sm font-bold text-foreground">
                      {article.title}
                    </h2>
                    <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                      {article.summary}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7">
              {activeArticle && (
                <Card className="p-6 sm:p-8 rounded-2xl space-y-5 lg:sticky lg:top-24">
                  <div className="space-y-2 border-b border-border pb-4">
                    <p className="text-xs font-semibold text-primary">
                      {activeArticle.category}
                    </p>
                    <h2 className="font-display text-2xl font-bold text-foreground">
                      {activeArticle.title}
                    </h2>
                    <p className="text-xs text-muted-foreground">{activeArticle.updatedLabel}</p>
                  </div>
                  <div className="space-y-4 text-sm sm:text-base leading-relaxed text-muted-foreground">
                    {activeArticle.body.map((paragraph, i) => (
                      <p key={i}>{paragraph}</p>
                    ))}
                  </div>
                </Card>
              )}
            </div>
          </div>
        )}

        <section className="space-y-6 border-t border-border pt-14">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Frequently asked questions
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground">
              Clear answers to common questions about identity, accounts, discovery, and pricing.
            </p>
          </div>
          <div className="divide-y divide-border rounded-2xl border border-border bg-card overflow-hidden">
            {HOME_FAQS.map((faq) => {
              const expanded = openFaq === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => setOpenFaq((cur) => (cur === faq.id ? null : faq.id))}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 sm:px-6 sm:py-5 text-left text-sm sm:text-base font-semibold text-foreground hover:bg-secondary/40 transition-colors cursor-pointer"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={cn(
                        'h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-150',
                        expanded && 'rotate-180',
                      )}
                      aria-hidden="true"
                    />
                  </button>
                  {expanded && (
                    <p className="px-5 pb-5 sm:px-6 sm:pb-6 text-sm leading-relaxed text-muted-foreground">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <Card className="p-6 sm:p-8 rounded-2xl flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <Mail className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="font-display text-lg font-bold text-foreground">
                Still have a question?
              </h2>
              <p className="text-sm text-muted-foreground">
                Send an inquiry directly to our team and we will help point you in the right
                direction.
              </p>
            </div>
          </div>
          <Button
            onClick={() => onNavigate('contact')}
            className="self-start sm:self-auto shrink-0"
          >
            <span>Contact Us</span>
            <ArrowRight className="ml-1.5 h-4 w-4" aria-hidden="true" />
          </Button>
        </Card>
      </div>
    </div>
  );
}
