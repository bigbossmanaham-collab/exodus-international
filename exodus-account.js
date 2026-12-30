(()=>{
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n};
 const action=(label,href,cls='btn')=>{const a=el('a',cls,label);a.href=href;return a};
 const button=(label,cls='btn')=>{const b=el('button',cls,label);b.type='button';return b};
 async function api(path,options={}){const r=await fetch(path,{cache:'no-store',...options});if(r.status===204)return {};const d=await r.json();if(!r.ok)throw Error(d.error||'Account service unavailable. Please try again.');return d}
 const post=(path,data)=>api(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
 let sequence=0;
 async function render(){
  const token=++sequence,p=document.querySelector('#accountPanel'),nav=document.querySelector('.headerquote');
  try{
   const d=await api('/auth/session');if(token!==sequence)return;
   if(nav){nav.textContent=d.user?'My account':'Login or register';nav.href='#account';nav.setAttribute('aria-label',d.user?'Your EXODUS account':'Login or register')}
   if(d.user)for(const form of document.querySelectorAll('.service-form')){
    const email=form.elements.email,name=form.elements.name;if(email){email.value=d.user.email;email.readOnly=true}if(name&&!name.value)name.value=d.user.name;
   }
   if(!p)return;
   p.replaceChildren();p.classList.add('account-panel');
   if(d.user)await dashboard(p,d.user,token);else authForm(p,d.providers);
   const error=new URLSearchParams(location.search).get('auth_error');
   if(error){p.prepend(el('p','notice','Sign-in could not be completed. Please try again.'));history.replaceState(null,'',location.pathname+location.hash)}
  }catch(e){if(p&&token===sequence)p.textContent=e.message||'Unable to load your account.'}
 }
 function authForm(p,providers){
  const tabs=el('div','account-tabs');tabs.setAttribute('role','tablist');p.append(tabs);
  const bLogin=button('Login','account-tab'),bRegister=button('Register','account-tab');tabs.append(bLogin,bRegister);
  const panel=el('div','account-tab-panel');p.append(panel);
  const show=mode=>{
   const register=mode==='register',reset=mode==='reset';bLogin.setAttribute('aria-selected',String(!register));bRegister.setAttribute('aria-selected',String(register));panel.replaceChildren();
   const form=el('form','account-form');form.noValidate=false;
   const field=(label,name,type,auto,min,max)=>{const l=el('label','field',label),i=el('input');i.name=name;i.type=type;i.autocomplete=auto;i.required=true;if(min)i.minLength=min;if(max)i.maxLength=max;l.append(i);return l};
   if(register)form.append(field('Full name','name','text','name',0,100));
   form.append(field('Email address','email','email','email',0,180));
   if(!reset)form.append(field('Password','password','password',register?'new-password':'current-password',12,128));
   if(register)form.append(el('p','notice','Use at least 12 characters. Never reuse a password from another site.'));
   const submit=el('button','btn account-submit',reset?'Send reset link':register?'Create account':'Login');submit.type='submit';submit.disabled=!providers.password;form.append(submit);
   const message=el('p','account-message');message.setAttribute('role','status');form.append(message);
   if(!providers.password){message.textContent='Email and password sign-in is awaiting setup. You can continue securely with Google or GitHub.';message.classList.add('notice')}
   form.addEventListener('submit',async e=>{e.preventDefault();e.stopPropagation();if(!providers.password)return;submit.disabled=true;message.textContent='Please wait…';try{const r=await post('/auth/password/'+mode,Object.fromEntries(new FormData(form)));if(r.ok){await render()}else{form.reset();message.textContent=r.message}}catch(err){message.textContent=err.message}finally{submit.disabled=false}});
   panel.append(form);
   if(!register&&!reset){const forgot=button('Forgot password?','account-text-button');forgot.disabled=!providers.password;forgot.onclick=()=>show('reset');panel.append(forgot)}
   if(reset){const back=button('Return to login','account-text-button');back.onclick=()=>show('login');panel.append(back)}
   const social=el('div','account-social'),divider=el('div','account-divider','or continue with');social.append(divider);
   const grid=el('div','account-social-grid');for(const provider of ['google','github'])if(providers[provider]){const label=provider==='google'?'Google':'GitHub';grid.append(action(label,'/auth/'+provider,'btn ghost social-button'))}social.append(grid);if(grid.children.length)panel.append(social);
  };
  for(const [b,mode] of [[bLogin,'login'],[bRegister,'register']]){b.setAttribute('role','tab');b.onclick=()=>show(mode)}show('login');
 }
 async function dashboard(p,user,token){
  p.classList.add('account-dashboard');const top=el('div','account-heading'),identity=el('div');identity.append(el('p','eyebrow','Your account'),el('h2','','Welcome, '+user.name),el('p','account-email',user.email));const actions=el('div','account-actions');actions.append(action('Request a quote','#quote'),action('Start order request','#order','btn ghost'));if(user.admin)actions.append(action('Admin desk','#admin','btn ghost'));const logout=button('Sign out','btn ghost');logout.onclick=async()=>{logout.disabled=true;try{await post('/auth/logout',{});await render()}catch(e){logout.disabled=false;top.append(el('p','notice',e.message))}};actions.append(logout);top.append(identity,actions);p.append(top);
  const section=el('section','account-history');section.append(el('h3','','Your order & product history'),el('p','account-email','Requests associated with your verified email address. Refresh to see the latest recorded updates.'));const refresh=button('Refresh history','btn ghost');refresh.onclick=()=>render();section.append(refresh);const list=el('div','account-order-list');section.append(list);p.append(section);
  list.textContent='Loading your history…';
  try{const data=await api('/auth/orders');if(token!==sequence)return;list.replaceChildren();if(!data.records.length){list.append(el('p','notice','No requests yet. Explore the catalogue or request a quote.'),action('Explore divisions','#divisions','btn ghost'));return}
   for(const r of data.records){const item=el('article','account-order'),header=el('div','order-row');const text=el('div');text.append(el('p','eyebrow',r.reference),el('h3','',r.product||'Partnership request'),el('p','account-email',[r.division,r.quantity?'Quantity: '+r.quantity:'',r.created_at?new Date(r.created_at).toLocaleDateString():''].filter(Boolean).join(' · ')));header.append(text,el('span','order-status',r.status));item.append(header);const track=button('View tracking & updates','btn ghost');const detail=el('div','account-order-details');detail.hidden=true;track.onclick=async()=>{if(!detail.hidden){detail.hidden=true;track.textContent='View tracking & updates';return}track.disabled=true;try{const d=await api('/auth/orders/'+encodeURIComponent(r.reference));detail.innerHTML=trackingMarkup(d.record);detail.hidden=false;track.textContent='Hide tracking'}catch(e){detail.textContent=e.message;detail.hidden=false}finally{track.disabled=false}};item.append(track,detail);list.append(item)}
  }catch(e){list.textContent=e.message}
 }
 window.addEventListener('DOMContentLoaded',render);window.addEventListener('hashchange',render);
})();

