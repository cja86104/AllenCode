// @ts-check
import { roadStories } from './roadStories.js';

/** @type {Record<string, {name:string, description:string}[]>} */
const business = {
  ignite: [
    { name: 'Product introduction', description: 'Lead with the problem your product solves and a clear invitation to get started.' },
    { name: 'Product walkthrough', description: 'Show the interface in context. Fernly uses a team calendar with color-coded appointments.' },
    { name: 'Getting started', description: 'Explain the main features, walk through three setup steps and close with a second invitation.' },
  ],
  monoline: [
    { name: 'Developer profile', description: 'Introduce your specialty and the kind of teams you work with.' },
    { name: 'Project index', description: 'Pair each project with a visual example and a short label that tells visitors what you built.' },
    { name: 'Background and contact', description: 'Describe your experience and invite a conversation about the next project.' },
  ],
  terminal: [
    { name: 'Command-line introduction', description: 'Present your name and specialty as a terminal session, with a custom wireframe graphic.' },
    { name: 'Engineering projects', description: 'Give each tool a name and a purpose in a compact directory visitors can scan.' },
    { name: 'About and contact', description: 'Explain the systems you work on and end with a direct invitation to get in touch.' },
  ],
  gridview: [
    { name: 'Overview', description: 'Compare user activity, sign-ups, open tickets and uptime in four summary cards.' },
    { name: 'Reporting', description: 'Show a twelve-week trend alongside a customer list with plan and account status.' },
    { name: 'Activity feed', description: 'Keep recent changes, reports and team updates together. The preview uses sample data.' },
  ],
  'control-panel': [
    { name: 'Operations overview', description: 'Scan request volume, error rate, response time and deployment counts in a dark workspace.' },
    { name: 'Service health', description: 'Compare environments, build states and recent releases alongside the trend chart.' },
    { name: 'Release history', description: 'Follow deployments and team activity in a time-stamped feed. The preview uses sample data.' },
  ],
  studio: [
    { name: 'Motion identity', description: 'Open with a sculptural graphic and a short introduction to your agency.' },
    { name: 'Selected work', description: 'Show finished projects in motion and explain the work behind each one.' },
    { name: 'Services and inquiries', description: 'Outline how your team works and give prospective clients a place to start a project.' },
  ],
  atelier: [
    { name: 'Featured space', description: 'Open with a full-width photograph and a short statement about your design practice.' },
    { name: 'Project gallery', description: 'Pair each space with its project name and type, from private homes to hospitality work.' },
    { name: 'Studio approach', description: 'Explain how you work with clients and invite them to arrange a first conversation.' },
  ],
};

/** @param {typeof import('../data/templates.js').templates[number]} template */
export function templateDetails(template) {
  return template.inside ?? roadStories[template.id]?.features ?? business[template.id];
}
