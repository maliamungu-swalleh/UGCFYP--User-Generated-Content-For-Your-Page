import * as React from 'react';
import { ArrowRight, CheckCircle2, Mail } from 'lucide-react';
import { toast } from 'sonner';
import type { PublicRouteKey } from '@/src/types/discovery';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Input, Label, Textarea } from '@/src/components/ui/input';

interface ContactPageProps {
  onNavigate?: (route: PublicRouteKey) => void;
}

const TOPICS = [
  'General Inquiry',
  'Creators & Musicians',
  'Brands & Agencies',
  'Record Labels',
  'Trust & Privacy',
] as const;

type ContactTopic = (typeof TOPICS)[number];

interface FormValues {
  name: string;
  email: string;
  topic: ContactTopic;
  subject: string;
  message: string;
}

type FormErrors = Partial<Record<keyof FormValues, string>>;

const INITIAL_FORM: FormValues = {
  name: '',
  email: '',
  topic: 'General Inquiry',
  subject: '',
  message: '',
};

export function ContactPage({ onNavigate }: ContactPageProps) {
  const [values, setValues] = React.useState<FormValues>(INITIAL_FORM);
  const [errors, setErrors] = React.useState<FormErrors>({});
  const [submitted, setSubmitted] = React.useState(false);

  const validate = (data: FormValues): FormErrors => {
    const next: FormErrors = {};
    if (!data.name.trim()) next.name = 'Please enter your name.';
    if (!data.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!data.subject.trim()) next.subject = 'Please add a subject line.';
    if (data.message.trim().length < 15) {
      next.message = 'Please include at least 15 characters in your message.';
    }
    return next;
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const validationErrors = validate(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitted(true);
    toast.success('Your inquiry has been recorded.');
  };

  return (
    <div className="pb-16 sm:pb-24">
      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-2xl space-y-4">
            <p className="text-sm font-semibold text-primary">Contact</p>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-foreground leading-[1.08]">
              Get in touch with UGCFYP
            </h1>
            <p className="text-base sm:text-lg leading-relaxed text-muted-foreground">
              Questions about public profiles, Creative or Business account modes, pricing, or
              platform privacy? Reach our team through the inquiry form below.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {submitted ? (
              <Card className="p-8 sm:p-10 rounded-2xl space-y-6">
                <div className="flex items-start gap-3.5">
                  <CheckCircle2
                    className="mt-0.5 h-6 w-6 shrink-0 text-positive"
                    aria-hidden="true"
                  />
                  <div className="space-y-2">
                    <h2 className="font-display text-2xl font-bold text-foreground">
                      Inquiry received
                    </h2>
                    <p className="text-sm sm:text-base leading-relaxed text-muted-foreground">
                      Thank you, <strong className="text-foreground">{values.name}</strong>. We have
                      logged your message under{' '}
                      <strong className="text-foreground">{values.topic}</strong> regarding “
                      <strong className="text-foreground">{values.subject}</strong>”.
                    </p>
                    <p className="text-xs leading-relaxed text-muted-foreground pt-1">
                      Preview mode notice: this confirmation is stored locally in your browser and
                      no external email is dispatched.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3 pt-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setValues(INITIAL_FORM);
                      setErrors({});
                      setSubmitted(false);
                    }}
                  >
                    Send another message
                  </Button>
                  {onNavigate && (
                    <Button variant="ghost" onClick={() => onNavigate('help')}>
                      Browse Help Center
                    </Button>
                  )}
                </div>
              </Card>
            ) : (
              <Card className="p-6 sm:p-8 rounded-2xl">
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="contact-name">Name</Label>
                      <Input
                        id="contact-name"
                        value={values.name}
                        onChange={(e) => {
                          setValues((v) => ({ ...v, name: e.target.value }));
                          if (errors.name) setErrors((err) => ({ ...err, name: undefined }));
                        }}
                        aria-invalid={Boolean(errors.name)}
                        placeholder="Your full name"
                      />
                      {errors.name && (
                        <p className="text-xs font-medium text-destructive" role="alert">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="contact-email">Email</Label>
                      <Input
                        id="contact-email"
                        type="email"
                        value={values.email}
                        onChange={(e) => {
                          setValues((v) => ({ ...v, email: e.target.value }));
                          if (errors.email) setErrors((err) => ({ ...err, email: undefined }));
                        }}
                        aria-invalid={Boolean(errors.email)}
                        placeholder="you@example.com"
                      />
                      {errors.email && (
                        <p className="text-xs font-medium text-destructive" role="alert">
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="contact-topic">Topic</Label>
                      <select
                        id="contact-topic"
                        value={values.topic}
                        onChange={(e) =>
                          setValues((v) => ({ ...v, topic: e.target.value as ContactTopic }))
                        }
                        className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background"
                      >
                        {TOPICS.map((topic) => (
                          <option key={topic} value={topic}>
                            {topic}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="contact-subject">Subject</Label>
                      <Input
                        id="contact-subject"
                        value={values.subject}
                        onChange={(e) => {
                          setValues((v) => ({ ...v, subject: e.target.value }));
                          if (errors.subject) setErrors((err) => ({ ...err, subject: undefined }));
                        }}
                        aria-invalid={Boolean(errors.subject)}
                        placeholder="How can we help?"
                      />
                      {errors.subject && (
                        <p className="text-xs font-medium text-destructive" role="alert">
                          {errors.subject}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="contact-message">Message</Label>
                    <Textarea
                      id="contact-message"
                      rows={5}
                      value={values.message}
                      onChange={(e) => {
                        setValues((v) => ({ ...v, message: e.target.value }));
                        if (errors.message) setErrors((err) => ({ ...err, message: undefined }));
                      }}
                      aria-invalid={Boolean(errors.message)}
                      placeholder="Share details about your question, profile, or organization..."
                    />
                    {errors.message && (
                      <p className="text-xs font-medium text-destructive" role="alert">
                        {errors.message}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-2">
                    <p className="text-xs text-muted-foreground">
                      Please do not include sensitive financial or password details.
                    </p>
                    <Button type="submit" className="shrink-0">
                      Send Message
                    </Button>
                  </div>
                </form>
              </Card>
            )}
          </div>

          <aside className="lg:col-span-5 space-y-6">
            <Card className="p-6 sm:p-8 rounded-2xl space-y-5">
              <div className="flex items-center gap-2.5 text-primary">
                <Mail className="h-5 w-5" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-foreground">
                  Inquiry channels
                </h2>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">
                We welcome questions from Creators, Musicians, Brands, Agencies, Record Labels, and
                public visitors exploring the platform.
              </p>
              <dl className="divide-y divide-border border-t border-border text-sm">
                <div className="py-3.5">
                  <dt className="text-xs font-medium text-muted-foreground">General &amp; Press</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    Directory, media, and product overview inquiries
                  </dd>
                </div>
                <div className="py-3.5">
                  <dt className="text-xs font-medium text-muted-foreground">
                    Creative &amp; Business Modes
                  </dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    Account mode eligibility, subtypes, and profile guidelines
                  </dd>
                </div>
                <div className="py-3.5">
                  <dt className="text-xs font-medium text-muted-foreground">Trust &amp; Privacy</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    Public boundary questions and policy clarifications
                  </dd>
                </div>
              </dl>
            </Card>

            {onNavigate && (
              <Card className="p-6 sm:p-8 rounded-2xl space-y-4">
                <h2 className="font-display text-base font-bold text-foreground">
                  Looking for quick answers?
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Explore detailed guides on how UGCFYP works or review our transparent pricing and
                  commission structure.
                </p>
                <div className="flex flex-col gap-2.5 pt-1 sm:flex-row lg:flex-col">
                  <Button
                    variant="outline"
                    onClick={() => onNavigate('help')}
                    className="justify-between"
                  >
                    <span>Visit Help Center</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => onNavigate('pricing')}
                    className="justify-between"
                  >
                    <span>View Pricing &amp; Limits</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </Card>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
