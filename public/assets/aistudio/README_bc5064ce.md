# UGCFYP --- Complete Platform Features & Functions

> **Document purpose:** Central product and implementation reference for
> UGCFYP (User Generated Content For You Platform), an
> influencer-marketing and creator-economy platform.
>
> **Scope:** Whole platform --- public website, frontend stages, user
> identity and capability modes, creator/business workflows,
> monetization domains, trust/compliance, operations, administration,
> and technical architecture.
>
> **Status convention** - **Confirmed** --- a rule or decision already
> established for UGCFYP. - **Baseline** --- a feature or behavior
> needed to make the confirmed product work coherently. - **Proposed /
> validate** --- a reasonable product capability that has not yet been
> fully approved. It must not be treated as a locked requirement until
> reviewed.

This README is the platform-level source of truth. More detailed domain
specifications, API contracts, database schemas, screen designs, and
implementation prompts should extend this document rather than silently
contradict it.

------------------------------------------------------------------------

## 1. Product definition

UGCFYP connects creators, musicians, brands, agencies, and record labels
so they can discover one another, collaborate, publish or license
content, run campaigns, sell products and experiences, and receive
earnings through one platform.

UGCFYP is designed around the principle:

**UGCFYP earns when its users earn.**

The platform provides free access to earning paths. Platform revenue is
primarily generated through disclosed transaction commissions and other
explicitly approved commercial services, not by blocking users from
earning behind a subscription.

### 1.1 Product goals

1.  Give every registered person one persistent platform identity.
2.  Let people begin with Personal capabilities and apply for one
    professional capability when appropriate.
3.  Help the public discover professional profiles and portfolios.
4.  Give Creatives and Business users tools to collaborate and transact.
5.  Provide one unified wallet and a traceable financial ledger.
6.  Protect users, transactions, content, intellectual property, and
    platform integrity.
7.  Give administrators controlled, auditable operational tools without
    bypassing financial or eligibility rules.
8.  Keep the product modular so each domain has clear ownership and can
    evolve without directly mutating another domain's data.

### 1.2 Product principles

-   One canonical User identity; no duplicate identities for different
    professional modes.
-   One public handle per User.
-   One unified wallet per User.
-   Personal is the default capability baseline.
-   Professional capabilities are optional and approval-controlled.
-   All earning paths remain accessible without a paid membership gate.
-   KYC/KYB, risk, compliance, transaction limits, and applicable
    safeguards may restrict specific actions.
-   No social-feed architecture: no follows, likes, comments, or
    general-purpose social feed.
-   No `Participant` domain terminology. Use the actual business
    concepts, such as Creator and Musician.
-   Public profile information is separate from private credentials and
    security settings.
-   Money movement must be ledger-backed, auditable, and reconciled.
-   Cross-domain changes must use explicit contracts, actions, or events
    rather than direct model mutation.
-   Mock frontend data must never be presented as a completed backend
    transaction.

------------------------------------------------------------------------

## 2. User identity, public profile, and capability model

### 2.1 Canonical User

**Confirmed:** The application has one canonical `App\Models\User`
model.

Responsibilities and characteristics:

-   UUID primary key; UUID foreign keys throughout the application.
-   One authentication identity.
-   One unique platform handle/username.
-   One public identity/profile projection.
-   One unified wallet.
-   One transaction history.
-   One notification identity and platform history.
-   One user lifecycle and account status.
-   No separate personal identity for each professional mode.

The `User` model should contain only core identity and
authentication-related attributes appropriate to Laravel's default
authentication model. KYC/KYB documents, evidence, provider records, and
detailed compliance decisions belong to Trust, not as collections of
sensitive columns on `User`.

### 2.2 Public profile

Public-facing identity is managed in UGCFYP's public profile and Account
Settings experience, not in Fortify's private credential/security
settings.

Expected public fields:

-   Handle / username.
-   Display name.
-   Bio or short description.
-   Avatar / profile image.
-   Banner / cover image.
-   Optional location.
-   Website.
-   Public links.
-   Languages.
-   Other explicitly public profile fields added through product review.

Functions:

-   Create and update public profile information.
-   Validate handle uniqueness and permitted format.
-   Preview the public profile before or after saving.
-   Manage avatar and banner.
-   Control public visibility and discoverability where supported.
-   Display the profile at a public URL such as `/@username`.
-   Reuse the same identity data in profile pages, discovery cards,
    authenticated navigation, and relevant workspace headers.

Privacy boundary: private email, password, authentication secrets,
recovery codes, wallet balances, transaction history, private workspace
data, private documents, and unpublished information must not be exposed
through public profile endpoints.

### 2.3 Account Mode / capability sets

**Confirmed:** Account Mode describes a user's platform capabilities. It
is not a second identity and must not be treated as an admin role.

There are five capability sets:

  Capability set   Purpose
  ---------------- --------------------------------------------
  Personal         Default baseline for every registered user
  Creative         Professional creative capabilities
  Brand            Brand-side business capabilities
  Agency           Agency-side business capabilities
  Record Label     Record-label business capabilities

Rules:

-   Personal is initialized by default.
-   Professional capability sets inherit the Personal baseline.
-   A user may have no active professional capability.
-   A user may have at most one active professional capability among
    Creative, Brand, Agency, and Record Label.
-   Pending applications do not activate professional capabilities.
-   Only an approved application activates the requested professional
    capability.
-   A capability upgrade must not change the canonical User UUID,
    credentials, handle, public identity, content history, transaction
    history, or unified wallet.
-   A person may be invited to participate in a professional workspace
    without automatically gaining a global professional capability.
    Workspace membership and global capability classification are
    separate concepts.

#### Creative family

Creative has two subtypes:

-   Creator
-   Musician

Both subtypes share the complete Creative feature set. The subtype
identifies the professional discipline and may affect labels, discovery
filters, specialized fields, and relevant workflows; it must not remove
or restrict shared Creative capabilities.

#### Business family

Business has three subtypes:

-   Brand
-   Agency
-   Record Label

Each business subtype inherits the shared Business capability set and
may add subtype-specific capabilities. The exact subtype-specific
feature matrix should be maintained in the relevant domain
specifications and validated before implementation.

### 2.4 Universal access

A user with Personal capability only can still use universal platform
and wallet functionality, subject to applicable KYC/KYB, risk,
compliance, limits, and transaction rules.

A missing professional capability is not, by itself, a reason to block:

-   Deposits.
-   Withdrawals, when eligible.
-   Purchases.
-   Universal platform settings.
-   Other universal wallet/platform functions.

------------------------------------------------------------------------

## 3. Public website and guest discovery

### 3.1 Public website

The public website introduces UGCFYP and allows visitors to understand
the platform before registering.

Confirmed Stage 01 page groups:

-   Home.
-   About.
-   How It Works.
-   Features.
-   For Creatives.
-   For Businesses.
-   Pricing.
-   Help Center.
-   Contact.
-   Legal information.

Common functions:

-   Responsive navigation and footer.
-   Clear calls to action for registration and sign-in.
-   Search-engine-friendly page titles, descriptions, and semantic
    content.
-   Accessible keyboard navigation, focus states, contrast, and form
    labels.
