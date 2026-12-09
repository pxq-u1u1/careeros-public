// Self-contained: Chrome serialises this function for execution in the active tab.
export function fillContactFields(profile) {
  const safeProfile=Object.fromEntries(['name','email','phone','location','linkedin','github','website'].map(key=>[key,typeof profile?.[key]==='string'?profile[key].slice(0,500):'']));
  const filled=[];const skipped=[];
  const patterns=[['email',/\be.?mail\b/],['phone',/\b(phone|telephone|mobile|tel)\b/],['linkedin',/linkedin/],['github',/github/],['website',/\b(website|portfolio|personal url)\b/],['firstName',/\b(first|given)\s*name\b/],['lastName',/\b(last|family|sur)\s*name\b|\bsurname\b/],['name',/\b(full|legal|preferred)\s*name\b|^name$/],['location',/\b(current location|city|location)\b/]];
  const forbidden=/password|citizen|national|birth|passport|identity|ethnic|race|religio|gender|disabil|veteran|salary|compensation|visa|sponsor|authori[sz]|eligib|ssn|social security|routing|bank|credit card|criminal|consent|agree|signature/i;
  const parts=safeProfile.name.trim().split(/\s+/); const values={...safeProfile,firstName:parts.length>=2?parts.slice(0,-1).join(' '):'',lastName:parts.length>=2?parts.at(-1):''};
  const blockedNameSplit=Boolean(document.querySelector('input[autocomplete="given-name"], input[autocomplete="family-name"]'));
  for(const input of document.querySelectorAll('input')) {
    if(!['text','email','tel','url','search'].includes(input.type)||input.disabled||input.readOnly||input.value.trim()||!input.getClientRects().length)continue;
    const label=Array.from(input.labels||[]).map(e=>e.textContent).join(' ');
    const description=[label,input.getAttribute('aria-label'),input.getAttribute('placeholder'),input.name,input.id].filter(Boolean).join(' ').replace(/[_-]/g,' ').toLowerCase();
    if(forbidden.test(description)){skipped.push('Sensitive or eligibility field');continue;}
    const auto=input.autocomplete||'';
    let key=({'name':'name','email':'email','tel':'phone','url':'website','address-level2':'location'})[auto];
    if(auto==='given-name'||auto==='family-name'){skipped.push('Name components need manual review');continue;}
    if(!key)key=patterns.find(([,pattern])=>pattern.test(description))?.[0];
    // Full names cannot be safely split across naming conventions; leave components manual.
    if(['firstName','lastName'].includes(key)){skipped.push('Name components need manual review');continue;}
    if(!key||!values[key])continue;
    const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')?.set;
    if(!setter)continue;setter.call(input,values[key]);input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));filled.push(key);
  }
  return {filled,skipped:[...new Set(skipped)],message:filled.length?'Review all filled fields and finish the remaining form yourself.':'No supported empty contact fields were found. Use manual entry on this page.'};
}
