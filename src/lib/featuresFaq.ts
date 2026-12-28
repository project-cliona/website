// FAQs for the /features page. Plain-text answers so they can also be
// published as FAQPage structured data.

export interface FaqItem {
  q: string;
  a: string;
}

export interface FaqGroup {
  id: string;
  label: string;
  items: FaqItem[];
}

export const FEATURES_FAQ: FaqGroup[] = [
  {
    id: "getting-started",
    label: "Getting started",
    items: [
      {
        q: "What is Squalto?",
        a: "Squalto is a platform for running your business on the official WhatsApp Business API. You connect your number, create message templates, import contacts, send campaigns, reply from a shared team inbox, automate follow-ups and track results, all from one dashboard.",
      },
      {
        q: "How long does it take to get set up?",
        a: "About 10 minutes. You connect your number through Meta's official Embedded Signup inside your Squalto dashboard, and we handle the phone registration and webhooks for you. Our step-by-step setup guide walks you through every screen.",
      },
      {
        q: "What do I need before I start?",
        a: "A Facebook account with admin access to your business portfolio (or the ability to create one), a phone number that can receive an SMS or voice call, your business website, and basic business details such as your legal name and address.",
      },
      {
        q: "Can I use a number that's on the WhatsApp app today?",
        a: "Not as it is. A number can be on the WhatsApp or WhatsApp Business app, or on the API, but not both. Back up your chats, delete the WhatsApp account from the app, then connect the number to Squalto. Or use a fresh number.",
      },
      {
        q: "Do I need a developer?",
        a: "No. Everything works from the dashboard. If you do want to build something custom, there's an API, a typed Node.js SDK and API keys on the Developers page.",
      },
    ],
  },
  {
    id: "messaging",
    label: "Messaging",
    items: [
      {
        q: "Why do I need message templates?",
        a: "WhatsApp requires a Meta-approved template whenever your business starts a conversation, for example an offer, an order update or a one-time passcode. When a customer messages you first, you can reply freely for 24 hours. Squalto's AI drafts templates that follow WhatsApp's guidelines, but Meta always makes the final approval decision.",
      },
      {
        q: "How many people can I message at once?",
        a: "Campaigns go out in batches, with automatic retries for messages that fail, so they scale to large audiences. Meta sets a daily limit on how many customers each number can start conversations with. It's lower for unverified businesses and rises as you verify your business and keep your quality rating high.",
      },
      {
        q: "How do I keep my number in good standing?",
        a: "Only message people who agreed to hear from you, and make it easy to opt out. Meta rates every number on how customers respond, and blocks and reports pull that rating down. Squalto shows delivery and read rates for every campaign so you can see what's working.",
      },
      {
        q: "Is every business allowed on WhatsApp?",
        a: "No. Meta's WhatsApp Business and Commerce policies don't allow some industries, for example alcohol, tobacco, gambling and certain supplements. Check those policies if you're unsure.",
      },
    ],
  },
  {
    id: "pricing-team",
    label: "Pricing & team",
    items: [
      {
        q: "How much does Squalto cost?",
        a: "Start on the Free plan, with no credit card, and connect your WhatsApp number. When you're ready, Pro gives you every feature with no limits for ₹1,499 a month + GST, or less with quarterly (10% off) or yearly (20% off) billing. Meta's own WhatsApp message fees are separate.",
      },
      {
        q: "Can my whole team use the same inbox?",
        a: "Yes. Every WhatsApp conversation lands in one shared inbox, and new messages and read status sync in real time for everyone on your team.",
      },
      {
        q: "Does Squalto work with my other tools?",
        a: "Yes. You can send messages from your own app with the API and Node.js SDK, or connect Squalto to Claude and manage WhatsApp by chatting. More e-commerce, payments and CRM integrations are on the way.",
      },
    ],
  },
];