-   Responsive layouts for mobile, tablet, and desktop.
-   Loading, empty, unavailable, and error states for dynamic content.

### 3.2 Public profile discovery

Visitors can discover public professional profiles without signing in,
subject to public visibility rules.

Discovery filters include:

-   Handle or display name.
-   Profile family: Creative or Business.
-   Creative subtype: Creator or Musician.
-   Business subtype: Brand, Agency, or Record Label.
-   Category, niche, or genre where configured.
-   Location.
-   Language.

Sorting and navigation:

-   Alphabetical sorting.
-   Recently updated sorting.
-   Pagination or an equivalent progressive-loading pattern.
-   Search query preservation when moving between result pages.

### 3.3 Public profile pages

-   Public URL pattern: `/@username`.
-   Display public name, handle, avatar, banner, biography, and approved
    public details.
-   Display portfolio or public links where supplied.
-   Display optional location and professional classification where
    public.
-   Provide a shareable URL.
-   Show a clear not-found or unavailable state when the profile is
    missing, disabled, or not public.

**Privacy requirement:** Discovery and public-profile APIs must return
an allowlisted public representation, not a serialized User record.

### 3.4 Explicit exclusions

-   No general social feed.
-   No following system.
-   No likes.
-   No comments.
-   No social engagement graph unless separately approved in a future
    product decision.

------------------------------------------------------------------------

## 4. Registration and account provisioning

### 4.1 Registration form

Confirmed registration fields:

-   Email address.
-   Password.
-   Password confirmation.
-   Acceptance of Terms and Privacy Policy.

Do not ask for these during initial registration:

-   Handle.
-   Display name.
-   Bio.
-   Avatar.
-   Banner.
-   Location.
-   Professional subtype or business type.

Those are completed later during onboarding or profile management.

### 4.2 Form behavior

-   Validate required fields and email format.
-   Enforce password rules.
-   Confirm password matches.
-   Provide password visibility control.
-   Provide password-strength guidance where implemented.
-   Show duplicate-email and validation errors.
-   Show loading and submission failure states.
-   Apply backend rate limits and abuse protections.

### 4.3 Successful provisioning

The backend registration operation should be atomic and create the
minimum valid platform identity:

1.  Create the canonical User with UUID.
2.  Initialize the Personal baseline capability.
3.  Initialize the public profile projection or the equivalent
    public-profile record structure selected by the implementation.
4.  Record terms/privacy acceptance.
5.  Queue post-commit events or notifications after the database
    transaction commits.
6.  Start the email-verification process through the configured
    application infrastructure.

Do not create a second identity, professional capability, professional
workspace, or a separate wallet for each mode during registration.

**Frontend mock rule:** A frontend prototype may simulate registration
states, but must not claim that a real email was sent or that a backend
User was created unless the backend confirms it.

### 4.4 Registration result

Show:

-   Confirmation that registration was accepted.
-   Masked email address.
-   Email-verification-pending state.
-   Resend-verification entry point.
-   A route back to sign-in where appropriate.

------------------------------------------------------------------------

## 5. Authentication and private security

### 5.1 Laravel Fortify ownership

**Confirmed:** Laravel Fortify remains the authentication foundation.
Use its default features where they fit. Do not move Fortify into a
custom domain or replace Laravel's defaults with a new authentication
implementation.

Fortify is responsible for the private authentication and security
experience, including applicable features such as:

-   Registration.
-   Login and logout.
-   Password confirmation.
-   Password reset.
-   Email verification.
-   Password updates.
-   Two-factor authentication.
-   Recovery codes.
-   Authentication-related session behavior.

The frontend may provide custom UX, but backend authentication decisions
remain authoritative.

### 5.2 Sign-in

Expected behavior:

-   Email and password fields.
-   Password visibility toggle.
-   Remember-me option where enabled.
-   Field validation.
-   Invalid-credentials response.
-   Unverified-email response or verification guidance.
-   Rate-limit and temporary-restriction states.
-   Loading and recoverable error states.
-   Redirect to the appropriate authenticated destination after
    successful authentication.

### 5.3 Email verification

Expected states:

-   Verification pending.
-   Verification email resend requested.
-   Verification successful.
-   Link expired.
-   Link invalid.
-   Already verified.
-   Service temporarily unavailable.

Verification links must be signed or otherwise protected, expire
appropriately, and be validated by the backend. Resend requests must be
throttled.

### 5.4 Password recovery and update

-   Forgot-password request.
-   Reset link delivery through configured infrastructure.
-   Expiring, single-use reset token.
-   Password reset form.
-   Password confirmation and validation.
-   Clear success and failure states.
-   Recovery throttling.
-   Appropriate session revocation after sensitive recovery events.

### 5.5 Strong authentication

The product UX may support:

-   Two-factor challenge.
-   Authenticator-based verification where configured.
-   Recovery-code use.
-   Passkey-related UX where supported by the selected Laravel/browser
    implementation.

The precise supported methods and backend implementation must be
verified against the chosen Fortify/Laravel version. Do not add external
MFA or passkey service providers as an assumed requirement.

### 5.6 Session and device security

Expected security-management functions:

-   View active sessions where supported.
-   Identify the current session.
-   Revoke other sessions.
-   Sign out from all sessions.
-   Display recent sign-in/security activity where available.
-   Require re-authentication or step-up verification for sensitive
    actions.

Third-party device fingerprinting is excluded from the confirmed
Identity V1 scope.

### 5.7 Authorization

-   Application permissions must be evaluated server-side.
-   Frontend visibility is not authorization.
-   Policies and gates protect domain actions and resources.
-   Professional capabilities determine product capabilities; they are
    not admin roles.
-   Administrative permissions are managed separately through the
    authorization/admin architecture.
-   Sensitive actions may require step-up authentication and additional
    eligibility checks.

### 5.8 Excluded from Identity V1

-   External OAuth identity providers.
-   Cloudflare Turnstile or external bot-verification services.
-   External MFA providers.
-   External passkey providers.
-   Third-party device fingerprinting.

External identity verification belongs to Trust. External email, SMS,
and push delivery belong to Infrastructure.

------------------------------------------------------------------------

## 6. Onboarding and profile completion

### 6.1 Onboarding flow

After registration and the required verification/sign-in steps, the user
can complete a guided onboarding experience.

Functions:

-   Welcome screen.
-   Explain the purpose of profile completion.
-   Allow the user to skip optional fields.
-   Set a unique handle.
-   Set a display name.
-   Add an optional biography.
-   Add optional avatar and banner.
-   Add optional location, website, public links, and languages.
-   Preview the public profile.
-   Save progress and show completion status.

### 6.2 Handle management

-   Validate format and length.
-   Check uniqueness through the backend.
-   Handle reserved or disallowed names.
-   Normalize consistently.
-   Prevent conflicting updates.
-   Preserve stable profile URLs or provide a deliberate redirect
    strategy when a handle changes.

### 6.3 Profile image management

Confirmed frontend image-management expectations:

