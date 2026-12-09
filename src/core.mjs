export const STORAGE_KEY = 'careeros.public.workspace.v1';
export const STAGES = ['Saved', 'Preparing', 'Applied', 'Assessment', 'Interview', 'Offer', 'Closed'];
export const BLANK_PROFILE = { name:'', email:'', phone:'', location:'', linkedin:'', github:'', website:'', headline:'', education:'', experience:'', projects:'', skills:'', languages:'', targets:'', availability:'' };
export const blankWorkspace = () => ({ schemaVersion:1, profile:{...BLANK_PROFILE}, applications:[], documents:[], demo:false });
const string = (value, max=40000) => typeof value === 'string' ? value.slice(0,max) : '';
export function safeUrl(value) {
  try { const url = new URL(value); return ['https:','http:'].includes(url.protocol) && !url.username && !url.password ? url.href : ''; } catch { return ''; }
}
export function validateWorkspace(raw) {
  if (!raw || raw.schemaVersion !== 1 || !raw.profile || !Array.isArray(raw.applications) || !Array.isArray(raw.documents)) throw new Error('Choose a CareerOS workspace JSON export.');
  if (raw.applications.length > 2000 || raw.documents.length > 2000) throw new Error('This workspace exceeds the 2,000-record limit.');
  const profile = Object.fromEntries(Object.keys(BLANK_PROFILE).map(key=>[key,string(raw.profile[key])]));
  const ids=new Set();
  const applications=raw.applications.map(item=>{
    if(!item || !string(item.id,100) || !string(item.company,300) || !string(item.role,300) || !STAGES.includes(item.stage)) throw new Error('An application record is invalid.');
    if(ids.has(item.id)) throw new Error('Duplicate application IDs.'); ids.add(item.id);
    return {id:string(item.id,100),company:string(item.company,300),role:string(item.role,300),stage:item.stage,url:safeUrl(item.url),jd:string(item.jd),deadline:string(item.deadline,30),location:string(item.location,200),notes:string(item.notes),createdAt:string(item.createdAt,40),updatedAt:string(item.updatedAt,40)};
  });
  const documents=raw.documents.map(item=>{if(!item || !string(item.id,100) || !string(item.name,300))throw new Error('A document record is invalid.');return {id:string(item.id,100),name:string(item.name,300),type:string(item.type,100),size:Math.max(0,Number(item.size)||0),createdAt:string(item.createdAt,40)};});
  return {schemaVersion:1,profile,applications,documents,demo:raw.demo===true};
}
const stop = new Set('and the for with this that your our you are has have will from into work role team intern internship experience skills strong good excellent ability required including related degree years year student students company business responsibilities requirements support'.split(' '));
export function keywords(text){const counts=new Map(); for(const word of (text.toLowerCase().match(/[a-z][a-z0-9+#.-]{1,}/g)||[])){const clean=word.replace(/[.-]+$/,'');if(!stop.has(clean))counts.set(clean,(counts.get(clean)||0)+1);} return [...counts].sort((a,b)=>b[1]-a[1]).map(x=>x[0]).slice(0,32);}
export function matchJob(job, profile) {
  const evidence=[profile.headline,profile.education,profile.experience,profile.projects,profile.skills,profile.languages].filter(Boolean).join('\n');
  const terms=keywords(job.jd||'');
  if(!evidence.trim() || !terms.length)return {score:null,matched:[],missing:terms.slice(0,10),cautions:['Add your verified background and the full job description to calculate keyword coverage.']};
  const evidenceTerms=new Set(keywords(evidence).concat((evidence.toLowerCase().match(/[a-z][a-z0-9+#.-]{1,}/g)||[])));
  const matched=terms.filter(word=>evidenceTerms.has(word));
  const missing=terms.filter(word=>!evidenceTerms.has(word));
  const text=job.jd.toLowerCase();const cautions=[];
  if(/visa|authori[sz]ation|right to work|citizen|residen/.test(text))cautions.push('Check the employer’s work-authorisation requirements.');
  if(/full.?time|days per week|months|availability|202[7-9]/.test(text))cautions.push('Confirm start date, graduation window and attendance with the employer.');
  if(/cantonese|mandarin|native|fluent/.test(text))cautions.push('Check required language levels against your actual proficiency.');
  if(/\b(senior|director|manager|cpa|cfa|phd)\b|\d\+? years/.test(text))cautions.push('Check seniority, professional qualifications and experience requirements.');
  return {score:Math.round(matched.length/terms.length*100),matched,missing,cautions};
}
export function prepareMaterials(profile, job, today=new Date().toISOString().slice(0,10)) {
  const contact=[profile.email,profile.phone,profile.location].filter(Boolean).join(' · ');
  const evidence=[['Relevant experience',profile.experience],['Projects and collaboration',profile.projects],['Tools and skills',profile.skills]].filter(x=>x[1].trim());
  const letter=[profile.name||'[Your name]',contact,today,'Dear Hiring Manager,',`I am writing to apply for the ${job.role} position at ${job.company}.`,profile.headline||'[Add a short, truthful introduction.]',`I am interested in this opportunity because [add your specific reason for joining ${job.company} and this team].`,...evidence.map(([label,value])=>`${label}: ${value}`),'I would welcome the opportunity to discuss how my background could support your team. Thank you for your time and consideration.','Sincerely,',profile.name||'[Your name]'].filter(Boolean).join('\n\n');
  const email=[`Subject: Application for ${job.role} — ${profile.name||'[Your name]'}`,'Dear Hiring Manager,',`I am writing to apply for the ${job.role} position at ${job.company}.`,profile.headline||'[Add one sentence introducing your background.]','Please find my resume and cover letter attached for your consideration. Thank you for your time.','Best regards,',profile.name||'[Your name]',profile.phone,profile.email].filter(Boolean).join('\n\n');
  const prompt=`Help me prepare a concise, professional application for this job. Use only the verified facts below. Do not invent experience, metrics, skills, citizenship, eligibility or availability. Explain missing requirements and ask me for missing evidence. Produce a one-page cover letter and a short email; keep my factual claims unchanged.\n\nJOB\n${job.company} — ${job.role}\n${job.jd}\n\nVERIFIED PROFILE\n${JSON.stringify(profile,null,2)}\n\nBefore final use, I will review the employer, recipient, all factual claims and attachments.`;
  return {letter,email,prompt};
}
export function createAutofillPackage(profile,job) {return {format:'careeros-autofill-v1',createdAt:new Date().toISOString(),job:{company:job.company,role:job.role,url:safeUrl(job.url)},profile:Object.fromEntries(['name','email','phone','location','linkedin','github','website'].map(key=>[key,string(profile[key],500)]))};}
export function deleteApplication(state,id) {return {...state,applications:state.applications.filter(item=>item.id!==id)};}
export function sampleWorkspace(){const state=blankWorkspace();state.demo=true;state.profile={...BLANK_PROFILE,name:'Alex Example',email:'alex@example.com',location:'Example City',headline:'Business student interested in research and practical automation.',education:'BSc Business, Example University. Expected graduation 2028.',experience:'Reviewed accounting records and prepared Excel reports during a sample internship.',projects:'Coordinated a student project to prototype a reporting dashboard.',skills:'Excel, financial analysis, Python, research',languages:'English',targets:'Finance analysis, business analysis'};state.applications=[{id:'sample-role',company:'Example Company',role:'Business Analyst Intern',stage:'Saved',url:'https://example.com',location:'Example City',deadline:'',jd:'Analyze financial data using Excel and Python. Conduct research, document workflows and collaborate on automation projects.',notes:'Fictional sample. No real vacancy or application.',createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()}];return state;}
export function csvCell(value){const text=String(value??'');const safe=/^[\s]*[=+\-@\t\r]/.test(text)?"'"+text:text;return '"'+safe.replaceAll('"','""')+'"';}
export function exportCsv(apps){return [['Company','Role','Stage','Deadline','URL','Notes'],...apps.map(a=>[a.company,a.role,a.stage,a.deadline,a.url,a.notes])].map(row=>row.map(csvCell).join(',')).join('\r\n');}
