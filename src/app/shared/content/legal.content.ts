export interface LegalBullet {
  label?: string;
  text: string;
}

export interface LegalLink {
  label: string;
  href: string;
}

export interface LegalSection {
  heading: string;
  paragraphs: string[];
  bullets?: LegalBullet[];
  /** Rendered as clickable links after the bullets (external links open in a new tab). */
  links?: LegalLink[];
}

export interface LegalDoc {
  slug: string;
  title: string;
  eyebrow: string;
  lastUpdated: string;
  intro: string;
  /** Shown on its own, without the site navigation, footer or Next Jedi branding. */
  standalone?: boolean;
  sections: LegalSection[];
}

// ---------------------------------------------------------------------------
// Business details — single source of truth for all legal pages.
// TODO(kyc): add `address` (registered business address) and `gstin` here, then
// restore the "Registered Address" section and the GSTIN line in the contact
// doc below. Razorpay's reviewers look for a physical address on Contact Us.
// ---------------------------------------------------------------------------
export const BUSINESS = {
  legalName: 'Next Jedi',
  proprietor: 'Arunabh Priyadarshi',
  type: 'Sole Proprietorship',
  email: 'arunabh@nextjedi.com',
  hours: 'Monday to Friday, 10:00 AM – 6:00 PM IST',
};

const GOOGLE_PERMISSIONS_URL = 'https://security.google.com/settings/security/permissions';

