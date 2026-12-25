/* Kinds of work.  Title | field | other titles | what to search for. Fields close to each other are listed below. */
const data = `Frontend developer|code|front end developer,front-end developer,frontend engineer,front end engineer,front-end engineer,react developer,ui developer,web developer,javascript developer,web designer|frontend developer
Backend developer|code|back end developer,back-end developer,backend engineer,back-end engineer,node.js developer,python developer,java developer,php developer,golang developer,.net developer,api developer|backend developer
Full stack developer|code|full-stack developer,fullstack developer,full stack engineer,full-stack engineer,fullstack engineer,mern developer|full stack developer
Software engineer|code|software developer,programmer,software programmer,application developer,systems engineer|software engineer
Mobile developer|code|mobile app developer,mobile engineer,android developer,ios developer,flutter developer,react native developer,react native engineer|mobile developer
Game developer|code|game programmer,unity developer,gameplay programmer,game designer|game developer
DevOps engineer|cloud|site reliability engineer,cloud engineer,platform engineer,infrastructure engineer,systems administrator,system administrator,network engineer,cloud architect|devops engineer
Security analyst|cloud|cybersecurity analyst,security engineer,information security analyst,penetration tester,soc analyst|cybersecurity
QA engineer|code|quality assurance engineer,qa analyst,qa tester,software tester,test engineer,quality assurance analyst|qa engineer
Data analyst|data|business intelligence analyst,bi analyst,reporting analyst,analytics manager,product analyst|data analyst
Data scientist|data|machine learning engineer,ml engineer,ai engineer,research scientist|data scientist
Data engineer|data|analytics engineer,database administrator,etl developer|data engineer
Product designer|design|ui/ux designer,ux designer,ui designer,ux/ui designer,user experience designer,interaction designer|product designer
Graphic designer|design|visual designer,brand designer,creative designer,illustrator,art director|graphic designer
Video editor|design|motion designer,animator,videographer,motion graphics designer|video editor
Product manager|business|product owner,associate product manager,technical product manager|product manager
Project manager|business|programme manager,program manager,project coordinator,scrum master,delivery manager|project manager
Business analyst|business|systems analyst,process analyst,strategy analyst,management consultant|business analyst
Operations manager|business|operations associate,operations analyst,business operations manager,operations specialist,logistics manager,supply chain manager,procurement officer,operations coordinator|operations
Virtual assistant|support|executive assistant,personal assistant,administrative assistant,office manager,administrative officer,data entry clerk,secretary,office assistant|virtual assistant
Customer support|support|customer service representative,customer support specialist,customer care representative,support agent,customer service agent,customer service officer,customer support representative,technical support engineer,technical support specialist,it support specialist,call centre agent|customer support
Customer success manager|sales|customer success specialist,client success manager,onboarding specialist|customer success
Sales representative|sales|sales executive,sales manager,sales associate,sales development representative,account executive,business development manager,business development representative,business development executive,account manager,relationship manager,business relationship manager,relationship officer,field sales|sales
Marketing manager|marketing|digital marketer,marketing specialist,marketing executive,growth marketer,marketing associate,digital marketing manager,brand manager,marketing officer,seo specialist,performance marketer,email marketer|digital marketing
Social media manager|marketing|community manager,social media specialist,content creator,social media strategist|social media manager
Content writer|marketing|copywriter,writer,technical writer,editor,content strategist,journalist,proofreader,content manager|content writer
Accountant|money|bookkeeper,account officer,accounts officer,finance officer,financial accountant,auditor,internal auditor,tax consultant,internal control officer,accounts assistant|accountant
Financial analyst|money|finance manager,financial controller,investment analyst,credit analyst,risk analyst,treasury analyst,finance analyst|financial analyst
Compliance officer|law|compliance analyst,fraud analyst,aml analyst,risk officer|compliance
Lawyer|law|legal counsel,legal officer,paralegal,legal assistant,attorney|legal counsel
HR manager|people|human resources manager,hr generalist,hr officer,hr business partner,people operations,hr specialist,human resources officer|human resources
Recruiter|people|talent acquisition specialist,talent acquisition manager,technical recruiter,talent partner|recruiter
Teacher|people|tutor,lecturer,instructor,online tutor,english teacher,instructional designer,trainer|teacher
Nurse|health|registered nurse,clinical nurse,nurse practitioner|nurse
Doctor|health|medical doctor,physician,medical officer|physician
Health worker|health|public health officer,pharmacist,medical laboratory scientist,health officer,medical biller,medical coder,therapist,psychologist|healthcare
Civil engineer|build|site engineer,structural engineer,quantity surveyor,architect,construction manager|civil engineer
Mechanical engineer|build|maintenance engineer,production engineer,manufacturing engineer|mechanical engineer
Electrical engineer|build|electronics engineer,power engineer,solar engineer,electrical technician|electrical engineer
Translator|marketing|interpreter,localization specialist,linguist|translator`
export type Role = { name: string; field: string; titles: string[]; search: string }
export const roles: Role[] = data.split('\n').map((l) => { const [name, field, t, search] = l.split('|'); return { name, field, titles: [name.toLowerCase(), ...t.split(',')], search } })
const close: [string, string, number][] = [['code', 'cloud', 0.45], ['code', 'data', 0.35], ['cloud', 'data', 0.3], ['design', 'marketing', 0.35], ['marketing', 'sales', 0.4], ['support', 'sales', 0.45], ['business', 'support', 0.35], ['business', 'sales', 0.35], ['business', 'data', 0.35], ['money', 'data', 0.3], ['money', 'law', 0.35], ['money', 'business', 0.3], ['people', 'business', 0.3], ['people', 'support', 0.35], ['design', 'code', 0.3], ['code', 'business', 0.25]]
/* Within one field some jobs are nearly the same and others are not. */
const twins: [string, string, number][] = [['Frontend developer', 'Full stack developer', 0.85], ['Backend developer', 'Full stack developer', 0.85], ['Software engineer', 'Full stack developer', 0.9], ['Software engineer', 'Backend developer', 0.85], ['Software engineer', 'Frontend developer', 0.8], ['Software engineer', 'Mobile developer', 0.65], ['Frontend developer', 'Mobile developer', 0.6], ['Frontend developer', 'Backend developer', 0.55], ['Data analyst', 'Data scientist', 0.65], ['Data analyst', 'Business analyst', 0.7], ['Data analyst', 'Financial analyst', 0.6], ['Customer support', 'Customer success manager', 0.7], ['Customer support', 'Virtual assistant', 0.65], ['Marketing manager', 'Social media manager', 0.8], ['Social media manager', 'Content writer', 0.7], ['Product designer', 'Graphic designer', 0.6], ['Product designer', 'Frontend developer', 0.4], ['Accountant', 'Financial analyst', 0.75], ['HR manager', 'Recruiter', 0.8], ['Sales representative', 'Customer success manager', 0.7], ['Project manager', 'Product manager', 0.65], ['Project manager', 'Operations manager', 0.7], ['Graphic designer', 'Video editor', 0.6]]

