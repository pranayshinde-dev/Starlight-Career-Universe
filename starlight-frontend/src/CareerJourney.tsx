import { useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  ArrowLeft, ArrowRight, BookOpen, Brain, Check, CheckCircle2, ChevronRight, ExternalLink,
  Compass, GraduationCap, Lightbulb, Map, MessageCircle,
  RefreshCw, Route, ShieldCheck, Sparkles, Target, Trophy, TrendingUp
} from 'lucide-react'

type Stage = 'interests' | 'suggestions' | 'career' | 'aptitude' | 'skills' | 'analysis' | 'reality' | 'roadmap' | 'learning'
type Category = 'Design & Creative Arts' | 'Technology & Engineering' | 'Science & Research' | 'Healthcare & Wellbeing' | 'Business & Entrepreneurship' | 'Media & Communication'
type Question = { category: string; question: string; options: { label: string; area?: Category }[] }
type TestQuestion = { skill: string; question: string; options: string[]; correct: number; explanation: string }
type Career = {
  slug: string; name: string; category: Category; summary: string; day: string;
  skills: string[]; challenges: string[]; study: string; fit: string
}
type Activity = {
  module_key: string
  status: 'not_started' | 'in_progress' | 'needs_improvement' | 'ready' | 'completed'
  lesson_completed: number | boolean
  resource_opened: number | boolean
  quiz_score: number | null
  quiz_total: number | null
  attempt_count: number
  feedback_json?: unknown
}
type WorkflowState = {
  current_stage: Stage; interest_answers: number[]; interest_scores: Record<string, number>;
  suggested_careers: string[]; selected_interest: string; selected_career_slug: string;
  selected_career_name: string; aptitude_answers: number[]; aptitude_result: { score: number; total: number; percentage: number } | null;
  skill_answers: number[]; skill_result: { score: number; total: number; percentage: number } | null;
  analysis_result: Record<string, unknown> | null; reality_check: { acknowledged: boolean; continue: boolean } | null;
  learning_path: { title: string; standard: string; steps: { title: string; description: string; outcome: string }[]; modules: { key: string; title: string; summary: string; lesson: string; resource: string; resource_label: string; resource_url: string; revision: string }[] } | null;
}

const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace(/\/$/, '')
const categories: { name: Category; description: string; color: string; icon: string }[] = [
  { name: 'Design & Creative Arts', description: 'Imagine, create and communicate through visuals and experiences.', color: 'lavender', icon: '✳' },
  { name: 'Technology & Engineering', description: 'Build, solve, experiment and improve how things work.', color: 'blue', icon: '⌘' },
  { name: 'Science & Research', description: 'Ask questions, investigate evidence and discover new ideas.', color: 'mint', icon: '⚗' },
  { name: 'Healthcare & Wellbeing', description: 'Support people, improve wellbeing and solve human challenges.', color: 'peach', icon: '♡' },
  { name: 'Business & Entrepreneurship', description: 'Turn ideas into useful services, products and opportunities.', color: 'gold', icon: '↗' },
  { name: 'Media & Communication', description: 'Tell stories, share information and connect people with ideas.', color: 'sky', icon: '◉' }
]

const interestQuestions: Question[] = [
  { category: 'Your free-time spark', question: 'Which activity would you choose on a free afternoon?', options: [
    { label: 'Design a poster, room, outfit or digital artwork', area: 'Design & Creative Arts' },
    { label: 'Build a small app, gadget or useful solution', area: 'Technology & Engineering' },
    { label: 'Try an experiment and understand why something happens', area: 'Science & Research' },
    { label: 'Help someone learn, feel better or solve a problem', area: 'Healthcare & Wellbeing' }
  ]},
  { category: 'What catches your attention?', question: 'Which video or article are you most likely to open?', options: [
    { label: 'Startups, business ideas and how products reach people', area: 'Business & Entrepreneurship' },
    { label: 'Interviews, documentaries and storytelling', area: 'Media & Communication' },
    { label: 'Illustration, interiors, animation or visual design', area: 'Design & Creative Arts' },
    { label: 'New technology, robots, software or gadgets', area: 'Technology & Engineering' }
  ]},
  { category: 'Your kind of challenge', question: 'Which challenge sounds most satisfying?', options: [
    { label: 'Collect evidence and test whether an idea is true', area: 'Science & Research' },
    { label: 'Understand what someone needs and support them', area: 'Healthcare & Wellbeing' },
    { label: 'Test a small product or service idea with real people', area: 'Business & Entrepreneurship' },
    { label: 'Find a story and communicate it to an audience', area: 'Media & Communication' }
  ]},
  { category: 'How you like to contribute', question: 'In a group project, what role feels natural to you?', options: [
    { label: 'Create the visuals and shape the presentation', area: 'Design & Creative Arts' },
    { label: 'Handle the technical setup and solve issues', area: 'Technology & Engineering' },
    { label: 'Research facts and explain what the evidence says', area: 'Science & Research' },
    { label: 'Listen to people and make sure everyone is supported', area: 'Healthcare & Wellbeing' }
  ]},
  { category: 'Ideas and initiative', question: 'What would you enjoy trying at school or in your community?', options: [
    { label: 'Create an exhibition, visual campaign or creative project', area: 'Design & Creative Arts' },
    { label: 'Build a tool or website that makes a task easier', area: 'Technology & Engineering' },
    { label: 'Organise a useful service, fundraiser or student initiative', area: 'Business & Entrepreneurship' },
    { label: 'Create a podcast, article or awareness campaign', area: 'Media & Communication' }
  ]},
  { category: 'Stories and people', question: 'Which task would keep you curious?', options: [
    { label: 'Support someone through a practical wellbeing activity', area: 'Healthcare & Wellbeing' },
    { label: 'Investigate a question and document evidence', area: 'Science & Research' },
    { label: 'Plan a small venture or student initiative', area: 'Business & Entrepreneurship' },
    { label: 'Interview someone and turn their experience into a story', area: 'Media & Communication' }
  ]},
  { category: 'Your future workday', question: 'Which workday sounds most satisfying?', options: [
    { label: 'Sketch, create, improve and present visual ideas', area: 'Design & Creative Arts' },
    { label: 'Build, test and troubleshoot useful technology', area: 'Technology & Engineering' },
    { label: 'Organize a project, coordinate a team and make decisions', area: 'Business & Entrepreneurship' },
    { label: 'Communicate ideas, tell stories and reach an audience', area: 'Media & Communication' }
  ]}
]