**Avatar** - Upload, preview, replace, and remove. - Support JPG/JPEG,
PNG, and WebP in the prototype. - Prototype file-size ceiling: 5 MB. -
Crop to a circle. - Drag to reposition. - Zoom, rotate, reset, and
preview. - Provide consistent avatar rendering at sizes such as 32, 48,
80, 128, and 200 pixels. - Use initials as the fallback; do not invent a
random human portrait.

**Banner** - Upload, preview, replace, and remove. - Suggested 3:1
aspect ratio and 1500 × 500 pixel design target. - Reposition and
zoom. - Preview before saving.

Backend requirements to validate: - File-type and content validation,
not just filename extension. - Configurable file-size limits. - Secure
storage and access policy. - Image processing and metadata handling. -
Safe deletion/replacement behavior. - No public exposure of private
storage paths. - Trust/KYC documents must not use the
public-avatar/banner pipeline.

------------------------------------------------------------------------

## 7. User Control Panel (UCP)

The UCP is the authenticated user's main control area. It is not an
administrator dashboard.

### 7.1 Shared shell

-   Responsive sidebar and mobile navigation.
-   Top bar with identity, notifications, and navigation controls.
-   Breadcrumbs.
-   Active navigation states.
-   Consistent page headers and action placement.
-   Loading, empty, error, and permission-denied states.

### 7.2 Overview

Display useful summaries such as:

-   Public profile summary and public link.
-   Profile-completion status.
-   Email-verification status.
-   Security summary.
-   Unread notification count.
-   Recent activity.
-   Shortcuts to common settings and workflows.

Only display data returned by authorized backend endpoints.

### 7.3 Public Profile

Functions:

-   Edit handle and display name.
-   Edit biography.
-   Manage avatar and banner.
-   Edit location, website, public links, and languages.
-   Preview public profile.
-   Configure available visibility/discoverability controls.
-   Show validation and save results.

This is public identity management, not private credential management.

### 7.4 Account Settings

Functions may include:

-   Public identity settings.
-   Username/display-name management.
-   Profile and regional preferences.
-   Account status information.
-   Deactivation request and confirmation.

Do not place password, private authentication secrets, or MFA recovery
management here; those belong to Login & Security.

### 7.5 Login & Security

-   Email-verification status and resend.
-   Password update.
-   Two-factor settings and challenge flow.
-   Recovery-code management where supported.
-   Passkey UX where supported by the implementation.
-   Session review and revocation where supported.
-   Recent security activity.
-   Sign out and sign out from other sessions.

Fortify and the backend remain authoritative.

### 7.6 Notifications

-   In-app notification list.
-   Read/unread states.
-   Mark as read and mark all as read.
-   Notification preferences.
-   Categories such as account/security, platform updates, product
    announcements, and important service notices.
-   Email preference controls where supported.

Delivery channels are implemented through Infrastructure. Do not assume
a third-party delivery vendor.

### 7.7 Privacy

-   Public-profile visibility.
-   Search discoverability.
-   Public information controls.
-   Privacy-policy access.
-   Data-request entry points where implemented.

### 7.8 Preferences

-   System/light/dark theme.
-   Language.
-   Time zone.
-   Date and time format.
-   Regional formatting.

Persist preferences through an approved backend or client preference
mechanism. Do not store authentication secrets in local storage.

### 7.9 Help & Support

-   Help Center.
-   FAQs.
-   Contact support.
-   Report a problem.
-   Terms and Privacy Policy links.
-   Support request history when the Support domain is implemented.

### 7.10 Deactivation

-   Explain consequences before confirmation.
-   Require deliberate confirmation.
-   Record the request and its status.
-   Apply the backend's approved retention, settlement, and compliance
    rules.
-   Do not implement permanent deletion as an unreviewed frontend-only
    action.

------------------------------------------------------------------------

## 8. Account Mode and professional capability upgrades

### 8.1 Mode overview

Show the current capability set and explain the difference between
Personal, Creative, Brand, Agency, and Record Label.

### 8.2 Upgrade application

Expected flow:

1.  Choose the requested capability set.
2.  Select the subtype where applicable.
3.  Explain requirements and expected review.
4.  Collect the approved application information.
5.  Allow review before submission.
6.  Submit the application.
7.  Display its status and any required next action.

### 8.3 Application information

**Creative application baseline** - Professional name. - Creative
subtype: Creator or Musician. - Description. - Portfolio link. -
Professional/public links.

**Business application baseline** - Legal or trading name. - Business
subtype: Brand, Agency, or Record Label. - Description. - Website. -
Business contact details. - Public links.

Supporting-document upload may be presented as a placeholder until the
Trust workflow and evidence requirements are specified. Do not treat a
frontend placeholder as verified evidence.

### 8.4 Application states

-   Draft.
-   Pending.
-   Under Review.
-   Additional Information Required.
-   Approved.
-   Rejected.
-   Withdrawn.

### 8.5 Activation rules

-   Only Approved activates the requested professional capability.
-   Pending and Under Review do not grant professional capabilities.
-   Additional Information Required does not grant professional
    capabilities.
-   A user cannot hold multiple active professional capability sets at
    the same time.
-   Approval must not create a new User identity or wallet.
-   Approval should emit a domain event or invoke a controlled action to
    update the capability projection.
-   Rejection and withdrawal must preserve an auditable application
    history.

------------------------------------------------------------------------

## 9. Content domain

**Purpose:** Manage user-created content and the content lifecycle that
supports portfolios, campaigns, licensing, and other approved product
workflows.

### 9.1 Core content capabilities --- baseline

-   Create and manage content records.
-   Associate content with its owner.
-   Store title, description, content type, media references, tags, and
    relevant metadata.
-   Track draft, submitted/published, archived, and removed states as
    appropriate to the product.
-   Manage visibility and publication permissions.
-   Support content ownership and rights metadata.
-   Provide content previews and portfolio presentation.
-   Validate media and metadata before publication.
-   Keep a record of changes and important lifecycle events.

### 9.2 Content functions

-   Create draft.
-   Edit draft.
-   Submit or publish where permitted.
-   Update metadata.
-   Attach approved media.
-   Archive or remove according to retention and rights rules.
-   Link content to a campaign, license, product, or portfolio where
    supported.
-   Check whether a user is authorized to access or use the content.

### 9.3 Boundaries

-   Content owns content records and content lifecycle.
-   Music owns music-specific concepts and metadata.
-   Licensing owns usage permissions and license terms.
-   Campaign owns campaign assignments and deliverables.
-   Finance owns money movement and settlement.
-   Do not copy or directly mutate another domain's records.

Detailed media formats, transcoding, storage vendors, content moderation
policies, and exact publishing channels remain **proposed / validate**.

------------------------------------------------------------------------

## 10. Music domain

**Purpose:** Support musician-specific professional workflows and
music-related metadata while using the shared Creative capability set.

### 10.1 Baseline capabilities

-   Musician public classification and discovery.
-   Music-related profile metadata.
-   Music portfolio and release references.
-   Track, release, and catalog metadata where approved.
-   Connections to licensing and campaign workflows.
-   Ownership and rights references needed by downstream licensing.

### 10.2 Functions

-   Create or update music metadata.
-   Associate music assets with the owning musician or authorized rights
    holder.
-   Present public music portfolio information.
-   Provide references for licensing requests and campaign deliverables.
-   Preserve rights-holder and ownership information for review.

