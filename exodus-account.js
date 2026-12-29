(()=>{async function renderAccount(){const p=document.querySelector('#accountPanel');if(!p)return;
 try{const r=await fetch('/auth/session',{cache:'no-store'}),d=await r.json();if(!r.ok)throw Error('Account service is temporarily unavailable.');p.replaceChildren();const h=document.createElement('h3'),msg=document.createElement('p'),actions=document.createElement('div');actions.className='account-actions';p.append(h,msg,actions);
 if(d.user){h.textContent='Signed in';msg.textContent=d.user.name+' · '+d.user.email;
 if(d.user.admin){const a=document.createElement('a');a.className='btn';a.href='#admin';a.textContent='Admin desk';actions.append(a);}
 const b=document.createElement('button');b.className='btn ghost';b.type='button';b.textContent='Sign out';b.onclick=async()=>{b.disabled=true;try{const res=await fetch('/auth/logout',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});if(!res.ok)throw Error();renderAccount()}catch{b.disabled=false;msg.textContent='Could not sign out. Please try again.'}};actions.append(b);
 }else{h.textContent='Sign in to your account';msg.textContent='Choose your preferred provider.';for(const provider of ['google','github']){const a=document.createElement('a');a.className='btn';a.href='/auth/'+provider;a.textContent='Continue with '+(provider==='google'?'Google':'GitHub');if(d.providers?.[provider])actions.append(a)}if(!actions.children.length)msg.textContent='Social login is not configured yet. You can still browse and request quotes.'}
 if(location.search.includes('auth_error')){const e=document.createElement('p');e.className='notice';e.textContent='Sign-in could not be completed. Please try again.';p.append(e);history.replaceState(null,'',location.pathname+location.hash)}
 }catch(e){p.textContent=e.message||'Unable to load your account.'}}
 window.addEventListener('DOMContentLoaded',renderAccount);
 window.addEventListener('hashchange',renderAccount);
})();