const careers: Career[] = [
  { slug: 'graphic-designer', name: 'Graphic Designer', category: 'Design & Creative Arts', summary: 'Creates visual communication for brands, campaigns, products and digital experiences.', day: 'Understand a brief, research an audience, sketch concepts, build layouts, choose type and color, present work and refine it using feedback.', skills: ['Visual hierarchy', 'Typography', 'Color and layout', 'Creative problem-solving'], challenges: ['Reworking ideas after feedback', 'Balancing creativity with a brief', 'Managing deadlines and multiple versions'], study: 'Explore design-related degrees and diplomas, visual communication programs and portfolio-based admissions. Requirements vary by institution.', fit: 'A good path to explore if you enjoy visual storytelling, making ideas clearer and improving designs through feedback.' },
  { slug: 'ui-ux-designer', name: 'UI/UX Designer', category: 'Design & Creative Arts', summary: 'Designs digital products that are useful, understandable and pleasant to use.', day: 'Talk to users, map a problem, sketch flows, create wireframes and prototypes, test them and improve the experience.', skills: ['User empathy', 'Wireframing', 'Prototyping', 'Visual design'], challenges: ['Listening to feedback that changes your first idea', 'Testing with real users', 'Balancing user needs and technical limits'], study: 'Explore interaction design, product design, human-computer interaction and visual communication programs. Check each course’s eligibility and portfolio expectations.' , fit: 'Worth exploring if you like design and also enjoy understanding how people use apps and websites.' },
  { slug: 'fine-artist', name: 'Fine Artist', category: 'Design & Creative Arts', summary: 'Develops original artwork and visual concepts using traditional or digital media.', day: 'Develop concepts, experiment with materials, practise techniques, make a body of work, document it and exhibit or share it.', skills: ['Observation', 'Composition', 'Material exploration', 'Visual expression'], challenges: ['Long practice cycles', 'Developing a distinct point of view', 'Building a sustainable creative practice'], study: 'Explore fine arts degrees and foundation programs. Review studio practice, portfolio requirements and institution-specific admission rules.' , fit: 'Worth exploring if you enjoy making original artwork and spending time developing ideas.' },
  { slug: 'software-developer', name: 'Software Developer', category: 'Technology & Engineering', summary: 'Builds and maintains software that helps people and organizations solve problems.', day: 'Understand a requirement, plan a solution, write code, test it, fix issues, review changes and document how it works.', skills: ['Logical reasoning', 'Programming', 'Debugging', 'Team communication'], challenges: ['Finding and fixing difficult bugs', 'Learning new tools over time', 'Working with constraints and existing systems'], study: 'Explore computer science, information technology and related engineering programs. Compare mathematics requirements, entrance routes and course syllabi.' , fit: 'Worth exploring if you enjoy logical puzzles, building things and steadily improving a solution.' },
  { slug: 'data-analyst', name: 'Data Analyst', category: 'Technology & Engineering', summary: 'Uses data to answer questions and help teams make informed decisions.', day: 'Clarify a question, collect data, clean it, analyse patterns, create visual summaries and explain findings.', skills: ['Numeracy', 'Spreadsheets and SQL', 'Data visualization', 'Clear communication'], challenges: ['Working with incomplete or messy data', 'Checking assumptions', 'Explaining uncertainty clearly'], study: 'Explore statistics, mathematics, computer science, economics and analytics-related programs. Build practical projects with real datasets.' , fit: 'Worth exploring if you like patterns, asking questions and explaining what numbers mean.' },
  { slug: 'research-scientist', name: 'Research Scientist', category: 'Science & Research', summary: 'Investigates questions systematically and contributes to new knowledge.', day: 'Read existing research, form a question, plan a method, collect observations, analyse results and communicate findings.', skills: ['Curiosity', 'Scientific reasoning', 'Data handling', 'Careful documentation'], challenges: ['Experiments may not work as expected', 'Research takes patience', 'Findings need careful verification'], study: 'Explore science degrees in a subject you enjoy, then review specialization and postgraduate research pathways.' , fit: 'Worth exploring if you enjoy asking why, testing ideas and learning from evidence.' },
  { slug: 'environmental-scientist', name: 'Environmental Scientist', category: 'Science & Research', summary: 'Studies environmental systems and helps assess ways to protect natural resources.', day: 'Study field observations, analyse environmental data, prepare reports and work with communities or technical teams.', skills: ['Observation', 'Research methods', 'Data interpretation', 'Systems thinking'], challenges: ['Working with complex environmental trade-offs', 'Field conditions can vary', 'Evidence may be incomplete'], study: 'Explore environmental science, geography, ecology and related science programs. Check the subject combinations and practical components of each course.' , fit: 'Worth exploring if you care about nature and enjoy combining science with real-world problem-solving.' },
  { slug: 'physiotherapist', name: 'Physiotherapist', category: 'Healthcare & Wellbeing', summary: 'Supports movement, function and recovery through evidence-informed care.', day: 'Assess movement, plan supervised exercises, explain progress, document sessions and adapt support to each person.', skills: ['Communication', 'Anatomy foundations', 'Observation', 'Patience and empathy'], challenges: ['Progress can take time', 'Work requires careful professional boundaries', 'Training includes substantial practical learning'], study: 'Explore recognized physiotherapy programs and verify current eligibility, entrance requirements, registration and clinical training details with official institutions.' , fit: 'Worth exploring if you like biology, movement and helping people work toward practical goals.' },
  { slug: 'psychologist', name: 'Psychologist', category: 'Healthcare & Wellbeing', summary: 'Studies behaviour and mental processes and, with appropriate qualifications, provides assessment or support.', day: 'Listen, assess needs within a professional scope, use evidence-based methods, document work and maintain confidentiality.', skills: ['Listening', 'Research literacy', 'Ethics', 'Clear communication'], challenges: ['Emotional demands', 'Strict ethical boundaries', 'Advanced study and supervised practice may be required'], study: 'Explore psychology degrees and later specialization pathways. Verify current professional qualification and practice requirements through official bodies and institutions.' , fit: 'Worth exploring if you are curious about human behaviour and can approach people with care and respect.' },
  { slug: 'entrepreneur', name: 'Entrepreneur', category: 'Business & Entrepreneurship', summary: 'Builds an idea into a useful product, service or organization.', day: 'Understand a customer problem, test an idea, plan costs, communicate value, learn from feedback and manage operations.', skills: ['Initiative', 'Planning', 'Communication', 'Financial basics'], challenges: ['Uncertainty', 'Managing limited resources', 'Learning from failed experiments'], study: 'Explore business, commerce, economics, design or technology pathways. Practical projects and understanding customers are valuable alongside formal study.' , fit: 'Worth exploring if you like taking initiative, organizing people and testing ideas.' },
  { slug: 'marketing-strategist', name: 'Marketing Strategist', category: 'Business & Entrepreneurship', summary: 'Helps organizations understand audiences and communicate the value of products or services.', day: 'Research an audience, plan messages, coordinate campaigns, review results and improve future communication.', skills: ['Audience research', 'Writing', 'Data interpretation', 'Creative planning'], challenges: ['Balancing creativity and evidence', 'Changing audience behaviour', 'Measuring impact responsibly'], study: 'Explore marketing, business, communication, economics and digital media programs. Build sample campaigns and learn to interpret results.' , fit: 'Worth exploring if you enjoy communication, creative ideas and understanding what people need.' },
  { slug: 'journalist', name: 'Journalist & Reporter', category: 'Media & Communication', summary: 'Finds, verifies and explains information that matters to an audience.', day: 'Develop story ideas, research, interview people, verify claims, write or produce reports and work to deadlines.', skills: ['Writing', 'Research', 'Interviewing', 'Fact-checking'], challenges: ['Working under deadlines', 'Handling conflicting accounts', 'Maintaining accuracy and fairness'], study: 'Explore journalism, mass communication, media studies and language programs. Build a portfolio and practise responsible reporting.' , fit: 'Worth exploring if you enjoy asking questions, listening carefully and explaining events clearly.' },
  { slug: 'content-creator', name: 'Content Creator', category: 'Media & Communication', summary: 'Plans and creates useful or entertaining content for a specific audience and platform.', day: 'Research topics, plan formats, script or design content, publish, review audience response and refine future work.', skills: ['Storytelling', 'Editing', 'Audience awareness', 'Consistency'], challenges: ['Platform changes', 'Maintaining quality and consistency', 'Checking facts and respecting copyright'], study: 'Explore communication, media, design and marketing pathways. Build a thoughtful portfolio and practise responsible content creation.' , fit: 'Worth exploring if you enjoy storytelling and making information engaging for others.' }
]

const aptitudeQuestions: TestQuestion[] = [
  { skill: 'Pattern reasoning', question: 'What number comes next: 3, 6, 12, 24, …?', options: ['30', '36', '48', '54'], correct: 2, explanation: 'Each number doubles, so 24 × 2 = 48.' },
  { skill: 'Numerical reasoning', question: 'Three notebooks cost ₹90. At the same price each, what do five notebooks cost?', options: ['₹120', '₹135', '₹150', '₹180'], correct: 2, explanation: 'One notebook costs ₹30; five cost ₹150.' },
  { skill: 'Verbal reasoning', question: 'A note says: “The workshop moved from Friday to Monday.” Which statement is supported?', options: ['The workshop is still on Friday', 'The workshop is now on Monday', 'The workshop was cancelled', 'The workshop happens twice'], correct: 1, explanation: 'The note explicitly says the workshop moved to Monday.' },
  { skill: 'Logical reasoning', question: 'All members of the robotics club attend a safety briefing. Asha is a robotics club member. What follows?', options: ['Asha attends the safety briefing', 'Asha leads the club', 'Asha built every robot', 'Asha cannot join another club'], correct: 0, explanation: 'The rule applies to every club member, including Asha.' },
  { skill: 'Pattern reasoning', question: 'Which letter comes next: A, C, F, J, …?', options: ['L', 'M', 'N', 'O'], correct: 3, explanation: 'The jumps are +2, +3, +4, so the next jump is +5: O.' },
  { skill: 'Numerical reasoning', question: 'What is 20% of 250?', options: ['25', '40', '50', '75'], correct: 2, explanation: '10% of 250 is 25, so 20% is 50.' },
  { skill: 'Data interpretation', question: 'A team completed 12 tasks. Three were delayed. What percentage were completed on time?', options: ['25%', '50%', '75%', '90%'], correct: 2, explanation: 'Nine of twelve were on time; 9 ÷ 12 = 75%.' },
  { skill: 'Reasoning', question: 'A project has four tasks. Two are complete and one is in progress. How many have not yet started?', options: ['0', '1', '2', '3'], correct: 1, explanation: 'Four total minus two complete minus one in progress leaves one not started.' }
]