Exact catalog structure, streaming integrations, distribution
integrations, royalty splits, and music ingestion requirements are
**proposed / validate**. Financial royalty settlement must be owned by
Finance, with rights/terms owned by Licensing.

------------------------------------------------------------------------

## 11. Campaign domain

**Purpose:** Let eligible campaign owners publish structured
collaboration opportunities and let eligible Creatives discover, apply,
complete work, and receive settlement.

### 11.1 Confirmed campaign business rules

-   Campaign owners include Musician and Brand.
-   Creators and Musicians may participate in campaign opportunities.
-   A Musician may create or apply to a Brand campaign where the
    campaign rules allow.
-   A user must not apply to their own campaign.
-   Escrow must be funded before campaign activation.
-   Release of funds follows the approved deliverable/approval process.
-   Campaign pricing uses a base cost plus applicable platform,
    duration, tier, deliverable, optional, and contingency fees.
-   Creator tiers include Nano through Mega.
-   The previously discussed 17 campaign types are intended to be
    consolidated into 8 types; the final eight-type taxonomy must be
    confirmed before implementation.
-   Campaign commission is locked when the transaction starts and must
    be represented as a ledger leg.

### 11.2 Campaign lifecycle --- baseline

A campaign workflow should support:

1.  Draft creation.
2.  Campaign details and eligibility configuration.
3.  Budget and pricing calculation.
4.  Review and publication.
5.  Discovery.
6.  Application submission.
7.  Owner review and decision.
8.  Assignment acceptance.
9.  Work/deliverable submission.
10. Review and revision where permitted.
11. Approval.
12. Escrow release and settlement.
13. Completion, cancellation, or dispute handling.

Exact status names, revision limits, deadlines, cancellation terms,
dispute windows, and automated matching behavior require a dedicated
campaign specification.

### 11.3 Campaign functions

-   Create, edit, preview, publish, pause, and close campaigns.
-   Set goals, requirements, deliverables, deadlines, and eligibility.
-   Define budget and pricing components.
-   Browse and filter campaigns.
-   Submit, withdraw, review, accept, or reject applications.
-   Create assignments from accepted applications.
-   Submit deliverables and evidence.
-   Review, approve, request revision, or escalate.
-   Track campaign progress and settlement status.
-   Enforce no-self-application.
-   Enforce escrow-before-activation.
-   Preserve immutable transaction pricing and commission snapshots once
    the transaction starts.

------------------------------------------------------------------------

## 12. Licensing domain

**Purpose:** Manage permissions for the use of content, music, creative
works, and other licensable assets.

### 12.1 Baseline capabilities

-   Identify licensable work and rights holder.
-   Describe permitted use.
-   Define license scope, territory, duration, media/channel,
    exclusivity, and restrictions where applicable.
-   Capture pricing and payment terms.
-   Record acceptance and license status.
-   Track expiry, renewal, and termination.
-   Preserve a durable license record and audit history.

### 12.2 Functions

-   Create a license offer or request.
-   Review proposed terms.
-   Accept or reject terms.
-   Record effective dates and expiry.
-   Track payment/settlement state through Finance.
-   Verify whether a requested use is covered by an active license.
-   Flag expired, revoked, or out-of-scope usage.

**Confirmed rate reference:** Licensing commission was set at 20% in the
previously established rate schedule. The actual commission is
snapshotted at transaction start.

Exact license templates, rights categories, exclusivity options,
territory taxonomy, infringement workflow, and legal document generation
remain **proposed / validate**.

------------------------------------------------------------------------

## 13. AdSpace domain

**Purpose:** Provide a controlled way to offer, purchase, and manage
advertising placement inventory.

### 13.1 Baseline capabilities

-   Define an advertising placement or inventory unit.
-   Describe audience/context, placement format, availability, and
    campaign period.
-   Allow eligible owners to list available AdSpace.
-   Allow eligible buyers to discover and request or purchase
    placements.
-   Record placement terms and fulfillment.
-   Connect payment and commission to Finance.
-   Preserve proof of fulfillment where required.

### 13.2 Functions

-   Create and update an AdSpace listing.
-   Set availability and pricing.
-   Discover and filter placements.
-   Submit a booking or purchase request.
-   Accept or decline a request.
-   Track fulfillment and proof.
-   Resolve cancellation or dispute according to approved terms.

**Confirmed rate reference:** AdSpace commission was set at 20%, locked
at transaction start.

Inventory types, audience metrics, ad approval rules, impression/click
measurement, and proof standards remain **proposed / validate**.

------------------------------------------------------------------------

## 14. Partnership domain

**Purpose:** Support structured business relationships and collaboration
arrangements between eligible users and organizations.

### 14.1 Baseline capabilities

-   Initiate a partnership proposal.
-   Identify the parties and their authorized representatives.
-   Define objectives, responsibilities, deliverables, term, and
    commercial conditions.
-   Track proposal, negotiation, acceptance, active, completed, and
    terminated states as approved.
-   Preserve agreed terms and change history.
-   Link a partnership to campaigns, licensing, commerce, or events
    where appropriate.

### 14.2 Functions

-   Create a proposal.
-   Invite a party.
-   Review and negotiate terms.
-   Accept or decline.
-   Record amendments.
-   Track milestones and completion.
-   End or terminate according to the agreement.
-   Route financial obligations to Finance.

Exact partnership templates, signatures, workspace collaboration, and
dispute rules remain **proposed / validate**.

------------------------------------------------------------------------

## 15. Commerce domain

**Purpose:** Support product or service listings, orders, purchases, and
seller fulfillment.

### 15.1 Baseline capabilities

-   Create and manage eligible listings.
-   Display product/service information.
-   Set price, availability, and applicable terms.
-   Discover and purchase listings.
-   Create order records.
-   Track payment and fulfillment states.
-   Handle cancellation, refunds, and disputes through approved
    workflows.
-   Connect seller proceeds, commissions, and refunds to Finance.

### 15.2 Functions

-   Create, edit, publish, pause, and archive a listing.
-   Browse and filter listings.
-   View listing details.
-   Create an order.
-   Confirm payment or payment authorization.
-   Track fulfillment.
-   Confirm completion where applicable.
-   Request cancellation or refund.
-   Handle order disputes.
-   Reconcile seller settlement.

**Confirmed rate reference:** Commerce commission was set at 10%, locked
at transaction start.

**Confirmed limit reference:** Free plan commerce orders: 500 per month;
Membership: unlimited. These limits must be resolved through the
platform's centralized limit policy.

Product categories, shipping integrations, tax calculation, inventory
reservation, service scheduling, refund windows, and seller verification
rules remain **proposed / validate**.

------------------------------------------------------------------------

## 16. Event domain

**Purpose:** Support event creation, ticketing, bookings or attendance
workflows approved for UGCFYP.

### 16.1 Baseline capabilities

-   Create and manage event information.
-   Define date, time, location or online attendance details.
-   Define ticket types, price, availability, and event terms.
-   Publish and discover events.
-   Purchase tickets.
-   Track ticket/order status.
-   Support event changes and cancellation notices.
-   Connect ticket revenue, refunds, and commission to Finance.

