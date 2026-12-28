import * as React from 'react';
import { CheckCircle2, Mail } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Input, Label, Textarea } from '@/src/components/ui/input';

interface FormValues {
  name: string;
  email: string;
  subject: string;
  message: string;
}

type FormErrors = Partial<Record<keyof FormValues, string>>;

const INITIAL_FORM: FormValues = {
  name: '',
  email: '',
  subject: '',
  message: '',
};

export function ContactPage() {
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
    toast.success('Inquiry validated locally — preview submission confirmed.');
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 space-y-12">
      <header className="max-w-2xl space-y-3">
        <p className="text-sm font-semibold text-primary">Contact</p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
          Get in touch with UGCFYP
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          Have questions about Guest Discovery, public profile structure, or upcoming platform
          stages? Submit the form below to test frontend validation and confirmation.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          {submitted ? (
            <Card className="p-8 rounded-2xl space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-positive" aria-hidden="true" />
                <div className="space-y-1.5">
                  <h2 className="font-display text-xl font-bold text-foreground">
                    Message received (frontend preview)
                  </h2>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Thank you, <strong className="text-foreground">{values.name}</strong>. Your
                    message regarding “<strong className="text-foreground">{values.subject}</strong>”
                    passed client-side validation. No external email service is connected in Stage
                    01.
                  </p>
                </div>
              </div>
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
                    placeholder="What is your inquiry about?"
                  />
                  {errors.subject && (
                    <p className="text-xs font-medium text-destructive" role="alert">
                      {errors.subject}
                    </p>
                  )}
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
                    placeholder="Write your question or feedback here..."
                  />
                  {errors.message && (
                    <p className="text-xs font-medium text-destructive" role="alert">
                      {errors.message}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-1">
                  <p className="text-xs text-muted-foreground">
                    Frontend validation only — no external email is dispatched in Stage 01.
                  </p>
                  <Button type="submit">Send Message</Button>
                </div>
              </form>
            </Card>
          )}
        </div>

        <aside className="lg:col-span-5 space-y-5">
          <Card className="p-6 rounded-2xl space-y-4">
            <div className="flex items-center gap-2 text-primary">
              <Mail className="h-5 w-5" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-foreground">Public inquiries</h2>
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">
              UGCFYP handles general platform questions, media notes, and early inquiries regarding
              Creative and Business participation through this public contact interface.
            </p>
            <dl className="space-y-3 border-t border-border pt-4 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">Scope</dt>
                <dd className="font-medium text-foreground">Stage 01 — Guest Discovery</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Submission behavior</dt>
                <dd className="font-medium text-foreground">Local validation & confirmation preview</dd>
              </div>
            </dl>
          </Card>
        </aside>
      </div>
    </div>
  );
}
