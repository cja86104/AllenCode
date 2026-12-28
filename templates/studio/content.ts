import interview from './underfire-ai.jpg'
import founders from './founders-helm.jpg'
import lessons from './my-teachers-toolbox.jpg'
import interviewFilm from './underfire-ai.mp4'
import foundersFilm from './founders-helm.mp4'
import lessonsFilm from './my-teachers-toolbox.mp4'

export const agency = { name: 'Allen Code Co.', email: 'chris@allencodeco.com', director: 'Chris Allen' }

export const projects = [
  {
    title: 'UnderFire AI', field: 'Interview coaching', image: interview, film: interviewFilm,
    url: 'https://underfireai.com', color: '#ff653b',
    headline: 'Practice the follow-up.',
    problem: 'A prepared answer can sound perfect on paper. What happens when the interviewer asks which decision was actually yours?',
    decision: 'Separate the pressure of speaking from the work of reflection. Candidates rehearse aloud, then replay the conversation and review how they explained the situation, task, action and result.',
    flow: ['Voice interview', 'Replay', 'STAR feedback']
  },
  {
    title: 'Founders Helm', field: 'Business operations', image: founders, film: foundersFilm,
    url: 'https://foundershelm.com', color: '#b8a3ff',
    headline: 'One founder, ten tools.',
    problem: 'A solo founder can be the sales lead, project manager and bookkeeper in the same afternoon. Each switch usually means opening another tool.',
    decision: 'Organize ten tools around a shared workspace. The owner can move from a client record to planning delivery and sending an invoice under the same login.',
    flow: ['Client record', 'Project plan', 'Invoice']
  },
  {
    title: 'My Teachers Toolbox', field: 'Education', image: lessons, film: lessonsFilm,
    url: 'https://myteacherstoolbox.com', color: '#b7db89',
    headline: 'From a week to a morning.',
    problem: 'A curriculum map describes the year. A teacher still needs to know what to do at 9 AM on Tuesday, and which standards the lesson covers.',
    decision: 'Connect state standards to lesson planning, then turn the weekly plan into a daily runsheet. Teachers can move between the big picture and a single class without rewriting the week.',
    flow: ['State standards', 'Week planner', 'Daily runsheet']
  }
]
export const services = [
  {name:'Web design', steps:['Map the visit','Prototype interactions','Test across devices'],
    copy:'We start with the action a visitor should take. I prototype the path on a phone, then build out the typography, motion and desktop layout.'},
  {name:'Custom software', steps:['Trace a workflow','Define permissions','Build and test'],
    copy:'We walk through a task your team repeats. I map who can see or change each record, then build the handoffs into one application.'},
  {name:'AI integration', steps:['Choose examples','Compare responses','Set limits'],
    copy:'We collect examples of a good answer and the failures you want to avoid. I test model choices against those examples and design cost controls and fallbacks.'}
]