### 16.2 Functions

-   Create, edit, preview, publish, pause, and cancel an event.
-   Configure ticket inventory and pricing.
-   Discover and view event details.
-   Purchase tickets.
-   Issue and validate ticket credentials using a secure backend
    process.
-   Track attendance or check-in where implemented.
-   Process cancellation/refund rules.
-   Reconcile event proceeds.

**Confirmed rate reference:** Event ticket commission was set at 10%.

**Confirmed limit reference:** Active events: Free 5; Membership
unlimited.

Ticket scanning, seating maps, transfers, waitlists, livestream
delivery, and event check-in hardware are **proposed / validate**.

------------------------------------------------------------------------

## 17. Finance and unified wallet

**Purpose:** Own balances, money movement, transaction accounting,
settlement, and financial integrity across UGCFYP.

### 17.1 Confirmed foundations

-   One unified UGCFYP Wallet per User.
-   Double-entry ledger.
-   System escrow.
-   Support for royalties, taxes, chargebacks, and reconciliation.
-   KYC/eligibility required for payouts.
-   Freeze or restrict wallet operations when a material ledger mismatch
    is detected.
-   All financial activity must be traceable.
-   No domain may bypass the ledger.
-   No direct balance mutation outside approved Finance actions.
-   No professional capability is required merely to hold a universal
    wallet or use otherwise eligible universal wallet features.

### 17.2 Wallet functions

-   Display available, pending, reserved, and otherwise relevant balance
    categories as defined by Finance.
-   Deposit funds.
-   Withdraw funds when eligible.
-   View transaction history.
-   View transaction details and fees.
-   Track pending, completed, failed, reversed, or disputed
    transactions.
-   Apply limits and minimums.
-   Provide statements or exports where approved.
-   Display holds, freezes, and required user actions without exposing
    internal risk signals.

### 17.3 Ledger functions

-   Record every financial movement as balanced debit and credit
    entries.
-   Use explicit transaction references and idempotency controls.
-   Preserve currency precision and currency identity.
-   Store the commission and fee snapshot used by the transaction.
-   Support reversals through compensating entries; do not erase posted
    financial history.
-   Reconcile internal ledger entries with payment-provider or bank
    settlement records.
-   Detect mismatches and trigger controlled review/freeze procedures.
-   Maintain an auditable history of adjustments and approvals.

### 17.4 Escrow and settlement

-   Campaign escrow must be funded before activation.
-   Funds remain reserved according to the applicable transaction terms.
-   Release occurs only after the required approval conditions are met.
-   Refunds, cancellations, chargebacks, and disputes must use explicit
    ledger operations.
-   Finance controls the movement of money; Campaign, Commerce, Event,
    Licensing, and other domains request approved financial actions
    through contracts/actions.

### 17.5 Deposits and withdrawals

Previously established minimum transaction references:

  Currency     Minimum
  ---------- ---------
  USD              \$5
  UGX           20,000
  KES              500
  NGN            2,000

Previously established limit references:

  Limit                         Free    Membership
  ----------------------- ---------- -------------
  Withdrawals per day        \$5,000     \$100,000
  Withdrawals per month     \$50,000   \$1,000,000
  Deposits per day          \$10,000     \$100,000

Limits must be interpreted in the configured account
currency/transaction currency rules, with conversion and aggregation
behavior explicitly specified before implementation.

### 17.6 Fees and commissions

Previously established commission schedule:

  Transaction type     Reference rate
  ------------------ ----------------
  Campaign payout                 15%
  Fan subscription                15%
  Tip                             10%
  Commerce                        10%
  Event ticket                    10%
  Booking                         15%
  License                         20%
  AdSpace                         20%
  Withdrawal               1%, capped
  Deposit                          0%

Commission invariants:

-   Configurable range: 0.01%--100%.
-   Commission is locked at transaction start.
-   Commission is always represented as a transaction leg.
-   Commission must never be zero.
-   Commission must not exceed 100%.
-   A later rate change must not retroactively change an existing
    transaction's snapshot.
-   The exact withdrawal cap and rounding rules must be configured and
    documented before launch.

### 17.7 Financial integrity and controls

-   Idempotency for all money-moving requests.
-   Transaction-level locking or equivalent concurrency controls.
-   Currency-safe decimal arithmetic.
-   Reconciliation jobs and exception queues.
-   Maker-checker approval for sensitive adjustments.
-   Immutable posted ledger history.
-   Audited manual adjustments.
-   Risk/compliance holds integrated through explicit Trust/Finance
    contracts.

------------------------------------------------------------------------

## 18. Subscription and Membership

**Purpose:** Manage optional paid membership and any user-to-user
subscription products that are approved by UGCFYP.

### 18.1 UGCFYP platform plans

**Confirmed:** Exactly two platform plans:

  Plan                              Price
  ------------ --------------------------
  Free                                \$0
  Membership     \$15/month or \$150/year

Feature modes:

-   `FREE`
-   `MEMBERSHIP`
-   `DISABLED`

Membership may provide higher usage limits or approved
convenience/product features. It must not gate earning paths or remove a
user's ability to earn.

### 18.2 Limit references

  Limit                             Free    Membership
  --------------------------- ---------- -------------
  Campaigns per month                 10           100
  Applications per month              50         1,000
  Active assignments                  20           100
  Commerce orders per month          500     Unlimited
  Active events                        5     Unlimited
  Daily withdrawals              \$5,000     \$100,000
  Monthly withdrawals           \$50,000   \$1,000,000
  Daily deposits                \$10,000     \$100,000

### 18.3 Limit resolution

**Confirmed precedence:**

1.  Per-user override.
2.  Plan limit.
3.  Global default.
4.  Safety rail.

The platform must record the effective limit and relevant policy source
where needed for support and audit.

### 18.4 Subscription functions

-   View current platform plan.
-   Compare Free and Membership.
-   Start monthly or annual Membership.
-   View renewal date and status.
-   Change billing cycle or cancel according to approved billing rules.
-   Handle failed payment and grace periods if supported.
-   Show plan-specific limits and usage.
-   Preserve access to earning paths when Membership expires.

### 18.5 Fan subscriptions

Fan-to-creator subscription monetization was included in the established
transaction-rate schedule at 15%. The detailed fan subscription product
--- tiers, benefits, recurring billing, cancellation, access control,
tax, refunds, and creator payout behavior --- requires a separate
specification. It must not be confused with UGCFYP's own \$15/\$150
Membership plan.

------------------------------------------------------------------------

## 19. Communication and notifications

**Purpose:** Coordinate platform messages and notifications without
making communication delivery a domain-specific vendor dependency.

### 19.1 Baseline capabilities

-   In-app notifications.
-   Transactional messages.
-   Account/security notices.
-   Campaign and application updates.
-   Commerce and event updates.
-   Licensing and partnership notices.
-   Support updates.
-   Platform announcements.

### 19.2 Functions

-   Create notification records from authorized domain events.
-   Deliver through configured Infrastructure channels.
-   Track delivery state where supported.
-   Mark notifications read/unread.
-   Respect user preferences where legally and operationally permitted.
-   Preserve critical security and transaction notices according to
    policy.