const skillQuestionsByCareer: Record<string, TestQuestion[]> = {
  'graphic-designer': [
    { skill: 'Visual hierarchy', question: 'A poster has a title, date, venue and long description. What should usually attract attention first?', options: ['The main event title', 'A decorative corner shape', 'The smallest footer note', 'A background texture'], correct: 0, explanation: 'The title communicates the main message and should have the strongest visual priority.' },
    { skill: 'Typography', question: 'Two fonts look attractive separately but clash when used together. What should you try?', options: ['Add a third display font', 'Choose typefaces with complementary roles and contrast', 'Make every line uppercase', 'Reduce all text to the same size'], correct: 1, explanation: 'A deliberate type pairing gives headings and body text distinct but compatible roles.' },
    { skill: 'Layout', question: 'A layout feels crowded even though every item is relevant. Which change is a useful first experiment?', options: ['Add more icons', 'Increase spacing and group related information', 'Shrink every item equally', 'Use more colors'], correct: 1, explanation: 'Spacing and grouping create structure and make content easier to scan.' },
    { skill: 'Design feedback', question: 'A client says the poster does not communicate the event clearly. What should you do first?', options: ['Defend every design choice', 'Ask what message is unclear and compare it with the brief', 'Add effects immediately', 'Remove the event details'], correct: 1, explanation: 'Clarifying the communication problem helps you make a purposeful revision.' }
  ],
  'ui-ux-designer': [
    { skill: 'User research', question: 'People cannot find the sign-up action in an app. What is the most useful first step?', options: ['Interview or observe users completing the task', 'Change the logo', 'Add more animation', 'Rewrite the database'], correct: 0, explanation: 'Observing users reveals where and why the task becomes difficult.' },
    { skill: 'Wireframing', question: 'What is a low-fidelity wireframe mainly useful for?', options: ['Final color grading', 'Planning page structure and task flow quickly', 'Measuring server speed', 'Creating a finished brand identity'], correct: 1, explanation: 'A wireframe lets designers explore layout and flow before visual polish.' },
    { skill: 'Usability testing', question: 'During a usability test, what should a facilitator usually do?', options: ['Tell participants where to click', 'Observe and ask participants to think aloud without leading them', 'Complete the task for participants', 'Explain the expected answer first'], correct: 1, explanation: 'Neutral observation helps uncover genuine usability issues.' },
    { skill: 'Accessibility', question: 'A button is shown only by a red color change. What improvement helps more users recognize its state?', options: ['Use color plus a text label or icon', 'Make the red brighter only', 'Remove the button label', 'Use a smaller button'], correct: 0, explanation: 'Combining color with another cue avoids relying on color alone.' }
  ],
  'fine-artist': [
    { skill: 'Composition', question: 'In a painting, what does composition describe?', options: ['How visual elements are arranged', 'The brand of paint used', 'The price of the canvas', 'The drying time only'], correct: 0, explanation: 'Composition is the organization of shapes, forms, space and visual emphasis.' },
    { skill: 'Negative space', question: 'Why might an artist pay attention to empty space around a subject?', options: ['It has no visual role', 'It can shape balance and emphasize the subject', 'It must always be filled', 'It determines the artwork’s price'], correct: 1, explanation: 'Negative space is an active part of composition and can guide attention.' },
    { skill: 'Observation', question: 'When drawing a still-life object, which practice helps improve proportion?', options: ['Guessing from memory only', 'Comparing relative heights, widths and angles', 'Adding details before looking at the form', 'Outlining every shadow first'], correct: 1, explanation: 'Comparing relative measurements helps establish accurate proportions.' },
    { skill: 'Portfolio', question: 'What makes an art portfolio more informative?', options: ['Only one unexplained final image', 'A considered selection showing process, range and finished work', 'Every exercise without selection', 'Only copied reference images'], correct: 1, explanation: 'A curated portfolio communicates development, decision-making and finished work.' }
  ],
  'software-developer': [
    { skill: 'Algorithms', question: 'A program must find the largest value in a list. What is a straightforward approach?', options: ['Compare each value while keeping the largest seen so far', 'Sort the list alphabetically', 'Delete values until one remains at random', 'Add every value together'], correct: 0, explanation: 'A running maximum can be updated as each list item is checked.' },
    { skill: 'Debugging', question: 'A function works for positive numbers but fails for zero. What should you inspect?', options: ['Only the page colors', 'The function’s assumptions and boundary cases', 'The computer wallpaper', 'Unrelated files'], correct: 1, explanation: 'Zero is a boundary case that may expose an incorrect assumption.' },
    { skill: 'Testing', question: 'What is the purpose of a unit test?', options: ['Check a small piece of code in isolation', 'Measure a computer monitor', 'Replace all documentation', 'Guarantee a product has no bugs'], correct: 0, explanation: 'Unit tests check the behavior of individual functions or components.' },
    { skill: 'Data structures', question: 'You need quick lookup by a unique student ID. Which structure is often suitable?', options: ['A key-value map or dictionary', 'A stack used only for last-in-first-out access', 'A plain paragraph', 'An unordered audio playlist'], correct: 0, explanation: 'A map or dictionary is designed for retrieving values by keys.' }
  ],
  'data-analyst': [
    { skill: 'Data cleaning', question: 'A spreadsheet has blank values in an important column. What should you do before analysis?', options: ['Ignore them without checking', 'Investigate why values are missing and choose a documented treatment', 'Replace every blank with zero automatically', 'Delete the entire dataset'], correct: 1, explanation: 'Missingness can affect conclusions, so its cause and treatment should be understood.' },
    { skill: 'Summary statistics', question: 'A dataset contains a few extremely high values. Which measure often better represents a typical value?', options: ['Median', 'Maximum', 'Sum', 'Range'], correct: 0, explanation: 'The median is less affected by extreme values than the mean.' },
    { skill: 'Visualization', question: 'You want to show how monthly sales change over a year. Which chart is usually a good starting point?', options: ['Line chart', 'Word cloud', 'Pie chart with one slice per day', 'Decorative icon grid'], correct: 0, explanation: 'A line chart makes changes over an ordered time sequence easy to see.' },
    { skill: 'Interpretation', question: 'Two variables move together in a dataset. What can you conclude from correlation alone?', options: ['One definitely causes the other', 'They are associated, but causation needs more evidence', 'The data must be incorrect', 'Both variables are identical'], correct: 1, explanation: 'Correlation shows association and does not establish a cause-and-effect relationship.' }
  ],
  'research-scientist': [
    { skill: 'Hypothesis', question: 'What is a useful scientific hypothesis?', options: ['A testable proposed explanation', 'A result that cannot be examined', 'A personal preference', 'A conclusion written before collecting evidence'], correct: 0, explanation: 'A hypothesis should make a claim that can be examined with evidence.' },
    { skill: 'Experimental controls', question: 'When testing whether light affects plant growth, why keep water similar for both groups?', options: ['To isolate the effect of light more clearly', 'To guarantee a positive result', 'To make observations unnecessary', 'To change two variables at once'], correct: 0, explanation: 'Keeping other conditions comparable helps isolate the factor being tested.' },
    { skill: 'Reproducibility', question: 'Why should a researcher document the method in detail?', options: ['So others can understand and potentially repeat the work', 'To hide unexpected results', 'To avoid peer feedback', 'To make the conclusion sound certain'], correct: 0, explanation: 'Clear methods help others evaluate and reproduce the research.' },
    { skill: 'Evidence', question: 'A result does not support the hypothesis. What is the responsible response?', options: ['Remove the measurements', 'Report the result and reconsider the explanation', 'Change the hypothesis after hiding the original', 'Claim the experiment proved the opposite automatically'], correct: 1, explanation: 'Research conclusions should reflect the recorded evidence, including unexpected findings.' }
  ],
  'environmental-scientist': [
    { skill: 'Field sampling', question: 'You compare water quality at two river locations. What helps make the comparison fair?', options: ['Use a consistent sampling method and record conditions', 'Collect one sample at unrelated times without notes', 'Choose only samples that support your idea', 'Use different tests at each location without explanation'], correct: 0, explanation: 'Consistent methods and contextual records make comparisons more meaningful.' },
    { skill: 'Ecosystems', question: 'Why can removing one species affect other organisms in an ecosystem?', options: ['Species can be connected through food webs and habitats', 'Every species lives independently', 'Only large animals affect ecosystems', 'The effect is always limited to one individual'], correct: 0, explanation: 'Food-web and habitat relationships connect organisms in an ecosystem.' },
    { skill: 'Environmental indicators', question: 'Why might scientists measure dissolved oxygen in a water body?', options: ['It can provide information about conditions for aquatic life', 'It measures the color of nearby buildings', 'It gives the exact age of the river', 'It replaces all other water-quality measures'], correct: 0, explanation: 'Dissolved oxygen is one indicator relevant to aquatic organisms and water conditions.' },
    { skill: 'Reporting', question: 'A field result varies between locations. What should a report include?', options: ['Only the most convenient value', 'The variation, sampling method and possible limitations', 'A claim that all sites are identical', 'No description of the locations'], correct: 1, explanation: 'Transparent reporting helps readers interpret differences and limitations.' }
  ],
  'physiotherapist': [
    { skill: 'Movement observation', question: 'When observing a person perform a movement, what is a useful starting habit?', options: ['Watch the movement and ask about comfort within your role', 'Force the person to continue through pain', 'Diagnose from one observation', 'Ignore the person’s feedback'], correct: 0, explanation: 'Observation alongside communication provides context; clinical assessment belongs to qualified professionals.' },
    { skill: 'Rehabilitation principles', question: 'Why are rehabilitation activities commonly progressed gradually?', options: ['To match activity to the person’s needs and response', 'To make every person follow an identical plan', 'To avoid monitoring progress', 'To guarantee instant recovery'], correct: 0, explanation: 'Progression should be individualized and guided by qualified assessment.' },
    { skill: 'Professional practice', question: 'A student is asked to perform a therapeutic technique on someone. What is appropriate?', options: ['Do it without training', 'Work only within supervised training and professional scope', 'Copy a short video and proceed', 'Promise a cure'], correct: 1, explanation: 'Clinical techniques require appropriate education, supervision and professional scope.' },
    { skill: 'Patient communication', question: 'A person says an exercise causes new or worsening symptoms. What should happen?', options: ['Tell them to ignore it', 'Stop and report the concern to the supervising qualified professional', 'Increase the exercise immediately', 'Record that they completed it without asking'], correct: 1, explanation: 'New or worsening symptoms require appropriate review by a qualified professional.' }
  ],
  'psychologist': [
    { skill: 'Active listening', question: 'A person is describing a difficult experience. Which response best supports listening?', options: ['Reflect what you heard and invite clarification', 'Immediately tell them what they must do', 'Interrupt to change the topic', 'Share their story with others'], correct: 0, explanation: 'Reflective listening checks understanding and gives the speaker room to clarify.' },
    { skill: 'Research literacy', question: 'A single study reports an unexpected result. What is a careful response?', options: ['Treat it as a universal fact', 'Consider its method, limitations and how it fits with other evidence', 'Ignore the methods section', 'Assume the result applies to everyone'], correct: 1, explanation: 'Research findings need to be interpreted in the context of methods and other evidence.' },
    { skill: 'Ethics', question: 'Why is informed consent important in psychological research?', options: ['Participants understand the study and agree voluntarily', 'Researchers can hide all study details', 'It guarantees a particular result', 'It removes the need for privacy protections'], correct: 0, explanation: 'Informed consent supports voluntary participation based on appropriate information.' },
    { skill: 'Confidentiality', question: 'A student hears private information during supervised training. What is appropriate?', options: ['Post it anonymously online', 'Follow confidentiality rules and supervision guidance', 'Discuss it with unrelated classmates', 'Save it on a public device'], correct: 1, explanation: 'Confidentiality and professional supervision protect the people involved.' }
  ],
  'entrepreneur': [
    { skill: 'Problem discovery', question: 'You have an idea for a student-planner app. What should you learn first?', options: ['Whether students experience the problem and how they handle it now', 'Which logo color you like most', 'How many features you can add', 'How to spend the full budget'], correct: 0, explanation: 'Understanding the user problem should guide whether and how to build a solution.' },
    { skill: 'Prototype', question: 'What is a minimum viable product or early prototype useful for?', options: ['Testing a core idea with limited effort', 'Proving the business will definitely succeed', 'Avoiding all user feedback', 'Launching every planned feature'], correct: 0, explanation: 'A small testable version can help learn whether the core solution is useful.' },
    { skill: 'Cash flow', question: 'Why track when money enters and leaves a small business?', options: ['To understand whether funds are available for upcoming payments', 'To calculate social-media likes', 'To guarantee profit', 'To avoid recording expenses'], correct: 0, explanation: 'Cash-flow tracking helps plan for actual timing of receipts and payments.' },
    { skill: 'Customer feedback', question: 'A test user struggles with your prototype. What should you do?', options: ['Observe the difficulty and ask focused questions', 'Blame the user', 'Hide the feedback', 'Add features without understanding the problem'], correct: 0, explanation: 'Focused observation helps identify what needs to change.' }
  ],
  'marketing-strategist': [
    { skill: 'Audience segmentation', question: 'Why might a campaign use different messages for different audience groups?', options: ['Their needs and contexts can differ', 'Every audience must receive identical wording', 'Segmentation removes the need for research', 'It guarantees every person will buy'], correct: 0, explanation: 'Audience understanding helps make communication more relevant.' },
    { skill: 'Value proposition', question: 'A useful value proposition should explain:', options: ['The problem served and benefit offered to a target audience', 'Only the company’s office address', 'Every internal task', 'An unverified promise of success'], correct: 0, explanation: 'A value proposition connects an audience need with the value a product or service offers.' },
    { skill: 'Campaign metrics', question: 'You want to understand the proportion of people who clicked an ad after seeing it. Which metric is relevant?', options: ['Click-through rate', 'Office rent', 'Product weight', 'Number of employees'], correct: 0, explanation: 'Click-through rate relates clicks to impressions.' },
    { skill: 'Experimentation', question: 'You compare two versions of a campaign. What helps make the test useful?', options: ['Change many factors and guess', 'Define a goal and compare versions under similar conditions', 'Choose the version you personally prefer', 'Stop measuring after one click'], correct: 1, explanation: 'A defined metric and controlled comparison provide more useful evidence.' }
  ],
  'journalist': [
    { skill: 'Verification', question: 'A social post makes a serious claim about a local event. What should a reporter do before publishing?', options: ['Check the claim with reliable independent sources', 'Repeat it because it is widely shared', 'Remove all attribution', 'Add dramatic details'], correct: 0, explanation: 'Verification helps reduce the risk of spreading inaccurate information.' },
    { skill: 'Interviewing', question: 'Which question is most likely to invite a detailed response?', options: ['“You were angry, right?”', '“Can you describe what happened from your perspective?”', '“Was it good, yes or no?”', '“Nothing unusual happened, correct?”'], correct: 1, explanation: 'An open-ended, neutral question allows the interviewee to explain.' },
    { skill: 'Attribution', question: 'Why should a journalist clearly identify the source of a quotation?', options: ['So readers can understand who said it and in what context', 'To make a quote sound more dramatic', 'To avoid checking the quotation', 'To imply the reporter said it'], correct: 0, explanation: 'Attribution gives readers context and accountability for quoted material.' },
    { skill: 'Fairness', question: 'A story includes criticism of an organization. What is a fair reporting practice?', options: ['Include verified evidence and seek a relevant response where appropriate', 'Publish an unverified allegation as fact', 'Remove all context', 'Use only anonymous social comments'], correct: 0, explanation: 'Evidence, context and a fair opportunity to respond support accurate reporting.' }
  ],
  'content-creator': [
    { skill: 'Audience purpose', question: 'Before making an educational video, what should you define?', options: ['Who it is for and what viewers should learn', 'Only the background music', 'How many effects can be added', 'A posting time with no content plan'], correct: 0, explanation: 'A clear audience and learning goal guide format, length and message.' },
    { skill: 'Content planning', question: 'What is a content outline useful for?', options: ['Organizing the main points before production', 'Replacing fact-checking', 'Guaranteeing viral reach', 'Avoiding a clear purpose'], correct: 0, explanation: 'An outline organizes ideas and helps the content stay focused.' },
    { skill: 'Copyright', question: 'You want to include a song in a public video. What should you check?', options: ['Whether you have permission or a suitable license', 'Whether the song is easy to download', 'Whether the creator has many followers', 'Whether the video is short'], correct: 0, explanation: 'Use depends on copyright, licensing and applicable permissions—not download availability.' },
    { skill: 'Analytics', question: 'A video gets many views but viewers leave quickly. What should you investigate?', options: ['Retention data and whether the opening matches the promise', 'Only the thumbnail color', 'The creator’s device wallpaper', 'The number of editing apps installed'], correct: 0, explanation: 'Audience-retention patterns can help identify where the content stops meeting viewer expectations.' }
  ]
}