export const LEGAL_DOCS: Record<string, LegalDoc> = {
  // Company privacy policy (NEX-1810): the website, its forms and sign-in. Each app keeps its
  // own policy at /<slug>/privacy-policy.
  privacy: {
    slug: 'privacy',
    title: 'Privacy Policy',
    eyebrow: 'Legal',
    lastUpdated: 'November 30, 2026',
    intro: `This policy explains what data ${BUSINESS.legalName} collects, why, and how we protect it. It covers our website nextjedi.com, including its forms and sign-in.`,
    sections: [
      {
        heading: '1. Who we are',
        paragraphs: [
          `${BUSINESS.legalName} is a ${BUSINESS.type} based in India. The proprietor is ${BUSINESS.proprietor}.`,
          'The business is Udyam registered as an MSME (micro, small and medium enterprise) in India.',
          `${BUSINESS.legalName} is the data fiduciary for the data described here. You can reach us at ${BUSINESS.email}.`,
        ],
      },
      {
        heading: '2. What this policy covers',
        paragraphs: [
          'This policy covers our website, nextjedi.com, including its forms and sign-in.',
          'Each of our mobile apps has its own privacy policy. You can find it on that app\'s page on this website.',
        ],
      },
      {
        heading: '3. What data we collect',
        paragraphs: [
          'Some pages have forms: an app waitlist, a beta tester sign-up, an early-adopter (founder spot) reservation, an idea box and a support form. If you fill one in, we collect what you type: usually your name, your email address, the app and platform you chose, and your message. The idea box does not ask for your name or email.',
          'You can sign in to nextjedi.com with an email code or with Google. Signing in creates an account with our sign-in service, which stores your name, email address and, if you use Google, the basic profile Google shares (name, email and picture).',
        ],
      },
      {
        heading: '4. How we use the data',
        paragraphs: [
          'We use form entries only to reply to you, add you to the waitlist, tester list or founder list you asked for, and improve our apps. We send you a confirmation email.',
          'Your account lets you see your reservations and messages, and links new form entries to it.',
        ],
      },
      {
        heading: '5. Cookies, analytics and server logs',
        paragraphs: [
          'nextjedi.com does not set cookies itself and does not use analytics or advertising trackers. If we add analytics, we will update this policy first.',
          'While you are signed in, your browser keeps sign-in data, only to keep you signed in. Signing out removes it. Our sign-in page sets its own cookie to keep you signed in there.',
          'Our hosting providers may keep standard server logs, such as IP addresses, for security and reliability.',
        ],
      },
      {
        heading: '6. Where we store data',
        paragraphs: [
          'Form entries are stored by Next Jedi in its own database, which only our team can access.',
        ],
      },
      {
        heading: '7. Selling and sharing data',
        paragraphs: [
          'We do not sell any data. We do not share it with advertisers or data brokers.',
          'We share data only as follows:',
        ],
        bullets: [
          { label: 'Email delivery provider.', text: 'It processes your email address only to deliver our emails.' },
          { label: 'Hosting providers.', text: 'They run the systems behind our website, its forms and our sign-in service.' },
          { label: 'Font service.', text: 'Our pages load fonts from an outside service. Your browser connects to it, so it receives your IP address and basic browser details.' },
          { label: 'Legal requirements.', text: 'We will disclose data if the law requires it.' },
        ],
      },
      {
        heading: '8. How to ask for deletion',
        paragraphs: [
          `You can email ${BUSINESS.email} to ask us to delete your data, including your form entries and your account. We will delete it within 30 days and confirm by email.`,
        ],
      },
      {
        heading: '9. Security',
        paragraphs: [
          'We use HTTPS for all connections. We limit access to your data to our team. We keep app secrets out of our code.',
          'No system is perfectly secure. If a breach affects your data, we will tell you and the authorities as the law requires.',
        ],
      },
      {
        heading: '10. Children',
        paragraphs: [
          'We do not knowingly collect data from children.',
        ],
      },
      {
        heading: '11. Your rights (DPDP Act)',
        paragraphs: [
          'Under India\'s Digital Personal Data Protection Act, 2023, you can ask us to:',
        ],
        bullets: [
          { text: 'Tell you what personal data we hold about you and how we use it.' },
          { text: 'Correct or update your data.' },
          { text: 'Delete your data.' },
          { text: 'Withdraw your consent.' },
          { text: 'Nominate a person to act for you.' },
        ],
      },
      {
        heading: '12. Grievance contact',
        paragraphs: [
          `Send any request or complaint to our grievance contact, ${BUSINESS.proprietor}, at ${BUSINESS.email}. We reply within 1 to 2 business days.`,
          'If you are not satisfied with our answer, you can complain to the Data Protection Board of India.',
        ],
        links: [
          { label: `Email the grievance contact: ${BUSINESS.email}`, href: `mailto:${BUSINESS.email}` },
        ],
      },
      {
        heading: '13. Changes to this policy',
        paragraphs: [
          'We may update this policy. When we do, we will change the date at the top of this page.',
        ],
      },
      {
        heading: '14. Contact',
        paragraphs: [
          `Questions about this policy? Email ${BUSINESS.email}.`,
        ],
        links: [
          { label: BUSINESS.email, href: `mailto:${BUSINESS.email}` },
        ],
      },
    ],
  },

  // Policy of the proprietor's own social publishing tool, at /social/privacy. Kept apart from the
  // company policy: nothing on the site links to it. Platform app settings point here.
  socialPrivacy: {
    slug: 'social/privacy',
    title: 'Social Publishing Tool Privacy Policy',
    eyebrow: 'Legal',
    lastUpdated: 'November 30, 2026',
    intro: 'This policy explains what data the social publishing tool collects, why, and how it is protected. It covers only this tool.',
    standalone: true,
    sections: [
      {
        heading: '1. Who operates the tool',
        paragraphs: [
          `The tool is operated by ${BUSINESS.proprietor}, as a ${BUSINESS.type} based in India, Udyam registered as an MSME (micro, small and medium enterprise) in India.`,
          `In this policy, "I" and "me" mean ${BUSINESS.proprietor}. I am the data fiduciary for the data described here. You can reach me at ${BUSINESS.email}.`,
        ],
      },
      {
        heading: '2. What the tool is',
        paragraphs: [
          'I use the tool to manage posting and promotion across my own brands: to write, schedule and publish posts to their social media accounts.',
          'It is for my own use only. It is not offered to other users, and public sign-up is turned off.',
          'The tool can connect to these platforms: YouTube, LinkedIn, Facebook, Instagram, Threads and X.',
        ],
      },
      {
        heading: '3. What data the tool collects',
        paragraphs: [
          'When I connect a social media account, the platform sends the tool some data. The tool collects only what it needs:',
        ],
        bullets: [
          { label: 'Access tokens.', text: 'These let the tool act for the connected account. They include access tokens and refresh tokens.' },
          { label: 'Profile data.', text: 'The account or channel ID, name, username and profile picture. The email address, if the platform shares it.' },
          { label: 'Content.', text: 'The posts, videos, images, captions and schedules I create in the tool.' },
          { label: 'Publishing results.', text: 'The ID, link and status of each published post.' },
          { label: 'Engagement on my posts.', text: 'Views, likes, comments and other statistics on my own posts, where the platform provides them. Comments can include other people\'s names and words.' },
          { label: 'Login details.', text: 'My email address and a hashed password for the tool.' },
        ],
      },
      {
        heading: '4. How the data is used',
        paragraphs: [
          'I use the data only to run the tool for my own accounts. That means:',
        ],
        bullets: [
          { text: 'Publishing and scheduling posts.' },
          { text: 'Showing which accounts are connected.' },
          { text: 'Showing the status and statistics of posts.' },
          { text: 'Reading and replying to comments on my own posts.' },
          { text: 'Drafting posts and replies. I approve them before they are posted.' },
        ],
      },
      {
        heading: '5. YouTube API Services',
        paragraphs: [
          'The tool uses YouTube API Services. Anyone who uses the tool with YouTube agrees to be bound by the YouTube Terms of Service. Google\'s Privacy Policy also applies to data handled through YouTube.',
          'With the channel owner\'s permission, the tool can upload videos, edit video details, read channel details, and read video statistics and comments. It does this only for the channels of my own brands.',
          'The access tokens and channel data are stored on systems I control. I do not sell this data. I share it only as described in section 10.',
          'AI service providers may process comments on my videos to help draft replies.',
          `You can revoke the tool's access at any time in your Google security settings: ${GOOGLE_PERMISSIONS_URL}. After access is revoked, I delete the data received from YouTube within 30 days.`,
        ],
        links: [
          { label: 'YouTube Terms of Service', href: 'https://www.youtube.com/t/terms' },
          { label: 'Google Privacy Policy', href: 'https://policies.google.com/privacy' },
          { label: 'Google security settings (revoke access)', href: GOOGLE_PERMISSIONS_URL },
        ],
      },
      {
        heading: '6. LinkedIn',
        paragraphs: [
          'The tool uses the LinkedIn API to publish posts for the LinkedIn accounts I connect. If LinkedIn approves page access, it will also publish to LinkedIn Pages I administer.',
          'From LinkedIn the tool receives the member ID, name, profile picture, email address and an access token.',
          'This data is used only to publish my own posts and to show which account is connected. The tool does not collect data about other LinkedIn members. I do not use LinkedIn data for advertising, and I do not sell or share it.',
          'You can remove the tool\'s access in your LinkedIn settings, under Data privacy, then Permitted services.',
        ],
      },
      {
        heading: '7. Meta: Facebook, Instagram and Threads',
        paragraphs: [
          'The tool uses Meta\'s APIs to publish to the Facebook Pages, Instagram accounts and Threads accounts I connect.',
          'From Meta the tool receives the account or Page ID, name, profile picture and access tokens. For my own posts, it also receives statistics and comments.',
          'This data is used only to publish my posts, show their statistics, and read and reply to comments on them. Comments are used only to respond on my own posts. AI service providers may process these comments to help draft replies.',
          'I do not use Meta data for advertising, and I do not sell it. I share it only as described in section 10.',
          'You can remove the tool\'s access in your Facebook settings, under Business integrations, or in your Instagram settings, under Website permissions.',
        ],
      },
      {
        heading: '8. X',
        paragraphs: [
          'The tool uses the X API to publish posts for the X accounts I connect.',
          'From X the tool receives account details and access tokens, and, where X provides them, statistics and replies on my own posts.',
          'This data is used only as described in section 4. I do not use X data for advertising, and I do not sell it. I share it only as described in section 10.',
          'You can remove the tool\'s access in your X settings, in the list of connected apps.',
        ],
      },
      {
        heading: '9. Where data is stored',
        paragraphs: [
          'The tool\'s access tokens and account data are stored on systems I control. Access is limited to me.',
          'I keep backups of this data on systems I control, with access limited to me.',
          'Media files that are published may be stored with a cloud storage provider.',
        ],
      },
      {
        heading: '10. Who receives data',
        paragraphs: [
          'I do not sell any data. I do not share it with advertisers or data brokers.',
          'Data is shared only as follows:',
        ],
        bullets: [
          { label: 'Social platforms.', text: 'The tool exchanges data with the connected platforms, to publish, reply, and read information about the accounts and posts.' },
          { label: 'Cloud storage provider.', text: 'It may store media files that are published.' },
          { label: 'AI service providers.', text: 'They may process post text and comments on my own posts, to help draft posts and replies. Comments can include other people\'s names and words. I approve each post and reply before it is posted.' },
          { label: 'Messaging provider.', text: 'It carries draft posts, replies and media to me for review. Reply drafts can include other people\'s names and words.' },
          { label: 'Page hosting and font services.', text: 'The provider that serves this page may keep standard server logs, such as IP addresses. This page loads fonts from an outside service, which receives your IP address and basic browser details.' },
          { label: 'Legal requirements.', text: 'I will disclose data if the law requires it.' },
        ],
      },
      {
        heading: '11. How long data is kept',
        paragraphs: [
          'Access tokens and account data are kept while an account is connected.',
          'When an account is disconnected from the tool, or its access is revoked on the platform, I delete its tokens and the data received from that platform within 30 days. This includes backups.',
          'Posts that were already published stay on the platform. To remove them, delete them on that platform.',
        ],
      },
      {
        heading: '12. How to remove access or ask for deletion',
        paragraphs: [
          'You can revoke the tool\'s access at any time in the platform\'s own settings, as described above.',
          `You can also email ${BUSINESS.email} to ask me to delete your data. I will delete it within 30 days and confirm by email.`,
        ],
      },
      {
        heading: '13. Cookies',
        paragraphs: [
          'The tool sets a login cookie only in my own browser.',
        ],
      },
      {
        heading: '14. Security',
        paragraphs: [
          'The tool uses HTTPS for connections. Access to the tool and its data is limited to me. App secrets are kept out of code.',
          'No system is perfectly secure. If a breach affects your data, I will tell you and the authorities as the law requires.',
        ],
      },
      {
        heading: '15. Children',
        paragraphs: [
          'The tool is not meant for children. I do not knowingly collect data from children.',
        ],
      },
      {
        heading: '16. Your rights (DPDP Act)',
        paragraphs: [
          'Under India\'s Digital Personal Data Protection Act, 2023, you can ask me to:',
        ],
        bullets: [
          { text: 'Tell you what personal data I hold about you and how I use it.' },
          { text: 'Correct or update your data.' },
          { text: 'Delete your data.' },
          { text: 'Withdraw your consent.' },
          { text: 'Nominate a person to act for you.' },
        ],
      },
      {
        heading: '17. Grievance contact',
        paragraphs: [
          `Send any request or complaint to me, ${BUSINESS.proprietor}, the grievance contact, at ${BUSINESS.email}. I reply within 1 to 2 business days.`,
          'If you are not satisfied with my answer, you can complain to the Data Protection Board of India.',
        ],
        links: [
          { label: `Email the grievance contact: ${BUSINESS.email}`, href: `mailto:${BUSINESS.email}` },
        ],
      },
      {
        heading: '18. Changes to this policy',
        paragraphs: [
          'I may update this policy. When I do, I will change the date at the top of this page.',
        ],
      },
      {
        heading: '19. Contact',
        paragraphs: [
          `Questions about this policy? Email ${BUSINESS.email}.`,
        ],
        links: [
          { label: BUSINESS.email, href: `mailto:${BUSINESS.email}` },
        ],
      },
    ],
  },

  terms: {
    slug: 'terms',
    title: 'Terms & Conditions',
    eyebrow: 'Legal',
    lastUpdated: 'July 17, 2026',
    intro: `These Terms & Conditions govern your use of the websites, applications, and digital products offered by ${BUSINESS.legalName} ("we", "us", "our"), a ${BUSINESS.type} based in India. By accessing our sites or purchasing our products, you agree to these terms.`,
    sections: [
      {
        heading: '1. About Us',
        paragraphs: [
          `${BUSINESS.legalName} is a ${BUSINESS.type} that builds and sells digital products, including mobile applications and related digital services. You can reach us at ${BUSINESS.email}.`,
        ],
      },
      {
        heading: '2. Products & Services',
        paragraphs: [
          'We offer digital products such as mobile applications, in-app purchases, subscriptions, and related digital services. Product descriptions, features, and prices are shown on the respective product page and are subject to change without prior notice.',
        ],
      },
      {
        heading: '3. Pricing & Payment',
        paragraphs: [
          'All prices are listed in Indian Rupees (₹) unless stated otherwise and are inclusive of applicable taxes unless noted. Payments are processed securely through our payment gateway partner, Razorpay. We do not store your card or banking details on our servers.',
        ],
      },
      {
        heading: '4. Licence to Use',
        paragraphs: [
          'On purchase, you receive a personal, non-exclusive, non-transferable licence to use the product for its intended purpose. You may not resell, redistribute, decompile, or reverse-engineer our products except as permitted by law.',
        ],
      },
      {
        heading: '5. Acceptable Use',
        paragraphs: [
          'You agree not to misuse our products or services, attempt to gain unauthorised access, disrupt the service, or use it for any unlawful purpose.',
        ],
      },
      {
        heading: '6. Intellectual Property',
        paragraphs: [
          `All content, trademarks, logos, and software associated with our products are the property of ${BUSINESS.legalName} and are protected by applicable intellectual property laws.`,
        ],
      },
      {
        heading: '7. Limitation of Liability',
        paragraphs: [
          'Our products are provided on an "as is" basis. To the maximum extent permitted by law, we are not liable for any indirect, incidental, or consequential damages arising from the use of our products.',
        ],
      },
      {
        heading: '8. Governing Law',
        paragraphs: [
          'These terms are governed by the laws of India. Any disputes are subject to the exclusive jurisdiction of the courts located in our registered place of business.',
        ],
      },
      {
        heading: '9. Contact',
        paragraphs: [
          `For any questions about these terms, email us at ${BUSINESS.email}. We respond within 1–2 business days.`,
        ],
      },
    ],
  },

  refund: {
    slug: 'refund',
    title: 'Refund & Cancellation Policy',
    eyebrow: 'Legal',
    lastUpdated: 'July 17, 2026',
    intro: `This policy explains cancellations and refunds for purchases made from ${BUSINESS.legalName}. Because we sell digital products, please read this carefully before purchasing.`,
    sections: [
      {
        heading: '1. Nature of Our Products',
        paragraphs: [
          'We sell digital goods and services (mobile applications, in-app purchases, subscriptions, and digital content). These are delivered electronically and are not physical goods.',
        ],
      },
      {
        heading: '2. Cancellations',
        paragraphs: [
          'You may cancel a recurring subscription at any time from your account or by emailing us. On cancellation, your subscription remains active until the end of the current billing period, and you will not be charged for the next cycle.',
        ],
      },
      {
        heading: '3. Refunds',
        paragraphs: [
          'As our products are digital and delivered immediately, purchases are generally non-refundable once access has been granted. However, we will consider a refund in the following cases:',
        ],
        bullets: [
          { label: 'Duplicate charge', text: '— you were accidentally charged more than once for the same purchase.' },
          { label: 'Non-delivery', text: '— you were charged but did not receive access to the product due to a technical fault on our side.' },
          { label: 'Verified defect', text: '— the product is materially non-functional and we are unable to resolve the issue within a reasonable time.' },
        ],
      },
      {
        heading: '4. How to Request a Refund',
        paragraphs: [
          `Email ${BUSINESS.email} within 7 days of the transaction with your order/payment ID and a description of the issue. We will review and respond within 3 business days.`,
        ],
      },
      {
        heading: '5. Refund Processing Time',
        paragraphs: [
          'Approved refunds are issued to the original payment method via Razorpay and typically reflect in your account within 5–7 business days, depending on your bank or card issuer.',
        ],
      },
      {
        heading: '6. Contact',
        paragraphs: [
          `Questions about a refund or cancellation? Email ${BUSINESS.email} and we will respond within 1–2 business days.`,
        ],
      },
    ],
  },

  shipping: {
    slug: 'shipping',
    title: 'Shipping & Delivery Policy',
    eyebrow: 'Legal',
    lastUpdated: 'July 17, 2026',
    intro: `${BUSINESS.legalName} sells digital products only. This policy explains how our products are delivered.`,
    sections: [
      {
        heading: '1. Digital Delivery',
        paragraphs: [
          'All our products are digital. We do not ship any physical goods, so no shipping charges apply.',
        ],
      },
      {
        heading: '2. How You Receive Your Purchase',
        paragraphs: [
          'Access to paid features, subscriptions, or content is granted electronically and is typically available immediately after a successful payment. Depending on the product, this may be delivered:',
        ],
        bullets: [
          { label: 'In-app', text: '— the purchased feature or content unlocks within the application on the account/device used at purchase.' },
          { label: 'By email', text: '— where applicable, access details or a confirmation are sent to the email address provided at checkout.' },
        ],
      },
      {
        heading: '3. Delivery Timeframe',
        paragraphs: [
          'Digital delivery is usually instant. In rare cases of a processing delay, access is granted within 24 hours of a confirmed payment.',
        ],
      },
      {
        heading: '4. Delivery Issues',
        paragraphs: [
          `If you have paid but not received access, contact us at ${BUSINESS.email} with your payment ID and we will resolve it promptly.`,
        ],
      },
    ],
  },

  contact: {
    slug: 'contact',
    title: 'Contact Us',
    eyebrow: 'Support',
    lastUpdated: 'July 17, 2026',
    intro: `We'd love to hear from you. Reach ${BUSINESS.legalName} through any of the channels below.`,
    sections: [
      {
        heading: 'Email',
        paragraphs: [
          BUSINESS.email,
          'This is our primary support channel. We respond to all queries within 1–2 business days.',
        ],
      },
      {
        heading: 'Support Hours',
        paragraphs: [BUSINESS.hours],
      },
      {
        heading: 'Business Details',
        paragraphs: [
          `${BUSINESS.legalName} — ${BUSINESS.type}`,
          `Proprietor: ${BUSINESS.proprietor}`,
        ],
      },
    ],
  },
};