-   Avoid sending duplicate notifications through idempotent event
    handling.

Email/SMS/push provider selection and delivery infrastructure belong to
Infrastructure, not the business domains.

------------------------------------------------------------------------

## 20. Trust, KYC, KYB, and safety

**Purpose:** Own verification, evidence, compliance decisions, risk
review, and trust-related restrictions.

### 20.1 Ownership boundary

Trust owns:

-   KYC/KYB workflows.
-   Identity/business verification evidence.
-   Uploaded verification documents.
-   Provider verification records.
-   Verification decisions and review history.
-   Compliance/risk case records.
-   Eligibility decisions and status.
-   Requests for additional information.
-   Relevant restrictions and clearance outcomes.

These records must not be stored as detailed evidence fields on the
canonical User model.

### 20.2 Baseline functions

-   Start an individual or business verification process where required.
-   Collect and securely store required evidence.
-   Validate submission completeness.
-   Queue cases for review.
-   Record provider results where an approved provider is used.
-   Request additional information.
-   Approve, reject, expire, or suspend verification status.
-   Record reason codes and reviewer decisions.
-   Notify the user of required actions.
-   Provide narrow eligibility decisions to Finance and other domains.

### 20.3 Financial eligibility

-   Payout eligibility must be checked by Finance using an authorized
    Trust decision/contract.
-   Deposits and other universal features remain subject to applicable
    risk, limits, and compliance checks.
-   A professional capability is not a substitute for KYC/KYB.
-   A successful profile upgrade is not proof of identity or business
    verification.

Exact country-specific document rules, provider selection, screening
lists, retention periods, appeals, and review SLAs require
compliance/legal validation before launch.

------------------------------------------------------------------------

## 21. Support domain

**Purpose:** Manage user support requests and operational case handling.

### 21.1 Baseline capabilities

-   Submit a support request.
-   Select a support category.
-   Describe the issue.
-   Attach permitted evidence.
-   Track case status.
-   Exchange messages with support.
-   Close or reopen a case according to policy.
-   Link a case to a transaction or platform object through safe
    references.

### 21.2 Support functions

-   Create ticket.
-   Assign ticket.
-   Set priority and category.
-   Request more information.
-   Record internal notes separately from user-visible messages.
-   Escalate to specialist teams.
-   Resolve and close.
-   Preserve case history and audit trail.

Support agents must see only the data needed for their authorized
duties. Private credentials and full payment secrets must never be
visible to support staff.

------------------------------------------------------------------------

## 22. Legal domain

**Purpose:** Own platform legal records, user acceptances, policy
versions, and legally relevant agreements.

### 22.1 Baseline capabilities

-   Terms of Service.
-   Privacy Policy.
-   Cookie or tracking disclosures if applicable.
-   Community/content policies where approved.
-   Commercial and transaction terms.
-   Version history.
-   User acceptance records.
-   Effective dates and superseded versions.
-   Links to relevant agreements and policies.

### 22.2 Functions

-   Publish a policy version through an authorized process.
-   Record the exact version accepted by a user.
-   Request renewed acceptance when required.
-   Preserve acceptance timestamp and relevant context.
-   Provide policy access and historical references.
-   Coordinate with Trust, Support, and Audit where required.

Legal text and jurisdiction-specific requirements must be reviewed by
qualified counsel before production use.

------------------------------------------------------------------------

## 23. Audit domain

**Purpose:** Provide a reliable audit trail for sensitive actions and
important platform events.

### 23.1 Baseline capabilities

-   Record actor, action, target, timestamp, and outcome.
-   Record reason/justification for privileged changes.
-   Preserve before/after values where safe and appropriate.
-   Track approvals and rejections.
-   Support audit search and export for authorized reviewers.
-   Protect audit records from ordinary application-user modification.

### 23.2 Events to audit

-   Authentication/security-sensitive events.
-   Professional capability application decisions.
-   Trust verification decisions.
-   Wallet, ledger, fee, and limit changes.
-   Admin feature-control changes.
-   Refunds, reversals, and manual adjustments.
-   User status and access restrictions.
-   Policy publication and acceptance changes.
-   Sensitive data access and export where required.

Do not put passwords, raw recovery codes, full payment credentials, or
unnecessary sensitive document contents into audit logs.

------------------------------------------------------------------------

## 24. Platform configuration and feature control

**Purpose:** Centralize operational configuration for feature
availability, usage limits, and commission rates.

### 24.1 Feature modes

Every controlled feature uses one of:

-   `FREE` --- available under the free-plan rules.
-   `MEMBERSHIP` --- available or enhanced under Membership rules.
-   `DISABLED` --- unavailable because the feature is globally disabled
    or under an approved operational restriction.

Feature control must not be used to silently gate earning paths.

### 24.2 Administrative boundaries

Administrators may adjust approved:

-   Feature modes.
-   Usage limits.
-   Commission rates.

Administrators must not:

-   Remove the commission leg.
-   Set commission to zero.
-   Bypass the ledger.
-   Rewrite an already-started transaction's locked commission.
-   Disable a user's earning path merely to force Membership.
-   Change financial records without an audited, controlled operation.

### 24.3 Change governance

Every configuration change should include:

-   Actor and permission check.
-   Reason.
-   Previous value.
-   New value.
-   Timestamp.
-   Approval where required.
-   Audit event.
-   Reversibility or rollback path.
-   User-visible disclosure when the change affects user-facing
    behavior.

### 24.4 Safety rails

-   Commission minimum: 0.01%.
-   Commission maximum: 100%.
-   Commission must be nonzero.
-   Transaction-start snapshot is immutable.
-   Limits cannot exceed approved safety rails.
-   Per-user override takes precedence only within permitted safety
    boundaries.

------------------------------------------------------------------------

## 25. Academy domain

**Purpose:** Provide structured education and guidance for Creatives,
Businesses, and other platform users.

### 25.1 Proposed baseline capabilities

-   Learning resources.
-   Guides and tutorials.
-   Courses or learning paths.
-   Topic/category navigation.
-   Progress tracking.
-   Completion status.
-   Links to relevant platform workflows.

The Academy domain was part of the planned domain landscape, but the
exact curriculum, instructor model, assessments, certificates, paid
learning, and content publishing workflow remain **proposed /
validate**.

------------------------------------------------------------------------

## 26. Admin and Security operations

### 26.1 Administration interface

**Confirmed:** Filament Admin and Security panels are the sole
administrative UI.

-   Do not build a React admin dashboard.
-   Do not add admin flags or admin roles directly to the User model.
-   Administrative roles and permissions belong to the
    Identity/Authorization and admin-security architecture.
-   Filament actions must invoke domain actions, policies, and services
    rather than bypassing domain rules.

### 26.2 Admin panel responsibilities

Expected operational areas include:

-   User and capability oversight.
-   Professional application review.
-   Campaign and marketplace oversight.
-   Commerce and event oversight.
-   Trust case review.
-   Support case management.
-   Finance operations and reconciliation review.
-   Feature modes, limits, and commission configuration.
-   Legal policy management.
-   Audit search and review.
-   Platform configuration.

