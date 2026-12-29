// @ts-check
import { templates } from '../data/templates.js';
import { services } from '../data/services.js';
import { capIdea } from '../scenes/sketchBlocks.js';

const serviceTypes = new Map([
  ['immersive-web-experiences','Immersive Web Experience'],
  ['intelligent-ai-systems','Intelligent AI System'],
  ['custom-saas-builds','Custom SaaS Build'],
  ['mvp-sprints','MVP Sprint'],
  ['ai-integration','AI Integration'],
  ['technical-audits','Technical Audit'],
  ['acquisition-readiness','Acquisition Readiness'],
]);

/**
 * How the brief starts from the address: `?idea=<line>` (from "Type your idea") is its first line,
 * then `?template=<id>` (from the Templates page) names the template it asks about and picks the
 * template project type. Unknown templates and empty ideas add nothing.
 *
 * @param {string | null} templateId
 * @param {string | null} idea
 * @param {string | null} [serviceSlug]
 * @returns {import('./ContactForm.jsx').Prefill}
 */
export function briefPrefill(templateId, idea, serviceSlug) {
  const template = templates.find((t) => t.id === templateId);
  const service = !template && services.find(s=>s.slug===serviceSlug);
  const line = capIdea(idea ?? '');
  if (service) {
    return {
      projectType: serviceTypes.get(service.slug) ?? 'Something else',
      message: [line, `I'd like to discuss ${service.name}.`].filter(Boolean).join('\n\n'),
    };
  }
  const lines = [line, template ? `I'd like to talk about the ${template.name} template.` : ''].filter(Boolean);
  return {
    projectType: template ? 'Website from a template' : undefined,
    message: lines.join('\n\n'),
  };
}