const defaultState = (): WorkflowState => ({
  current_stage: 'interests', interest_answers: [], interest_scores: {}, suggested_careers: [],
  selected_interest: '', selected_career_slug: '', selected_career_name: '', aptitude_answers: [],
  aptitude_result: null, skill_answers: [], skill_result: null, analysis_result: null,
  reality_check: null, learning_path: null
})

function calculateInterestScores(answers: number[]) {
  const selectedCounts: Record<string, number> = {}
  const availableCounts: Record<string, number> = {}
  categories.forEach((category) => { availableCounts[category.name] = 0 })
  interestQuestions.forEach((question) => question.options.forEach((option) => {
    if (option.area) availableCounts[option.area] = (availableCounts[option.area] || 0) + 1
  }))
  answers.forEach((answer, index) => {
    const category = interestQuestions[index]?.options[answer]?.area
    if (category) selectedCounts[category] = (selectedCounts[category] || 0) + 1
  })
  // Normalize by how often each field was available, so no category wins just because it appeared in more options.
  const scores: Record<string, number> = {}
  categories.forEach((category) => {
    const available = availableCounts[category.name] || 0
    scores[category.name] = available ? Math.round(((selectedCounts[category.name] || 0) / available) * 100) : 0
  })
  return scores
}

function buildLearningPath(career: Career, standard: string) {
  const level = Number.parseInt(standard, 10)
  const classFocus = level === 10
    ? 'Use Classes 11 and 12 to build foundations and explore suitable subject combinations before choosing a course.'
    : level === 11
      ? 'Use the rest of school to strengthen relevant subjects, try practical projects and prepare a course shortlist.'
      : 'Focus on immediate course eligibility, admission timelines, entrance requirements and a realistic transition plan.'
  const resourceByCategory: Record<Category, { label: string; url: string }> = {
    'Design & Creative Arts': { label: 'Canva Design School · Graphic design courses', url: 'https://www.canva.com/design-school/courses/' },
    'Technology & Engineering': { label: 'MDN · Learn web development', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development' },
    'Science & Research': { label: 'Science Buddies · Hands-on science projects', url: 'https://www.sciencebuddies.org/' },
    'Healthcare & Wellbeing': { label: 'WHO India · Health topics', url: 'https://www.who.int/india/health-topics' },
    'Business & Entrepreneurship': { label: 'Startup India · Learning and development', url: 'https://www.startupindia.gov.in/content/sih/en/learning-and-development_v2.html' },
    'Media & Communication': { label: 'Poynter MediaWise · Resources for students', url: 'https://www.poynter.org/mediawise-resources-for-students/' }
  }
  const selectedResource = resourceByCategory[career.category]
  const categoryFocus: Record<Category, string[]> = {
    'Design & Creative Arts': ['Visual foundations: observation, composition, color and typography', 'Try a guided creative brief and make two alternative concepts', 'Build a small portfolio with process notes and revisions', 'Compare design courses, portfolio expectations and admission routes'],
    'Technology & Engineering': ['Logical thinking, mathematics foundations and beginner programming', 'Build a small working project and learn to test it', 'Practise debugging, version control and documenting your work', 'Compare relevant computing or engineering programs and eligibility'],
    'Science & Research': ['Strengthen subject foundations and scientific reasoning', 'Plan a small observation or investigation with a clear question', 'Record evidence, interpret results and explain limitations', 'Compare science specializations, practical components and further study'],
    'Healthcare & Wellbeing': ['Strengthen biology and communication foundations where relevant', 'Learn about roles, professional ethics and safe boundaries', 'Explore supervised, age-appropriate service or observation activities', 'Verify recognized courses, eligibility and practical training requirements'],
    'Business & Entrepreneurship': ['Build foundations in communication, numeracy and problem-solving', 'Research a real need and test a small idea', 'Create a simple budget, plan and short pitch', 'Compare business, commerce and related programs and entry requirements'],
    'Media & Communication': ['Build writing, reading, research and media-literacy foundations', 'Create a short story or communication project using verified sources', 'Practise interviewing, editing, fact-checking and responsible publishing', 'Compare journalism, media and communication programs and portfolio options']
  }
  const phase = level === 10
    ? ['Now · Class 10', 'Classes 11–12', 'After Class 12', 'Longer-term preparation']
    : level === 11
      ? ['Now · Class 11', 'Class 12 preparation', 'After Class 12', 'College transition']
      : ['Now · Class 12', 'Shortlist courses', 'Admission preparation', 'Transition and portfolio']
  const commonDescriptions = [
    `Start with the foundations of ${career.name.toLowerCase()}. ${classFocus}`,
    `Practise through a small, age-appropriate task connected to ${career.name.toLowerCase()}. Keep notes on what you enjoyed and what was difficult.`,
    'Collect examples of your work, ask for feedback and revise. Save evidence of your process, not only the final result.',
    'Check current eligibility, fees, entrance requirements and dates directly with official institutions before making decisions.'
  ]
  return {
    title: `${career.name} · Class ${standard} pathway`, standard,
    steps: categoryFocus[career.category].map((title, index) => ({ title: phase[index], description: `${title}. ${commonDescriptions[index]}`, outcome: ['A foundation checklist', 'One practice activity', 'A small evidence or portfolio folder', 'A verified course and admission shortlist'][index] })),
    modules: [
      { key: `${career.slug}-foundation`, title: 'Understand the field', summary: `Know what ${career.name.toLowerCase()} work involves.`, lesson: `${career.name} is more than a job title. ${career.day} This module helps you understand the work before deciding whether it interests you.`, resource: `Read the career profile, list three tasks professionals do, and explore the recommended learning resource. For admission information, use official institution pages.`, resource_label: selectedResource.label, resource_url: selectedResource.url, revision: 'Revisit the career description. Write the difference between what you expected and what the work actually involves.' },
      { key: `${career.slug}-core-skills`, title: 'Build the foundations', summary: 'Identify and practise the most useful starting skills.', lesson: `A strong foundation for ${career.name.toLowerCase()} develops through regular practice. Start with: ${career.skills.join(', ')}. Choose one skill and practise it in a small task rather than trying to learn everything at once.`, resource: 'Use your school subjects, trusted beginner learning material and notes from a teacher. Keep a short glossary of new words and tools.', resource_label: selectedResource.label, resource_url: selectedResource.url, revision: 'Choose one skill that still feels unfamiliar. Break it into a smaller action, review an example and try again.' },
      { key: `${career.slug}-guided-project`, title: 'Try a real-world mini project', summary: 'Apply what you have learned in a small project.', lesson: `Try a small ${career.name.toLowerCase()}-inspired project. Define the goal, list what you need, make a first version, ask for feedback and improve it. The process matters as much as the final result.`, resource: 'Save your brief, early attempt, feedback and revised result in one project folder. Ask a trusted teacher or mentor for feedback.', resource_label: selectedResource.label, resource_url: selectedResource.url, revision: 'Review your project brief and identify one part that does not meet the goal. Revise only that part and compare the result.' },
      { key: `${career.slug}-next-steps`, title: 'Plan your next steps', summary: 'Turn learning into a practical, checkable plan.', lesson: `Before choosing a course, compare different routes into ${career.name.toLowerCase()}. Look at eligibility, curriculum, costs, location, practical learning and admission timelines. Requirements can vary, so verify them with each institution.`, resource: 'Create a comparison sheet using official college, university and examination-authority information. Note the date you checked each requirement.', resource_label: selectedResource.label, resource_url: selectedResource.url, revision: 'Review any missing details in your comparison sheet. Mark information that needs confirmation rather than guessing.' }
    ]
  }
}

function scoreTest(questions: TestQuestion[], answers: number[]) {
  const score = questions.reduce((sum, question, index) => sum + (answers[index] === question.correct ? 1 : 0), 0)
  return { score, total: questions.length, percentage: Math.round((score / questions.length) * 100) }
}

export default function CareerJourney({ initialStandard = '11th', onAskNova }: { initialStandard?: string; onAskNova: () => void }) {
  const [state, setState] = useState<WorkflowState>(defaultState)
  const [activities, setActivities] = useState<Record<string, Activity>>({})
  const [loading, setLoading] = useState(true)
  const [syncStatus, setSyncStatus] = useState('Loading your saved journey…')
  const [activeQuestion, setActiveQuestion] = useState(0)
  const [activeCareerSlug, setActiveCareerSlug] = useState('')
  const [activeModule, setActiveModule] = useState('')
  const [moduleQuizOpen, setModuleQuizOpen] = useState(false)
  const [moduleQuizRun, setModuleQuizRun] = useState(0)
  const [quizResult, setQuizResult] = useState<{ score: number; total: number; percentage: number } | null>(null)
  const [realityAcknowledged, setRealityAcknowledged] = useState(false)
  const [resourceOpened, setResourceOpened] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const token = localStorage.getItem('starlight_token') || ''
  const student = useMemo(() => {
    try { return JSON.parse(localStorage.getItem('starlight_student') || '{}') as { full_name?: string; current_standard?: string } }
    catch { return {} }
  }, [initialStandard])
  const standard = student.current_standard || initialStandard
  const selectedCareer = careers.find((career) => career.slug === state.selected_career_slug) || null
  const orderedCategories = useMemo(() => categories
    .map((item) => ({ ...item, score: state.interest_scores[item.name] || 0 }))
    .sort((a, b) => b.score - a.score), [state.interest_scores])
  const suggestedCareers = useMemo(() => {
    const wanted = state.suggested_careers.length ? state.suggested_careers : orderedCategories.slice(0, 3).map((item) => item.name)
    return careers.filter((career) => wanted.includes(career.category))
      .sort((a, b) => (state.interest_scores[b.category] || 0) - (state.interest_scores[a.category] || 0))
  }, [state.suggested_careers, state.interest_scores, orderedCategories])
  const roadmap = state.learning_path || (selectedCareer ? buildLearningPath(selectedCareer, standard) : null)
  const activeModuleData = roadmap?.modules.find((module) => module.key === activeModule) || roadmap?.modules[0]
  const currentModuleActivity = activities[activeModule]
  const currentStageIndex = ['interests','suggestions','career','aptitude','skills','analysis','reality','roadmap','learning'].indexOf(state.current_stage)

  useEffect(() => {
    let cancelled = false
    async function load() {
      if (!token) {
        setSyncStatus('Please log in to save your career journey.')
        setLoading(false)
        return
      }
      try {
        const response = await fetch(`${API_BASE}/workflow/me`, { headers: { Authorization: `Bearer ${token}` } })
        const result = await response.json().catch(() => ({}))
        if (!response.ok) throw new Error(result.message || `Unable to load journey (${response.status}).`)
        if (cancelled) return
        if (result.workflow) {
          const row = result.workflow
          const loaded: WorkflowState = {
            current_stage: row.current_stage || 'interests',
            interest_answers: row.interest_answers || [], interest_scores: row.interest_scores || {},
            suggested_careers: row.suggested_careers || [], selected_interest: row.selected_interest || '',
            selected_career_slug: row.selected_career_slug || '', selected_career_name: row.selected_career_name || '',
            aptitude_answers: row.aptitude_answers || [], aptitude_result: row.aptitude_result || null,
            skill_answers: row.skill_answers || [], skill_result: row.skill_result || null,
            analysis_result: row.analysis_result || null, reality_check: row.reality_check || null,
            learning_path: row.learning_path ? { ...row.learning_path, modules: (row.learning_path.modules || []).map((module: { key: string }) => { const prefix = row.selected_career_slug ? `${row.selected_career_slug}-` : ''; return { ...module, key: !prefix || module.key.startsWith(prefix) ? module.key : `${prefix}${module.key}` } }) } : null
          }
          setState(loaded)
          setActiveQuestion(loaded.interest_answers.length)
          if (loaded.selected_career_slug) { setActiveCareerSlug(loaded.selected_career_slug); const firstModule = loaded.learning_path?.modules?.[0]?.key; if (firstModule) setActiveModule(firstModule) }
        }
        const activityMap: Record<string, Activity> = {}
        const savedCareerSlug = result.workflow?.selected_career_slug || ''
        for (const activity of result.activities || []) {
          const key = savedCareerSlug && !String(activity.module_key).startsWith(`${savedCareerSlug}-`)
            ? `${savedCareerSlug}-${activity.module_key}`
            : activity.module_key
          activityMap[key] = { ...activity, module_key: key }
        }
        setActivities(activityMap)
        setSyncStatus('Connected · journey saved to your account')
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unable to load your saved journey.'
        setErrorMessage(message)
        setSyncStatus('Database setup needs attention')
        try {
          const draft = localStorage.getItem('starlight_workflow_draft')
          if (draft && !cancelled) setState(JSON.parse(draft) as WorkflowState)
        } catch { /* keep the empty workflow */ }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [token, initialStandard])

  async function persist(patch: Partial<WorkflowState>) {
    const next = { ...state, ...patch }
    setState(next)
    localStorage.setItem('starlight_workflow_draft', JSON.stringify(next))
    if (!token) {
      setSyncStatus('Local preview only · please log in to sync')
      return false
    }
    setSyncStatus('Saving…')
    try {
      const response = await fetch(`${API_BASE}/workflow/me`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(next)
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) {
        const message = result.message || `Save failed (${response.status}).`
        setErrorMessage(message)
        setSyncStatus('Not synced · database setup required')
        return false
      }
      setErrorMessage('')
      setSyncStatus('Saved to your account')
      return true
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Network error while saving your journey.')
      setSyncStatus('Not synced · check backend connection')
      return false
    }
  }

  async function saveActivity(moduleKey: string, payload: Partial<Activity> & { feedback?: unknown }) {
    if (!token) return
    try {
      const response = await fetch(`${API_BASE}/workflow/activity`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ module_key: moduleKey, ...payload })
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) {
        setSyncStatus('Activity not synced · database setup required')
        setErrorMessage(result.message || 'Could not save learning activity.')
        return
      }
      setActivities((current) => ({ ...current, [moduleKey]: result.activity }))
      setSyncStatus('Learning progress saved')
    } catch (error) {
      setSyncStatus('Activity not synced · check backend connection')
      setErrorMessage(error instanceof Error ? error.message : 'Network error while saving activity.')
    }
  }

  function go(stage: Stage) {
    void persist({ current_stage: stage })
    setQuizResult(null)
    setModuleQuizOpen(false)
    setRealityAcknowledged(false)
  }

  function completeInterests() {
    const scores = calculateInterestScores(state.interest_answers)
    const top = Object.entries(scores).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([category]) => category)
    void persist({ current_stage: 'suggestions', interest_scores: scores, suggested_careers: top, selected_interest: '', selected_career_slug: '', selected_career_name: '', aptitude_answers: [], aptitude_result: null, skill_answers: [], skill_result: null, analysis_result: null, reality_check: null, learning_path: null })
  }

  function chooseCareer(career: Career) {
    setActiveCareerSlug(career.slug)
    const path = buildLearningPath(career, standard)
    setActiveModule(path.modules[0].key)
    setModuleQuizOpen(false)
    setQuizResult(null)
    void persist({ current_stage: 'aptitude', selected_interest: career.category, selected_career_slug: career.slug, selected_career_name: career.name, aptitude_answers: [], aptitude_result: null, skill_answers: [], skill_result: null, analysis_result: null, reality_check: null, learning_path: path })
    setActiveQuestion(0)
  }

  function finishAptitude() {
    const result = scoreTest(aptitudeQuestions, state.aptitude_answers)
    void persist({ current_stage: 'skills', aptitude_result: result })
  }

  function finishSkills() {
    if (!selectedCareer) return
    const questions = skillQuestionsByCareer[selectedCareer.slug] || []
    const result = scoreTest(questions, state.skill_answers)
    void persist({ current_stage: 'analysis', skill_result: result })
  }

  function continueFromAnalysis() {
    const aptitude = state.aptitude_result
    const skill = state.skill_result
    const interestCount = state.interest_scores[selectedCareer?.category || ''] || 0
    const analysis = {
      interest_signal: `${Math.round(interestCount)}% response alignment with ${selectedCareer?.category || 'your selected interest'}`,
      aptitude: aptitude ? `${aptitude.score}/${aptitude.total} (${aptitude.percentage}%)` : 'Not completed',
      career_knowledge: skill ? `${skill.score}/${skill.total} (${skill.percentage}%)` : 'Not completed',
      interpretation: 'Interest shows what attracts you. Aptitude questions show how you approached a small reasoning sample. The career-specific test shows your current familiarity. These are learning signals, not a verdict on your potential.'
    }
    void persist({ current_stage: 'reality', analysis_result: analysis })
  }

  function createPath() {
    if (!selectedCareer) return
    const path = buildLearningPath(selectedCareer, standard)
    setActiveModule(path.modules[0].key)
    void persist({ current_stage: 'roadmap', learning_path: path, reality_check: { acknowledged: realityAcknowledged, continue: true } })
  }

  const stageLabels = ['Interests','Suggestions','Career goal','Aptitude','Career skills','Analysis','Reality check','Learning path','Learning']


  if (loading) return <section className="workflow-shell"><div className="workflow-loading"><Sparkles/><b>Finding your place in Starlight…</b><span>Loading your saved career journey.</span></div></section>

  return <section className="workflow-shell">
    <div className="workflow-header">
      <div><small>YOUR CAREER DISCOVERY WORKSPACE · CLASS {standard.toUpperCase()}</small><h2>Let's build your <em>next step.</em></h2><p>Explore what interests you, understand what each path involves, and make a plan you can actually follow.</p></div>
      <div className="workflow-save"><span className={syncStatus.includes('Saved') || syncStatus.includes('Connected') ? 'sync-dot connected' : 'sync-dot'}/><span>{syncStatus}</span><button type="button" onClick={onAskNova}><MessageCircle size={15}/> Ask Nova</button></div>
    </div>
    <div className="workflow-stepper" aria-label="Career journey progress">
      {stageLabels.map((label, index) => <button type="button" key={label} className={index < currentStageIndex ? 'complete' : index === currentStageIndex ? 'current' : ''} onClick={() => {
        if (index <= currentStageIndex) go((['interests','suggestions','career','aptitude','skills','analysis','reality','roadmap','learning'] as Stage[])[index])
      }} disabled={index > currentStageIndex} title={index > currentStageIndex ? 'Complete the earlier stage to unlock' : `Go to ${label}`}><span>{index < currentStageIndex ? <Check size={13}/> : index + 1}</span><small>{label}</small></button>)}
    </div>
    {errorMessage && <div className="workflow-alert"><ShieldCheck size={16}/><div><b>Your local progress is safe on this device.</b><span>{errorMessage.includes('student_career_workflows') || errorMessage.includes('ER_NO_SUCH_TABLE') ? 'Run starlight-backend/migrations_001_career_workflow.sql in Railway MySQL to enable account sync.' : errorMessage}</span></div></div>}

    {state.current_stage === 'interests' && <div className="workflow-quiz-layout">
      <div className="workflow-card workflow-question-card">
        <div className="workflow-card-top"><span className="workflow-kicker">INTEREST QUESTIONNAIRE</span><span>QUESTION {Math.min(activeQuestion + 1, interestQuestions.length)} / {interestQuestions.length}</span></div>
        <div className="workflow-progress"><i style={{ width: `${(state.interest_answers.length / interestQuestions.length) * 100}%` }}/></div>
        {activeQuestion < interestQuestions.length ? <>
          <div className="workflow-question-category"><Compass size={18}/>{interestQuestions[activeQuestion].category}</div>
          <h3>{interestQuestions[activeQuestion].question}</h3>
          <p className="workflow-muted">Choose the option that feels closest to you. You can change an answer before finishing.</p>
          <div className="workflow-option-list">{interestQuestions[activeQuestion].options.map((option, index) => <button key={option.label} type="button" className={state.interest_answers[activeQuestion] === index ? 'selected' : ''} onClick={() => {
            const answers = [...state.interest_answers]; answers[activeQuestion] = index
            void persist({ interest_answers: answers })
          }}><span>{String.fromCharCode(65 + index)}</span>{option.label}{state.interest_answers[activeQuestion] === index && <Check size={17}/>}</button>)}</div>
          <div className="workflow-actions"><button className="workflow-quiet" disabled={activeQuestion === 0} onClick={() => setActiveQuestion((value) => Math.max(0, value - 1))}><ArrowLeft size={15}/> Back</button>
            {activeQuestion < interestQuestions.length - 1
              ? <button className="workflow-primary" disabled={state.interest_answers[activeQuestion] === undefined} onClick={() => setActiveQuestion((value) => value + 1)}>Next question <ArrowRight size={15}/></button>
              : <button className="workflow-primary" disabled={state.interest_answers.length < interestQuestions.length} onClick={completeInterests}>See my career interests <Sparkles size={15}/></button>}
          </div>
        </> : <div className="workflow-complete"><CheckCircle2 size={34}/><h3>You've completed the interest questionnaire.</h3><button className="workflow-primary" onClick={completeInterests}>See my suggestions <ArrowRight size={15}/></button></div>}
      </div>
      <aside className="workflow-side-card nova-tip"><div className="workflow-nova-mini">✦</div><small>NOVA'S NOTE</small><h3>There are no wrong answers.</h3><p>This is a way to notice what draws your attention. It is not a label and it won't decide your future for you.</p><button onClick={onAskNova}>Ask Nova a question <MessageCircle size={14}/></button></aside>
    </div>}

    {state.current_stage === 'suggestions' && <div className="workflow-stage-content">
      <div className="workflow-section-heading"><div><small>YOUR INTEREST PATTERNS</small><h3>Here are the worlds worth exploring.</h3><p>These suggestions are based on the choices you made. Explore more than one before deciding.</p></div><button className="workflow-quiet" onClick={() => go('interests')}><RefreshCw size={14}/> Retake questions</button></div>
      <div className="workflow-category-grid">{orderedCategories.filter((item) => item.score > 0).map((item) => <button key={item.name} className={`workflow-category-card ${item.color} ${state.selected_interest === item.name ? 'selected' : ''}`} onClick={() => { setActiveCareerSlug(''); void persist({ selected_interest: item.name, current_stage: 'career' }) }}><span>{item.icon}</span><b>{item.name}</b><p>{item.description}</p><small>{Math.round(item.score)}% response alignment <ChevronRight size={13}/></small></button>)}</div>
      <div className="workflow-bottom-note"><Lightbulb size={17}/> A close match means your answers pointed toward this area—not that other options are closed to you.</div>
    </div>}

    {state.current_stage === 'career' && <div className="workflow-career-layout">
      <div className="workflow-career-list"><div className="workflow-section-heading"><div><small>CAREER OPTIONS</small><h3>{state.selected_interest || 'Explore career paths'}</h3><p>Choose a profession to see what the work is really like and preview a class-specific plan.</p></div><button className="workflow-quiet" onClick={() => go('suggestions')}><ArrowLeft size={14}/> All interests</button></div>
        <div className="workflow-career-grid">{(state.selected_interest ? careers.filter((career) => career.category === state.selected_interest) : suggestedCareers).map((career) => <button type="button" className={`workflow-career-card ${activeCareerSlug === career.slug ? 'selected' : ''}`} key={career.slug} onClick={() => setActiveCareerSlug(career.slug)}><span className="career-card-icon">✦</span><span className="career-card-category">{career.category}</span><b>{career.name}</b><p>{career.summary}</p><small>View profession <ArrowUpRightIcon/></small></button>)}</div>
      </div>
      <aside className="workflow-roadmap-preview">{(() => { const career = careers.find((item) => item.slug === activeCareerSlug); if (!career) return <div className="workflow-empty-preview"><Map size={28}/><h3>Choose a profession</h3><p>Select a career card to preview its learning and education pathway here.</p></div>; const path = buildLearningPath(career, standard); return <><small>CAREER PREVIEW · CLASS {standard}</small><span className="workflow-preview-star">✦</span><h3>{career.name}</h3><p>{career.fit}</p><div className="workflow-preview-facts"><b>What you'll explore</b><span>{career.skills.slice(0, 3).join(' · ')}</span></div><div className="workflow-preview-steps"><b>Roadmap preview</b>{path.steps.slice(0, 3).map((step, index) => <div key={step.title}><span>{index + 1}</span><p><b>{step.title}</b><small>{step.outcome}</small></p></div>)}</div><button className="workflow-primary full" onClick={() => chooseCareer(career)}>Choose this career goal <ArrowRight size={15}/></button><button className="workflow-quiet full" onClick={onAskNova}>Ask Nova about this career <MessageCircle size={14}/></button></> })()}</aside>
    </div>}

    {state.current_stage === 'aptitude' && <TestStage title="Aptitude test" eyebrow="REASONING & PROBLEM-SOLVING" description="A short set of objective questions to understand how you approach patterns, information and problems. This is a practice snapshot, not a measure of your potential." questions={aptitudeQuestions} answers={state.aptitude_answers} onAnswer={(answers) => void persist({ aptitude_answers: answers })} onBack={() => go('career')} onComplete={finishAptitude} />}

    {state.current_stage === 'skills' && selectedCareer && <TestStage title={`${selectedCareer.name} · skill check`} eyebrow="CAREER-SPECIFIC KNOWLEDGE" description={`Explore how familiar you are with a few starting ideas in ${selectedCareer.category.toLowerCase()}. This checks current knowledge—not talent or future ability.`} questions={skillQuestionsByCareer[selectedCareer.slug] || []} answers={state.skill_answers} onAnswer={(answers) => void persist({ skill_answers: answers })} onBack={() => go('aptitude')} onComplete={finishSkills} />}

    {state.current_stage === 'analysis' && selectedCareer && <div className="workflow-stage-content">
      <div className="workflow-result-hero"><div className="workflow-result-icon"><Sparkles size={24}/></div><small>YOUR DISCOVERY SNAPSHOT</small><h3>What we've learned so far</h3><p>These are three different signals. Use them to decide what to learn next—not to limit your options.</p></div>
      <div className="workflow-score-grid"><ScoreCard icon={<Compass size={19}/>} label="Interest signals" value={`${Math.round(state.interest_scores[selectedCareer.category] || 0)}%`} detail={`Your choices aligned with ${selectedCareer.category}. This is an interest signal, not an aptitude score.`} /><ScoreCard icon={<Brain size={19}/>} label="Aptitude practice" value={`${state.aptitude_result?.score ?? 0} / ${state.aptitude_result?.total ?? aptitudeQuestions.length}`} detail="A small reasoning sample; practice can improve performance." /><ScoreCard icon={<Target size={19}/>} label="Career knowledge" value={`${state.skill_result?.score ?? 0} / ${state.skill_result?.total ?? (skillQuestionsByCareer[selectedCareer.slug]?.length || 0)}`} detail="Your current familiarity with this career area." /></div>
      <div className="workflow-analysis-note"><ShieldCheck size={19}/><p><b>Important:</b> A low score is not a reason to reject a career. It helps identify topics where you may benefit from lessons, practice or a conversation with a teacher or counsellor.</p></div>
      <div className="workflow-actions"><button className="workflow-quiet" onClick={() => go('skills')}><RefreshCw size={14}/> Retake skill check</button><button className="workflow-primary" onClick={continueFromAnalysis}>Continue to career reality check <ArrowRight size={15}/></button></div>
    </div>}

    {state.current_stage === 'reality' && selectedCareer && <div className="workflow-reality-layout">
      <section className="workflow-card workflow-reality-main"><small className="workflow-kicker">CAREER REALITY CHECK</small><h3>What does being a {selectedCareer.name.toLowerCase()} really involve?</h3><p>{selectedCareer.day}</p><div className="workflow-reality-columns"><article><b>Skills you'll build</b><ul>{selectedCareer.skills.map((item) => <li key={item}>{item}</li>)}</ul></article><article><b>Things to be ready for</b><ul>{selectedCareer.challenges.map((item) => <li key={item}>{item}</li>)}</ul></article></div><div className="workflow-reality-study"><GraduationCap size={18}/><p><b>Education routes to explore</b><br/>{selectedCareer.study}</p></div><label className="workflow-checkline"><input type="checkbox" checked={realityAcknowledged} onChange={(event) => setRealityAcknowledged(event.target.checked)}/> I understand this is a real-world overview, and I want to explore the pathway further.</label><div className="workflow-actions"><button className="workflow-quiet" onClick={() => go('career')}>Explore another career</button><button className="workflow-primary" disabled={!realityAcknowledged} onClick={createPath}>Build my learning path <Route size={15}/></button></div></section>
      <aside className="workflow-side-card"><span className="workflow-preview-star">✦</span><small>KEEP YOUR OPTIONS OPEN</small><h3>You can change your mind.</h3><p>This check is here to help you understand the work—not to pressure you into a final decision. You can compare other professions at any time.</p><button onClick={onAskNova}>Talk it through with Nova <MessageCircle size={14}/></button></aside>
    </div>}

    {state.current_stage === 'roadmap' && selectedCareer && roadmap && <div className="workflow-stage-content">
      <div className="workflow-roadmap-hero"><div><small>YOUR PERSONALIZED PATH · CLASS {standard}</small><h3>{selectedCareer.name}</h3><p>A starting roadmap based on your current class and chosen career. Review official course and admission requirements before making decisions.</p></div><div className="workflow-roadmap-hero-icon"><Route size={32}/></div></div>
      <div className="workflow-roadmap-steps">{roadmap.steps.map((step, index) => <article key={step.title}><span className="roadmap-number">0{index + 1}</span><div><small>{step.title}</small><h4>{step.description.split('. ')[0]}</h4><p>{step.description}</p><div className="workflow-outcome"><CheckCircle2 size={14}/>{step.outcome}</div></div></article>)}</div>
      <div className="workflow-actions"><button className="workflow-quiet" onClick={() => go('reality')}><ArrowLeft size={15}/> Back to reality check</button><button className="workflow-primary" onClick={() => { void persist({ current_stage: 'learning', learning_path: roadmap }); setActiveModule(roadmap.modules[0].key) }}>Open my learning dashboard <ArrowRight size={15}/></button></div>
    </div>}

    {state.current_stage === 'learning' && selectedCareer && roadmap && <div className="workflow-learning-layout">
      <section className="workflow-learning-main">
        <div className="workflow-section-heading"><div><small>YOUR LEARNING DASHBOARD</small><h3>Learn, practise and keep moving.</h3><p>{selectedCareer.name} · Class {standard}</p></div><span className="workflow-learning-badge"><TrendingUp size={14}/> {roadmap.modules.filter((module) => ['completed', 'ready'].includes(activities[module.key]?.status || '')).length} modules ready</span></div>
        <div className="workflow-module-list">{roadmap.modules.map((module, index) => {
          const activity = activities[module.key]
          const status = activity?.status || 'not_started'
          const previous = index > 0 ? activities[roadmap.modules[index - 1].key]?.status : 'ready'
          const unlocked = index === 0 || previous === 'ready' || previous === 'completed'
          return <button key={module.key} disabled={!unlocked} title={!unlocked ? 'Complete the previous module checkpoint to unlock this module.' : `Open ${module.title}`} className={`workflow-module-card ${activeModule === module.key ? 'active' : ''}`} onClick={() => { setActiveModule(module.key); setQuizResult(null); setModuleQuizOpen(false); setModuleQuizRun((value) => value + 1); setResourceOpened(Boolean(activity?.resource_opened)); void saveActivity(module.key, { status: status === 'not_started' ? 'in_progress' : status }) }}><span className="workflow-module-no">0{index + 1}</span><span className="workflow-module-copy"><b>{module.title}</b><small>{module.summary}</small></span><span className={`workflow-status status-${status.replace('_', '-')}`}>{status === 'not_started' ? 'Start' : status.replace('_', ' ')}</span><ChevronRight size={16}/></button>
        })}</div>
        <div className="workflow-module-detail">
          {activeModuleData && <>
            <div className="workflow-module-detail-head"><div><small>MODULE · {roadmap.modules.findIndex((module) => module.key === activeModule) + 1} OF {roadmap.modules.length}</small><h3>{activeModuleData.title}</h3></div><span className="module-detail-icon"><BookOpen size={20}/></span></div>
            <h4>Lesson</h4><p>{activeModuleData.lesson}</p>
            <div className="workflow-resource-box"><div><BookOpen size={17}/><span><b>Recommended learning resource</b><small>{activeModuleData.resource}</small><a className="workflow-resource-link" href={activeModuleData.resource_url} target="_blank" rel="noopener noreferrer" onClick={() => { setResourceOpened(true); const status = currentModuleActivity?.status && currentModuleActivity.status !== 'not_started' ? currentModuleActivity.status : 'in_progress'; void saveActivity(activeModule, { status, resource_opened: true, lesson_completed: Boolean(currentModuleActivity?.lesson_completed) }) }}>{activeModuleData.resource_label} <ExternalLink size={12}/></a></span></div><button onClick={() => { setResourceOpened(true); const status = currentModuleActivity?.status && currentModuleActivity.status !== 'not_started' ? currentModuleActivity.status : 'in_progress'; void saveActivity(activeModule, { status, resource_opened: true, lesson_completed: Boolean(currentModuleActivity?.lesson_completed) }) }}>Mark reviewed <Check size={13}/></button></div>
            <div className="workflow-actions module-actions"><button className="workflow-quiet" onClick={() => { const status = currentModuleActivity?.status && currentModuleActivity.status !== 'not_started' ? currentModuleActivity.status : 'in_progress'; void saveActivity(activeModule, { status, lesson_completed: true, resource_opened: resourceOpened || Boolean(currentModuleActivity?.resource_opened) }) }}>Mark lesson complete <CheckCircle2 size={14}/></button><button className="workflow-primary" disabled={!currentModuleActivity?.lesson_completed || !currentModuleActivity?.resource_opened} title={!currentModuleActivity?.lesson_completed || !currentModuleActivity?.resource_opened ? 'Complete the lesson and review the resource to unlock the checkpoint.' : 'Take the module checkpoint'} onClick={() => { setQuizResult(null); setModuleQuizRun((value) => value + 1); setModuleQuizOpen(true) }}>Take module quiz <ArrowRight size={14}/></button></div>
            {moduleQuizOpen && <ModuleQuiz key={`${activeModule}-${selectedCareer.slug}-${moduleQuizRun}`} career={selectedCareer} moduleIndex={roadmap.modules.findIndex((module) => module.key === activeModule)} onRetry={() => { setQuizResult(null); setModuleQuizRun((value) => value + 1); setModuleQuizOpen(true); void saveActivity(activeModule, { status: 'in_progress' }) }} onDone={(result) => {
              setQuizResult(result)
              const status = result.percentage >= 70 ? (activeModule === roadmap.modules[roadmap.modules.length - 1].key ? 'completed' : 'ready') : 'needs_improvement'
              void saveActivity(activeModule, { status, lesson_completed: Boolean(currentModuleActivity?.lesson_completed), resource_opened: Boolean(currentModuleActivity?.resource_opened), quiz_score: result.score, quiz_total: result.total, feedback: { percentage: result.percentage, passed: result.percentage >= 70 } })
            }} result={quizResult} />}
            {quizResult && <div className={`workflow-branch ${quizResult.percentage >= 70 ? 'ready' : 'improve'}`}><span>{quizResult.percentage >= 70 ? <CheckCircle2/> : <RefreshCw/>}</span><div><b>{quizResult.percentage >= 70 ? (activeModule === roadmap.modules[roadmap.modules.length - 1].key ? 'Learning pathway checkpoint complete' : 'Ready for the next learning module') : 'A little more practice will help'}</b><p>{quizResult.percentage >= 70 ? (activeModule === roadmap.modules[roadmap.modules.length - 1].key ? 'You have completed the final module checkpoint. Your learning pathway is ready for you to review.' : 'You have met the 70% checkpoint for this module. Move ahead when you feel ready.') : `${activeModuleData.revision} Review the lesson and try the quiz again.`}</p></div><button onClick={() => {
              if (quizResult.percentage >= 70) {
                const currentIndex = roadmap.modules.findIndex((module) => module.key === activeModule)
                if (currentIndex < roadmap.modules.length - 1) { const nextKey = roadmap.modules[currentIndex + 1].key; setActiveModule(nextKey); setQuizResult(null); setModuleQuizOpen(false); setModuleQuizRun((value) => value + 1); void saveActivity(nextKey, { status: 'in_progress' }) }
                else { void saveActivity(activeModule, { status: 'completed', lesson_completed: true, resource_opened: true, quiz_score: quizResult.score, quiz_total: quizResult.total }); setState((current) => ({ ...current, current_stage: 'learning' })); setModuleQuizOpen(false) }
              } else { setQuizResult(null); setModuleQuizRun((value) => value + 1); setModuleQuizOpen(true); void saveActivity(activeModule, { status: 'in_progress' }) }
            }}>{quizResult.percentage >= 70 ? (activeModule === roadmap.modules[roadmap.modules.length - 1].key ? 'Finish pathway' : 'Continue') : 'Revise & retry'} <ArrowRight size={14}/></button></div>}
          </>}
        </div>
      </section>
      <aside className="workflow-learning-side"><div className="workflow-side-card"><small>YOUR PROGRESS</small><div className="workflow-large-progress">{roadmap.modules.filter((module) => ['completed','ready'].includes(activities[module.key]?.status || '')).length} / {roadmap.modules.length}</div><p>Modules ready or completed</p><div className="workflow-progress-track"><i style={{ width: `${(roadmap.modules.filter((module) => ['completed','ready'].includes(activities[module.key]?.status || '')).length / roadmap.modules.length) * 100}%` }}/></div></div><div className="workflow-side-card"><Trophy size={22}/><small>YOUR LEARNING LOOP</small><h3>Learn → Check → Improve</h3><p>If you need more practice, Nova will help you revisit the lesson. When you're ready, move to the next module.</p><button onClick={onAskNova}>Ask Nova for help <MessageCircle size={14}/></button></div><button className="workflow-secondary full" onClick={() => go('roadmap')}><Map size={15}/> View full roadmap</button></aside>
    </div>}
    <div className="workflow-footer-note"><ShieldCheck size={14}/><span>Interest, aptitude and career-skill results are shown separately. They are learning signals—not a fixed judgement about a student's future.</span></div>
  </section>
}

function TestStage({ title, eyebrow, description, questions, answers, onAnswer, onBack, onComplete }: {
  title: string; eyebrow: string; description: string; questions: TestQuestion[]; answers: number[];
  onAnswer: (answers: number[]) => void; onBack: () => void; onComplete: () => void
}) {
  const [index, setIndex] = useState(0)
  const question = questions[index]
  return <div className="workflow-test-layout">
    <section className="workflow-card workflow-question-card"><div className="workflow-card-top"><span className="workflow-kicker">{eyebrow}</span><span>QUESTION {index + 1} / {questions.length}</span></div><div className="workflow-progress"><i style={{ width: `${(index / questions.length) * 100}%` }}/></div><div className="workflow-question-category"><Target size={18}/>{question.skill}</div><h3>{question.question}</h3><div className="workflow-option-list">{question.options.map((option, optionIndex) => <button type="button" key={option} className={answers[index] === optionIndex ? 'selected' : ''} onClick={() => { const next = [...answers]; next[index] = optionIndex; onAnswer(next) }}><span>{String.fromCharCode(65 + optionIndex)}</span>{option}{answers[index] === optionIndex && <Check size={16}/>}</button>)}</div><div className="workflow-actions"><button className="workflow-quiet" onClick={() => index === 0 ? onBack() : setIndex((value) => value - 1)}><ArrowLeft size={15}/> Back</button>{index < questions.length - 1 ? <button className="workflow-primary" disabled={answers[index] === undefined} onClick={() => setIndex((value) => value + 1)}>Next question <ArrowRight size={15}/></button> : <button className="workflow-primary" disabled={answers.filter((answer) => answer !== undefined).length !== questions.length} onClick={onComplete}>Submit test <CheckCircle2 size={15}/></button>}</div></section>
    <aside className="workflow-side-card"><span className="workflow-preview-star">✦</span><small>ABOUT THIS TEST</small><h3>{title}</h3><p>{description}</p><div className="workflow-test-count"><b>{questions.length}</b><span>questions<br/>one at a time</span></div><button onClick={onBack}><ArrowLeft size={14}/> Return to previous stage</button></aside>
  </div>
}

function buildModuleCheckpointQuestions(career: Career, moduleIndex: number): TestQuestion[] {
  const firstSkill = career.skills[0] || 'core skill'
  if (moduleIndex === 0) return [
    { skill: 'Understand the profession', question: `Which statement best describes the work of a ${career.name.toLowerCase()}?`, options: [career.summary, 'Mainly follows one fixed task with no need to understand a brief or a problem', 'Works only with tools and never communicates with people', 'Performs the same activity in every workplace'], correct: 0, explanation: 'The career profile describes the field as: ' + career.summary },
    { skill: 'Day-to-day reality', question: `Before deciding whether ${career.name.toLowerCase()} interests you, what should you explore?`, options: ['Only the job title', 'Typical tasks, work settings, challenges and examples of the work', 'Only social-media popularity', 'Only an estimated salary'], correct: 1, explanation: 'Daily tasks and challenges give a more useful picture of a profession than its title alone.' },
    { skill: 'Reflection', question: 'After reading a career profile, which reflection is most useful?', options: ['Which parts of the real work sound interesting or less interesting to me?', 'How can I avoid learning anything new?', 'Can I decide based only on a job title?', 'Which career is guaranteed to be easiest?'], correct: 0, explanation: 'Reflecting on actual tasks helps compare the profession with your interests.' }
  ]
  if (moduleIndex === 1) return [
    { skill: 'Core foundation', question: `Which is one useful starting skill for a ${career.name.toLowerCase()}?`, options: [firstSkill, 'Avoiding feedback', 'Memorizing unrelated facts only', 'Using every available tool at once'], correct: 0, explanation: `${firstSkill} is listed as a useful skill for exploring this profession.` },
    { skill: 'Practice strategy', question: `You are new to ${firstSkill.toLowerCase()}. What is a good way to begin?`, options: ['Choose one beginner task, practise it and review the result', 'Try to master every advanced tool in one day', 'Skip practice and assume you already know it', 'Compare yourself with experts only'], correct: 0, explanation: 'A small, focused task makes a new skill easier to practise and review.' },
    { skill: 'Learning reflection', question: 'After practising a new skill, what should you record?', options: ['What worked, what was difficult and what you will try next', 'Only whether the task looked perfect', 'Nothing, because practice cannot be reviewed', 'Only how long another person took'], correct: 0, explanation: 'A short reflection turns practice into a specific next learning step.' }
  ]
  if (moduleIndex === 2) return [
    { skill: 'Project planning', question: `Before starting a small ${career.name.toLowerCase()} project, what should you define?`, options: ['The goal, audience or problem and what you will make', 'Only the decoration', 'A final result before trying anything', 'A list of tools without a purpose'], correct: 0, explanation: 'A clear goal and audience keep a project focused.' },
    { skill: 'Iteration', question: 'Your first project version does not solve the problem well. What should you do?', options: ['Review the brief, identify one gap and test an improvement', 'Hide the first version and stop', 'Add random features', 'Ignore all evidence'], correct: 0, explanation: 'A focused revision connects feedback and evidence to a practical improvement.' },
    { skill: 'Evidence of learning', question: 'Which items are useful to keep in a project record?', options: ['The brief, drafts, feedback and revised work', 'Only a final screenshot with no context', 'Only a list of software names', 'Only praise from friends'], correct: 0, explanation: 'Keeping process evidence shows how the work developed and what was learned.' }
  ]
  return [
    { skill: 'Education research', question: `When comparing courses related to ${career.name.toLowerCase()}, what should you check first?`, options: ['Current official eligibility, curriculum and admission process', 'A forwarded message with no date', 'A comment that says every college is identical', 'Only the course title'], correct: 0, explanation: 'Official institution and examination-authority information is the reliable place to confirm current requirements.' },
    { skill: 'Pathway comparison', question: 'Two courses have similar names. What is useful to compare?', options: ['Subjects, practical work, eligibility, cost and location', 'Only the website color', 'Only the number of social-media followers', 'Only the shortest course name'], correct: 0, explanation: 'Comparing course content and practical requirements helps determine which route fits your needs.' },
    { skill: 'Next-step planning', question: 'An admission deadline may change each year. What should you do?', options: ['Check the latest official notice and note when you verified it', 'Reuse a date from an old post', 'Assume the deadline is always the same', 'Wait until after the deadline'], correct: 0, explanation: 'Admission dates are time-sensitive and should be checked in the current official notice.' }
  ]
}

function ModuleQuiz({ career, moduleIndex, onDone, onRetry, result }: { career: Career; moduleIndex: number; onRetry: () => void; onDone: (result: { score: number; total: number; percentage: number }) => void; result: { score: number; total: number; percentage: number } | null }) {
  const questions = useMemo(() => buildModuleCheckpointQuestions(career, moduleIndex), [career, moduleIndex])
  const [answers, setAnswers] = useState<number[]>([])
  const [submitted, setSubmitted] = useState(false)
  return <div className="workflow-module-quiz"><div className="workflow-module-quiz-head"><div><small>MODULE CHECKPOINT</small><h4>{career.name} · {['field check', 'skills check', 'project check', 'next-steps check'][moduleIndex] || 'knowledge check'}</h4><p>Three questions to help you apply what you learned in this module.</p></div><span>{answers.filter((answer) => answer !== undefined).length}/3</span></div>{questions.map((question, index) => <div className="module-quiz-question" key={question.question}><b>{index + 1}. {question.question}</b><div>{question.options.map((option, optionIndex) => <button type="button" key={option} className={answers[index] === optionIndex ? 'selected' : ''} disabled={submitted} onClick={() => setAnswers((current) => { const next = [...current]; next[index] = optionIndex; return next })}>{option}</button>)}</div></div>)}{!submitted ? <button className="workflow-primary" disabled={answers.length !== 3 || answers.some((answer) => answer === undefined)} onClick={() => { const scored = scoreTest(questions, answers); setSubmitted(true); onDone(scored) }}>Check my answers <CheckCircle2 size={14}/></button> : <div className="module-quiz-feedback"><b>{result?.score ?? 0} / 3 correct · {result?.percentage ?? 0}%</b><span>{result && result.percentage >= 70 ? 'Good work. This module checkpoint is complete.' : 'Review the module and try again. You can improve with practice.'}</span><button type="button" onClick={onRetry}>Try this checkpoint again</button></div>}</div>
}

function ScoreCard({ icon, label, value, detail }: { icon: ReactNode; label: string; value: string; detail: string }) {
  return <article className="workflow-score-card"><span>{icon}</span><small>{label}</small><b>{value}</b><p>{detail}</p></article>
}

function ArrowUpRightIcon() { return <ArrowRight size={13}/> }