The previously discussed target was approximately 40 Filament resources;
the final resource list should be derived from approved domain use cases
rather than creating resources merely to reach a count.

### 26.3 Security panel

-   Restricted access to sensitive security and risk operations.
-   Separate permissions from ordinary admin functions.
-   Two-person approval for designated high-risk actions.
-   Audited access and changes.
-   No direct ledger bypass.
-   No silent changes to user financial or verification records.

### 26.4 Maker-checker / two-person approval

For actions designated as high risk:

1.  An authorized operator proposes the action.
2.  The system records the proposed values and reason.
3.  A different authorized reviewer approves or rejects.
4.  The system executes only after approval.
5.  The result and both actors are audited.

The exact list of actions requiring two-person approval must be
configured and documented.

------------------------------------------------------------------------

## 27. Technical architecture

### 27.1 Baseline stack

Latest selected baseline:

  Layer                                Technology
  ------------------------------------ ----------------------------------
  Backend                              Laravel 13.x
  PHP                                  PHP 8.4 or 8.5
  Frontend starter                     Laravel React Starter Kit
  Authentication                       Laravel Fortify
  Server/client bridge                 Inertia.js v3
  Frontend                             React 19 + TypeScript
  Styling                              Tailwind CSS
  UI primitives                        shadcn/ui
  Routing/type-safe route generation   Wayfinder
  Admin UI                             Filament Admin + Security panels

Before deployment, verify package compatibility with the exact Laravel,
PHP, Inertia, React, and Filament versions selected for the project.
Version pins and upgrade policy belong in `composer.json`, lockfiles,
and package manifests.

### 27.2 Domain-driven structure

The application uses top-level domain folders under
`app/Domains/{Domain}`. Avoid repeating a nested `Domain/` folder inside
each domain.

Namespace conventions:

-   `App\Domains\...`
-   `App\Infrastructure\...`
-   `App\Presentation\...`

Presentation examples:

-   `Presentation/Web/controllers/{Domain}`
-   `Presentation/Web/requests/{Domain}`
-   `Presentation/Web/middleware/{Domain}`

Each domain has one service provider.

### 27.3 Domain boundaries

Planned domain landscape:

-   Identity / Authorization.
-   Public profile and Account Settings capabilities.
-   Content.
-   Music.
-   Licensing.
-   Campaign.
-   AdSpace.
-   Partnership.
-   Commerce.
-   Event.
-   Finance.
-   Subscription.
-   Communication.
-   Support.
-   Legal.
-   Trust.
-   Audit.
-   Platform.
-   Academy.

The domain list is an organizational map, not permission to create
duplicate identity/profile models. Keep Laravel's canonical User and
Fortify defaults intact.

### 27.4 Cross-domain communication

Do not directly mutate another domain's models or tables.

Use:

-   Domain actions / application services.
-   Narrow read-only contracts or query interfaces.
-   Domain events and listeners.
-   Explicit integration contracts.
-   Transactional outbox or equivalent reliable event publication where
    needed.

Examples:

-   Campaign requests escrow funding from Finance.
-   Finance checks payout eligibility through a Trust contract.
-   Trust publishes a verification decision event.
-   Subscription/Platform resolves the user's effective plan and limits.
-   Audit records sensitive actions through a stable audit interface.

### 27.5 Frontend-first implementation

The frontend may be prototyped in Google AI Studio before Laravel
integration.

Rules for the prototype:

-   Build in the existing project; do not replace existing code
    unnecessarily.
-   Preserve working routes, components, styles, and state.
-   Implement one stage at a time.
-   Use realistic mock data and deterministic mock state.
-   Keep data access behind service/API boundaries so mock services can
    later be replaced.
-   Clearly distinguish mock success from backend-confirmed success.
-   Do not store passwords, tokens, recovery codes, or sensitive
    documents in local storage.
-   Provide loading, empty, error, validation, permission, and success
    states.
-   Use responsive and accessible components.
-   Keep public data separate from private authenticated data.
-   Keep admin interfaces out of the React user frontend.

------------------------------------------------------------------------

## 28. Frontend implementation stages

The following stages have already been established as the initial
frontend progression.

  -----------------------------------------------------------------------
  Stage                   Name                    Scope
  ----------------------- ----------------------- -----------------------
  01                      Guest Discovery         Public website, profile
                                                  discovery, public
                                                  profile pages

  02                      Registration & Account  Registration UX and
                          Provisioning            provisioning states

  03                      Email Verification &    Verification, login,
                          Sign-In Security        2FA challenge, password
                                                  recovery

  04                      Onboarding & Public     Handle, display name,
                          Profile Completion      profile fields, preview

  05                      Public Avatar & Profile Avatar/banner upload
                          Image Management        and editing UX

  06                      User Control Panel      Overview, settings,
                                                  security,
                                                  notifications, privacy,
                                                  preferences, support

  07                      Account Mode &          Personal baseline and
                          Professional Capability professional capability
                          Upgrades                application

  08+                     Marketplace and domain  Campaigns and remaining
                          workflows               product domains;
                                                  detailed stage order to
                                                  be planned
  -----------------------------------------------------------------------

### 28.1 Stage acceptance rules

A stage is not complete merely because a screen renders. It should
include:

-   All agreed screens and routes.
-   Responsive behavior.
-   Navigation and back/forward behavior.
-   Form validation.
-   Loading and disabled states.
-   Empty, error, and success states.
-   Permission and privacy boundaries.
-   Keyboard accessibility.
-   Consistent design system.
-   Mock service behavior where backend is not connected.
-   No regressions to previous stages.

### 28.2 Stage 08 and beyond

Campaign Authoring & Discovery was identified as the next likely stage
after Stage 07. The remaining stages should be planned around domain
dependencies, not invented as final locked sequence. A practical order
to validate is:

1.  Campaign authoring and discovery.
2.  Applications, assignments, and deliverables.
3.  Content and Music portfolio/catalog capabilities.
4.  Finance wallet and transaction history.
5.  Trust verification and eligibility.
6.  Licensing.
7.  Commerce.
8.  Events.
9.  AdSpace and Partnerships.
10. Subscriptions and Academy.
11. Support, Legal, Communication, and operational completion.

------------------------------------------------------------------------

## 29. Shared UX and quality requirements

Every interactive feature should define:

-   Purpose and user value.
-   Eligible user/capability.
-   Entry point and route.
-   Required fields and validation.
-   Primary and secondary actions.
-   State transitions.
-   Loading behavior.
-   Empty state.
-   Error state and retry behavior.
-   Success confirmation.
-   Permission checks.
-   Privacy classification.
-   Audit requirements.
-   Backend owner/domain.
-   API or action contract.
-   Responsive behavior.
-   Accessibility expectations.

### 29.1 Design system

Use a consistent, professional, modern platform design:

-   Consistent spacing, typography, color, radius, elevation, and icon
    rules.
-   Clear hierarchy and readable content density.
-   Consistent buttons, inputs, dialogs, cards, tables, tabs, menus, and
    notifications.
-   Strong mobile navigation and touch targets.
-   Distinct but coherent public, authenticated, and administrative
    visual systems.
-   Avoid decorative UI that obscures task completion.

### 29.2 Accessibility