const clean = (s: string) => s.toLowerCase().replace(/[^a-z0-9+#./ -]/g, ' ').replace(/[–-]/g, '-').replace(/\s+/g, ' ')
/* Words that settle the matter wherever they stand in the title. */
const sure: [RegExp, string][] = [[/full[- ]?stack/, 'Full stack developer'], [/react native|flutter|\bandroid\b|\bios\b/, 'Mobile developer'], [/front[- ]?end/, 'Frontend developer'], [/back[- ]?end/, 'Backend developer'], [/devops|site reliability/, 'DevOps engineer'], [/machine learning|data scien/, 'Data scientist']]
/** The kinds of work a title names, the most exact wording first. */
export function rolesIn(title: string): Role[] {
  const t = ` ${clean(title)} `
  const hits: { r: Role; n: number }[] = sure.filter(([re]) => re.test(t)).slice(0, 1).map(([, n]) => ({ r: roles.find((r) => r.name === n)!, n: 99 }))
  for (const r of roles) { let n = 0; for (const x of r.titles) if (t.includes(` ${x} `) || t.includes(` ${x}s `)) n = Math.max(n, x.length); if (n && !hits.some((h) => h.r === r)) hits.push({ r, n }) }
  if (hits.length) return hits.sort((a, b) => b.n - a.n).map((h) => h.r)
  /* No known title: compare the words that carry the meaning. */
  const w = new Set(t.split(/[ /-]+/).filter((x) => x.length > 2))
  const loose = roles.map((r) => ({ r, n: Math.max(...r.titles.map((x) => { const p = x.split(/[ /-]+/); return p.filter((y) => w.has(y) && !common.has(y)).length / p.length })) })).filter((x) => x.n >= 0.5).sort((a, b) => b.n - a.n)
  return loose.slice(0, 2).map((h) => h.r)
}
const common = new Set(['manager', 'specialist', 'officer', 'associate', 'engineer', 'analyst', 'assistant', 'representative', 'executive', 'coordinator', 'developer', 'consultant', 'designer', 'administrator', 'agent', 'scientist', 'and', 'the'])
export function alike(a: Role, b: Role): number {
  if (a === b) return 1
  const t = twins.find(([x, y]) => (x === a.name && y === b.name) || (x === b.name && y === a.name))
  if (t) return t[2]
  if (a.field === b.field) return 0.5
  const c = close.find(([x, y]) => (x === a.field && y === b.field) || (x === b.field && y === a.field))
  return c ? c[2] : 0.08
}
