// @ts-check
import { CHAPTER_BODY, CHAPTER_LABEL, CHAPTER_TITLE } from './chapterType.js';
import './TemplateWelcome.css';

/** @param {{door: 'a' | 'b'}} props */
export default function TemplateWelcome({ door }) {
  return (
    <section data-template-welcome={door} className="pin-frame sticky top-0 flex items-center text-white">
      <div>
        <p className={`${CHAPTER_LABEL} mb-3 tracking-widest text-ember`}>Allen Code Co.</p>
        <h2 className={CHAPTER_TITLE}>Welcome. I’m Chris Allen.</h2>
        <p className={`${CHAPTER_BODY} mt-5`}>
          {door === 'a'
            ? 'Tap a building to explore my services and products. What would you like to build for your business? Email me directly. I’m the one who’ll read your message and build your project.'
            : 'Tap a building to explore a design. See one you’d make your own? Tell me what you’d change. I’m the one who’ll read your email and build your site.'}
        </p>
        <a href="mailto:chris@allencodeco.com" className="mono mt-4 inline-flex items-center text-sm text-ember underline sm:text-base">
          chris@allencodeco.com
        </a>
      </div>
    </section>
  );
}