-   Semantic HTML.
-   Keyboard-operable controls.
-   Visible focus.
-   Proper labels and descriptions.
-   Accessible validation and error announcements.
-   Sufficient contrast.
-   Alternative text for meaningful images.
-   Reduced-motion support where applicable.

### 29.3 Security and privacy

-   Server-side authorization for every protected operation.
-   Validate and normalize input on the backend.
-   Protect against CSRF, XSS, injection, mass assignment, and insecure
    direct object references.
-   Rate-limit authentication, verification, recovery, and sensitive
    actions.
-   Keep secrets out of logs and frontend storage.
-   Use least-privilege access.
-   Separate public profile fields from private user/security data.
-   Apply secure upload and download policies.
-   Audit privileged and financial operations.
-   Use step-up authentication for sensitive actions where appropriate.

------------------------------------------------------------------------

## 30. Core user journeys

### 30.1 New user

1.  Visit public website.
2.  Review features and pricing.
3.  Register with email and password.
4.  Verify email.
5.  Sign in.
6.  Complete or skip optional onboarding fields.
7.  Set public handle and display name.
8.  Use Personal capabilities.
9.  Apply for a professional capability if desired.

### 30.2 Creative upgrade

1.  Open Account Mode.
2.  Choose Creative.
3.  Select Creator or Musician.
4.  Complete the application.
5.  Submit for review.
6.  Track status.
7.  Provide additional information if requested.
8.  Receive approval or rejection.
9.  On approval, gain Creative capabilities without a new identity or
    wallet.

### 30.3 Business upgrade

1.  Open Account Mode.
2.  Choose Brand, Agency, or Record Label.
3.  Complete business application fields.
4.  Submit for review.
5.  Complete Trust verification when required.
6.  Track the application and verification separately.
7.  On approval, activate the appropriate Business capability.

### 30.4 Campaign collaboration

1.  Eligible owner creates a campaign.
2.  Owner configures requirements, deliverables, budget, and schedule.
3.  Campaign pricing is calculated.
4.  Required escrow is funded.
5.  Campaign becomes active.
6.  Eligible Creatives discover and apply.
7.  Owner reviews applications.
8.  Accepted application becomes an assignment.
9.  Creative submits deliverables.
10. Owner reviews and approves according to campaign rules.
11. Finance releases funds through the ledger.
12. Campaign and transaction histories are updated.

### 30.5 Universal wallet use

1.  User opens Wallet.
2.  User reviews eligibility, limits, and minimums.
3.  User initiates deposit or withdrawal.
4.  Backend validates authentication, risk, compliance, limits, and
    transaction data.
5.  Finance records the transaction through the ledger.
6.  User sees the authoritative status and receipt/history entry.

------------------------------------------------------------------------

## 31. Important invariants and non-negotiable rules

1.  One canonical User identity.
2.  One handle per User.
3.  One unified wallet per User.
4.  UUID primary and foreign keys.
5.  Personal is the default baseline capability.
6.  At most one active professional capability at a time.
7.  Pending applications never activate capabilities.
8.  Capability changes do not create a new identity or wallet.
9.  Universal wallet/platform access is not blocked solely because
    professional capability is absent.
10. KYC/KYB and risk eligibility are separate from professional
    capability.
11. Fortify remains the private authentication/security foundation.
12. Public profile settings remain separate from Fortify credential
    settings.
13. No general social feed, follows, likes, or comments.
14. No `Participant` domain.
15. No React admin dashboard; Filament is the admin UI.
16. Admin roles do not live as flags on the User model.
17. All money movement uses Finance and the double-entry ledger.
18. Campaign escrow is funded before activation.
19. Commission is nonzero, 0.01%--100%, and locked at transaction start.
20. No administrator or domain may bypass the ledger.
21. Configuration changes are reasoned, audited, reversible, and
    disclosed where appropriate.
22. Cross-domain communication uses contracts/actions/events, not direct
    model mutation.
23. Frontend mock behavior is never represented as a confirmed backend
    operation.

------------------------------------------------------------------------

## 32. Items requiring explicit product or technical validation

This README intentionally distinguishes established decisions from
details that still need a dedicated specification. Before production
implementation, confirm:

-   Final eight campaign types from the planned consolidation of 17.
-   Exact campaign status machine, revision rules, cancellation,
    dispute, and deadlines.
-   Detailed Creative and Business capability matrix.
-   Exact subtype-specific Brand, Agency, and Record Label capabilities.
-   Workspace membership, invitation, and permission model.
-   Content media types, publishing channels, moderation, storage, and
    retention.
-   Music catalog structure, rights metadata, and integrations.
-   License templates, legal terms, rights taxonomy, and infringement
    process.
-   AdSpace inventory formats, measurement, approval, and fulfillment
    proof.
-   Partnership agreement templates, signing, and milestone rules.
-   Commerce catalog, shipping, taxes, inventory, refund, and dispute
    policies.
-   Event ticket formats, check-in, transfer, cancellation, and refund
    rules.
-   Fan subscription tiers and benefits, separate from UGCFYP
    Membership.
-   Booking product details and the booking commission workflow.
-   Exact withdrawal commission cap and rounding behavior.
-   Currency conversion, exchange-rate source, and multi-currency limit
    aggregation.
-   KYC/KYB requirements by country and provider selection.
-   Data retention, privacy requests, and legal jurisdiction
    requirements.
-   Academy curriculum, course model, assessment, and certificates.
-   Exact Filament resource list and two-person approval matrix.
-   Final API contracts and frontend-to-backend integration plan.
-   Exact package versions and compatibility matrix.

No unconfirmed item should be silently promoted to a locked business
rule.

------------------------------------------------------------------------

## 33. Recommended implementation governance

For each domain or frontend stage, maintain a specification containing:

1.  Scope and non-scope.
2.  Confirmed business rules.
3.  Actors and authorization.
4.  User journeys.
5.  Screens and routes.
6.  Complete feature/function inventory.
7.  State machine.
8.  Data ownership and model boundaries.
9.  Validation and error behavior.
10. API/actions/events.
11. Security and privacy classification.
12. Audit requirements.
13. Acceptance criteria.
14. Tests.
15. Dependencies and rollout plan.

### Definition of done

A feature is complete only when:

-   Its business rules are documented.
-   Its domain ownership is clear.
-   Its authorization is enforced server-side.
-   Its normal and exceptional states are implemented.
-   Its data is validated and protected.
-   Its audit and financial requirements are satisfied.
-   Its tests cover success, failure, edge, and permission cases.
-   Its UI is responsive and accessible.
-   Its documentation and integration contracts are updated.

------------------------------------------------------------------------

## 34. Closing product statement

UGCFYP is one connected platform, not a collection of separate
identities. A person starts with Personal capabilities, can apply for
one professional capability, and uses the same identity and unified
wallet across eligible platform activities. Creators, Musicians, Brands,
Agencies, and Record Labels gain tools appropriate to their capabilities
while shared platform services --- Finance, Trust, Communication,
Support, Legal, Audit, and Platform controls --- protect the experience.

The implementation must preserve the confirmed business rules, keep
domain boundaries explicit, and mark unresolved decisions for review
rather than inventing final behavior.
