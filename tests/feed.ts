/* Made-up openings in the exact shape of the real feeds, with the same untidy HTML. Used by the tests only. */
type T = [title: string, company: string, level: string, where: string[], need: string[], nice: string[], duty: string[], pay?: [number, number, string]]
const NG = ['Nigeria'], W: string[] = [], EU = ['Nigeria', 'Kenya', 'South Africa', 'Germany', 'Poland', 'Spain']
const list: T[] = [
  ['Senior React Developer', 'Harbour & Finch', 'Senior', W, ['5+ years of experience building web applications', 'Expert knowledge of React and TypeScript', 'Experience with Next.js and GraphQL', 'Strong understanding of web performance'], ['Experience with Docker is a plus'], ['Lead the development of our customer dashboard', 'Review code and mentor other developers'], [60000, 85000, 'USD']],
  ['Frontend Engineer', 'Kolanut Labs', 'Mid-level', NG, ['3+ years of experience with React.js', 'Proficiency in JavaScript/TypeScript', 'Solid HTML5, CSS3 and responsive design', 'Experience working with RESTful APIs', 'Familiarity with Git'], ['Tailwind CSS', 'Unit testing with Jest'], ['Build new features with our design team']],
  ['Junior Web Developer', 'Tidepool Studio', 'Entry-level', W, ['Good knowledge of HTML, CSS and JavaScript', 'Some experience with React or Vue', 'A portfolio of projects', 'Ability to work independently'], ['WordPress'], ['Build landing pages and small web apps'], [18000, 26000, 'USD']],
  ['Full Stack Developer (Node.js, React)', 'Meridian Post', 'Mid-level', EU, ['4+ years of professional experience', 'Node.js, Express and PostgreSQL', 'React or similar framework', 'Docker and CI/CD'], ['AWS'], ['Own features from database to interface'], [40000, 60000, 'EUR']],
  ['Backend Engineer, Payments', 'Copperline', 'Senior', NG, ['Minimum of 5 years of experience in backend development', 'Java, Spring Boot and Microservices', 'PostgreSQL and Redis', 'Kafka or RabbitMQ', 'Experience in fintech'], ['Kubernetes'], ['Design services that move money safely']],
  ['Python Developer', 'Ostrich Analytics', 'Mid-level', W, ['3 years of experience with Python', 'Django or FastAPI', 'SQL and data modelling', 'Docker'], ['React'], ['Build APIs for our reporting product'], [35, 50, 'USD']],
  ['React Native Developer', 'Palmgrove', 'Mid-level', NG, ['A minimum of 3 years of experience in React Native development', 'Strong knowledge of JavaScript', 'Redux or MobX', 'Experience with fintech or banking'], ['Kotlin or Swift'], ['Ship our mobile banking app']],
  ['Flutter Developer', 'Nimbus Pay', 'Mid-level', NG, ['2+ years with Flutter and Dart', 'Firebase', 'Published apps on both stores'], [], ['Maintain the Android and iOS apps']],
  ['Lead UI Engineer', 'Quarter Mile', 'Senior', EU, ['7+ years of experience in frontend development', 'React, TypeScript and design systems', 'Web accessibility (WCAG)', 'GSAP or WebGL'], ['Figma'], ['Set the standard for how our product looks and moves'], [90000, 120000, 'USD']],
  ['Creative Developer', 'Foxglove Digital', 'Mid-level', W, ['3+ years of experience as a frontend or creative developer', 'JavaScript, GSAP and Three.js', 'An eye for motion and detail', 'React'], ['Blender'], ['Build award-winning websites for our clients'], [45000, 65000, 'USD']],
  ['Shopify Developer', 'Basket Road', 'Mid-level', W, ['Shopify and Liquid', 'JavaScript and CSS', '2+ years of experience'], ['SEO'], ['Build stores for growing brands']],
  ['DevOps Engineer', 'Granite Cloud', 'Senior', W, ['5+ years of DevOps experience', 'AWS, Terraform and Kubernetes', 'CI/CD with GitHub Actions', 'Linux'], ['Go'], ['Keep the platform fast and up']],
  ['QA Engineer', 'Copperline', 'Mid-level', NG, ['3+ years of software testing', 'Test cases and manual testing', 'Selenium or Cypress', 'Jira'], ['API testing with Postman'], ['Find problems before customers do']],
  ['Data Analyst', 'Ostrich Analytics', 'Mid-level', EU, ['2+ years of experience in data analysis', 'SQL and Excel', 'Power BI or Tableau', 'Statistics'], ['Python'], ['Turn data into clear reports'], [30000, 42000, 'USD']],
  ['Senior Accountant', 'Bluewater Foods', 'Senior', NG, ['5+ years of experience in accounting', 'ACCA or ICAN', 'IFRS and financial reporting', 'Excel and QuickBooks', 'Tax and VAT returns'], ['SAP'], ['Own the month-end close']],
  ['Remote Bookkeeper', 'Larkspur Books', 'Mid-level', W, ['2+ years of bookkeeping experience', 'QuickBooks or Xero', 'Bank reconciliation', 'Accounts payable and accounts receivable'], ['Payroll'], ['Keep the books of twelve small businesses'], [15, 22, 'USD']],
  ['Financial Analyst', 'Harbour & Finch', 'Mid-level', EU, ['3+ years of experience in financial analysis', 'Financial modelling in Excel', 'Budgeting and forecasting', "Bachelor's degree in finance or accounting"], ['Power BI'], ['Support planning and budgets']],
  ['Internal Control Officer', 'Copperline', 'Mid-level', NG, ['3 years of experience in internal control or internal audit', 'Risk management', 'Experience in banking', 'BSc in Accounting'], ['ICAN'], ['Check branch operations']],
  ['Customer Support Specialist', 'Tidepool Studio', 'Entry-level', W, ['1+ years of customer service experience', 'Excellent written communication', 'Zendesk or Intercom', 'Live chat and email support'], ['Spanish'], ['Help customers by chat and email'], [8, 12, 'USD']],
  ['Customer Success Manager', 'Quarter Mile', 'Mid-level', EU, ['3+ years in customer success or account management', 'CRM such as HubSpot or Salesforce', 'Client onboarding'], ['SQL'], ['Keep our customers happy and growing'], [40000, 55000, 'USD']],
  ['Executive Assistant', 'Larkspur Books', 'Mid-level', W, ['2+ years as a virtual assistant or executive assistant', 'Calendar management and travel arrangements', 'Google Workspace'], ['Notion'], ['Run the calendar of our founder'], [10, 16, 'USD']],
  ['Sales Development Representative', 'Granite Cloud', 'Entry-level', EU, ['1+ years in sales', 'Cold calling and cold email', 'CRM', 'Strong communication skills'], ['LinkedIn'], ['Open conversations with new customers'], [25000, 40000, 'USD']],
  ['Business Relationship Manager', 'Copperline', 'Mid-level', NG, ['2 years of field sales experience', 'Knowledge of Lagos markets', 'Relationship management', 'HND or BSc'], ['Yoruba'], ['Grow the number of businesses we serve']],
  ['Social Media Manager', 'Foxglove Digital', 'Mid-level', W, ['3+ years in social media', 'Content creation for Instagram and TikTok', 'Canva and CapCut', 'Google Analytics'], ['Photography'], ['Plan and post for five brands']],
  ['Content Writer', 'Meridian Post', 'Mid-level', W, ['2+ years of content writing', 'SEO and keyword research', 'WordPress', 'Editing'], [], ['Write two articles a week']],
  ['Digital Marketing Manager', 'Basket Road', 'Manager', EU, ['5+ years in digital marketing', 'Google Ads and Meta Ads', 'SEO', 'Email marketing', 'Google Analytics'], ['SQL'], ['Own growth across every channel'], [45000, 70000, 'USD']],
  ['Product Designer', 'Kolanut Labs', 'Mid-level', NG, ['3+ years in product design', 'Figma and prototyping', 'User research and usability testing', 'Design systems'], ['HTML and CSS'], ['Design the next version of our app']],
  ['Graphic Designer', 'Bluewater Foods', 'Mid-level', NG, ['Photoshop and Illustrator', 'Branding and packaging', '2+ years of experience'], ['After Effects'], ['Design packs, posters and social posts']],
  ['Product Manager', 'Nimbus Pay', 'Senior', NG, ['5+ years in product management', 'Product roadmap and user stories', 'Experience in payments', 'Agile'], ['SQL'], ['Decide what we build next']],
  ['Project Coordinator', 'Harbour & Finch', 'Entry-level', EU, ['1+ years of project coordination', 'Asana or Jira', 'Stakeholder management'], ['PMP'], ['Keep projects on time']],
  ['HR Generalist', 'Palmgrove', 'Mid-level', NG, ['3+ years in human resources', 'Recruitment and employee relations', 'Payroll', 'Knowledge of labour law'], ['BambooHR'], ['Look after a team of ninety']],
  ['Technical Recruiter', 'Granite Cloud', 'Mid-level', W, ['3+ years of recruiting experience', 'Sourcing candidates for engineering roles', 'Strong communication'], ['Workday'], ['Hire engineers in four countries']],
  ['Registered Nurse, Telehealth', 'Willow Health', 'Mid-level', EU, ['Registered nurse with a current licence', '3+ years of patient care', 'Electronic medical records (EMR)'], ['Mental health'], ['Care for patients by phone and video']],
  ['German Customer Support Agent', 'Meridian Post', 'Entry-level', ['Germany', 'Nigeria'], ['Fluent German', 'Customer service experience', 'Zendesk'], [], ['Answer German-speaking customers']],
  ['Machine Learning Engineer', 'Ostrich Analytics', 'Senior', W, ['5+ years in machine learning', 'Python, PyTorch and scikit-learn', 'AWS', 'MLOps and Docker'], ['Spark'], ['Train and ship models'], [80000, 130000, 'USD']],
  ['Solar Installation Engineer', 'Sunward Power', 'Mid-level', NG, ['BSc or HND in Electrical Engineering', '3 years in solar installation', 'AutoCAD', "Driver's license"], [], ['Install and maintain solar systems in Lagos']],
]
const li = (l: string[]) => l.map((x, i) => (i % 3 === 1 ? `<li><p>${x.replace(/&/g, '&amp;')}</p></li>` : `<li>${x.replace(/&/g, '&amp;')}</li>`)).join('\\n')
export const now = 1798000000
export const raw = { jobs: list.map(([title, company, level, where, need, nice, duty, pay], i) => ({
  title, companyName: company, employmentType: i % 7 === 3 ? 'Contractor' : i % 11 === 2 ? 'Part Time' : 'Full Time', minSalary: pay?.[0] ?? null, maxSalary: pay?.[1] ?? null, salaryPeriod: pay && pay[1] < 200 ? 'hourly' : 'annual', currency: pay?.[2] ?? null, seniority: [level], locationRestrictions: where, pubDate: now - i * 41000 - 5000, expiryDate: now + 5000000,
  applicationLink: `https://himalayas.app/companies/test/jobs/${i}?utm_source=api`, guid: `https://himalayas.app/companies/test/jobs/${i}`,
  description: i % 2 ? `<h3>About ${company.replace(/&/g, '&amp;')}</h3><p>${company.replace(/&/g, '&amp;')} is a growing company with customers in many countries. Our engineers use Rust and our nurses speak French.</p><h3>What you will do:</h3><ul>\n${li(duty).replace(/\\n/g, '\n')}\n</ul><h3>Requirements:</h3><ul>\n${li(need).replace(/\\n/g, '\n')}\n</ul>${nice.length ? `<h3>Nice to have:</h3><ul>${li(nice).replace(/\\n/g, '\n')}</ul>` : ''}<h3>What we offer:</h3><ul><li>Remote work</li><li>5 years of growth, health cover and Excel training</li></ul><p>Originally posted on <a href="https://himalayas.app">Himalayas</a></p>`
    : `<p>We are ${company.replace(/&/g, '&amp;')} and we are hiring.</p><p><strong>Responsibilities</strong></p><ul>${li(duty).replace(/\\n/g, '\n')}</ul><p><strong>Who you are</strong> </p><ul>${li(need).replace(/\\n/g, '\n')}</ul>${nice.length ? `<p><strong>Bonus points</strong></p><ul>${li(nice).replace(/\\n/g, '\n')}</ul>` : ''}<p><strong>Benefits</strong></p><p>Paid leave and a laptop.</p><p>Originally posted on <a href="https://himalayas.app">Himalayas</a></p>`,
})) }
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
export const board = { jobs: [
  { id: 1, title: 'Senior Frontend Engineer', absolute_url: 'https://job-boards.eu.greenhouse.io/test/jobs/1', company_name: 'Moniepoint', location: { name: 'Remote, Lagos, Nigeria' }, first_published: '2026-12-20T10:00:00-05:00', content: esc('<p><strong>Who we are</strong></p><p>A test entry &amp; nothing more.</p><p><strong>Requirements</strong></p><ul><li>5+ years of experience in frontend engineering</li><li>React, TypeScript and Redux</li><li>Testing with Jest or Cypress</li></ul>') },
  { id: 2, title: 'Analytics Manager', absolute_url: 'https://job-boards.eu.greenhouse.io/test/jobs/2', company_name: 'Moniepoint', location: { name: 'Remote, Portugal' }, content: '' },
  { id: 3, title: 'Business Relationship Manager', absolute_url: 'https://job-boards.eu.greenhouse.io/test/jobs/3', company_name: 'Moniepoint', location: { name: 'FCT, Nigeria' }, first_published: '2026-12-10T10:00:00-05:00', content: esc('<p><strong>Requirements</strong></p><ul><li>2 years of experience in field sales</li><li>Relationship management</li><li>You know your local market well</li></ul>') },
] }
const post = (country: string, place: string) => ({ postalAddress: { addressCountry: country, addressLocality: place } })
export const ash = { jobs: [
  { title: 'Web Developer', location: 'Lagos', address: post('Nigeria', 'Lagos'), secondaryLocations: [{ location: 'Nigeria', address: post('Nigeria', '') }], employmentType: 'PartTime', isRemote: null, workplaceType: 'Hybrid', publishedAt: '2026-12-01T10:41:17.614+00:00', jobUrl: 'https://jobs.ashbyhq.com/test/1', descriptionHtml: '<h3>Requirements</h3><ul><li>2+ years of experience with JavaScript, HTML and CSS</li><li>React</li></ul><p>A made-up post for the tests.</p>' },
  { title: 'Sales Executive', location: 'Ondo State', address: post('Nigeria', 'Ondo State'), secondaryLocations: [], employmentType: 'FullTime', isRemote: null, workplaceType: null, publishedAt: '2026-11-25T11:32:12.142+00:00', jobUrl: 'https://jobs.ashbyhq.com/test/2', descriptionHtml: '<h3>Requirements</h3><ul><li>1 year of experience in field sales</li><li>Good communication skills</li></ul><p>A made-up post for the tests.</p>' },
  { title: 'Senior Backend Engineer', location: 'Nairobi', address: post('Kenya', 'Nairobi'), secondaryLocations: [{ location: 'Lagos', address: post('Nigeria', 'Lagos') }], employmentType: 'FullTime', isRemote: true, workplaceType: 'Remote', publishedAt: '2026-12-01T10:41:17.614+00:00', jobUrl: 'https://jobs.ashbyhq.com/test/3', descriptionHtml: '<h3>Requirements</h3><ul><li>5+ years of experience with C# and .NET</li><li>SQL Server and Azure</li></ul><p>A made-up post for the tests.</p>' },
  { title: 'Finance Manager', location: 'London', address: post('United Kingdom', 'London'), secondaryLocations: [], employmentType: 'FullTime', workplaceType: 'Hybrid', jobUrl: 'https://jobs.ashbyhq.com/test/4', descriptionHtml: '<p>Elsewhere</p>' },
] }
export const lev = [{ text: 'Data Scientist', hostedUrl: 'https://jobs.lever.co/test/1', createdAt: 1797000000000, workplaceType: 'hybrid', categories: { commitment: 'Full-time', location: 'Cairo, Egypt', allLocations: ['Cairo, Egypt', 'Lagos, Nigeria', 'Remote'] }, description: '<p>A made-up post for the tests.</p>', lists: [{ text: 'Key Requirements', content: '<li>3+ years in data science</li><li>Python and SQL</li>' }, { text: 'Nice to have', content: '<li>Spark</li>' }] }]
export const cvs = {
  dev: `CHINEDU OKAFOR
Frontend Developer
Lagos, Nigeria | chinedu@example.com

SUMMARY
Frontend developer who builds fast, animated websites and web apps with React and TypeScript.

EXPERIENCE
Frontend Developer, Brightpath Media
March 2023 – Present
• Built twelve client websites with React, Vite and GSAP, each scoring above 95 in Lighthouse
• Added WebGL shaders and page transitions to three award-listed sites
• Connected pages to REST APIs and deployed everything on Netlify

Junior Web Developer, Oakline Agency
Jan 2022 - Feb 2023
• Turned Figma designs into responsive HTML, CSS and JavaScript pages
• Looked after six WordPress sites

EDUCATION
BSc Computer Science, Crescent University, 2017 - 2021

SKILLS
React, TypeScript, JavaScript, Next.js, HTML, CSS, Tailwind CSS, GSAP, Three.js, Git, Figma, Node.js, Blender`,
  accountant: `Amina Bello
Accountant with over 6 years of experience in audit and financial reporting.
WORK EXPERIENCE
Senior Account Officer, Dune Foods Ltd (06/2020 - present)
- Prepared monthly financial statements under IFRS and filed VAT returns
- Ran payroll and bank reconciliation in QuickBooks
Audit Trainee, Pell & Co. 2018 to 2020
Education: HND Accounting, Kaduna Polytechnic, 2014 - 2017. ICAN certified.
Skills: Microsoft Excel, Sage, budgeting, tax`,
  support: `Grace Eze. Customer service representative.
I answered up to 80 customers a day by live chat and phone at a telecom call centre from 2024 to 2025.
I use Zendesk, Google Sheets and Canva. I speak English, Igbo and Pidgin.`,
}
