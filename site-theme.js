(()=>{'use strict';
const URL='https://xkraqrjkimkdawlazjyl.supabase.co';
const KEY='sb_publishable_QXPRwlQsN2-5a-hy5ejKJA_2tmf7MJr';
function apply(d){
 if(!d||typeof d!=='object')return;
 const root=document.documentElement;
 const primary=d.theme_primary||d.themePrimary;
 const background=d.theme_background||d.themeBackground;
 if(typeof primary==='string'&&/^#[0-9a-f]{3,8}$/i.test(primary)){
  ['--gold-primary','--gold','--text-gold','--gold-light'].forEach(v=>root.style.setProperty(v,primary));
 }
 if(typeof background==='string'&&/^#[0-9a-f]{3,8}$/i.test(background)){
  ['--luxury-bg','--bg','--background'].forEach(v=>root.style.setProperty(v,background));
 }
 const font=d.font_data_url||d.design_data?.font_data_url;
 const fileName=String(d.font_file_name||d.design_data?.font_file_name||'').toLowerCase();
 const ext=(fileName.split('.').pop()||'').replace(/[^a-z0-9]/g,'');
 const formats={ttf:'truetype',otf:'opentype',woff:'woff',woff2:'woff2'};
 if(typeof font==='string'&&/^data:[^,]+;base64,/i.test(font)&&formats[ext]){
  let style=document.getElementById('daa-custom-font-style');
  if(!style){style=document.createElement('style');style.id='daa-custom-font-style';document.head.appendChild(style);}
  style.textContent='@font-face{font-family:"DaaCustomFont";src:url('+JSON.stringify(font)+') format("'+formats[ext]+'");font-display:swap}body,body *:not(i):not(.bi):not(svg):not(path){font-family:"DaaCustomFont",Tahoma,Arial,sans-serif!important}';
 }
}

function installSupportWidget(db){
 if(document.getElementById('daaSupportLauncher'))return;
 const css=document.createElement('style');
 css.id='daa-support-widget-style';
 css.textContent=[
 '#daaSupportLauncher{position:fixed;z-index:99990;right:18px;bottom:18px;border:1px solid #e4c46d;border-radius:999px;padding:12px 18px;background:linear-gradient(135deg,#ffe8a0,#c99b38);color:#17120a;font:inherit;font-size:14px;font-weight:700;line-height:1.2;box-shadow:0 8px 28px #0008;cursor:pointer;display:flex;align-items:center;gap:9px}',
 '#daaSupportLauncher i{font-size:17px}',
 '#daaSupportModal{position:fixed;inset:0;z-index:99999;background:#02050bdc;backdrop-filter:blur(8px);display:none;align-items:center;justify-content:center;padding:16px}',
 '#daaSupportModal.open{display:flex}',
 '#daaSupportDialog{width:min(100%,480px);max-height:min(88vh,720px);overflow:auto;background:#0d1119;border:1px solid #b99242;border-radius:18px;padding:18px;color:#f4f4f4;box-shadow:0 20px 70px #000b;direction:rtl}',
 '#daaSupportDialog header{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px}',
 '#daaSupportDialog h2{margin:0;color:#f0d58e;font-size:19px}',
 '#daaSupportClose{background:transparent;border:0;color:#eee;font-size:24px;min-height:36px;padding:0 8px;cursor:pointer}',
 '#daaSupportDialog label{display:block;color:#e7cc83;font-size:13px;font-weight:700;margin:12px 0 6px}',
 '#daaSupportDialog input,#daaSupportDialog textarea{width:100%;min-width:0;padding:11px 12px;border-radius:10px;border:1px solid #49402d;background:#070a10;color:#fff;font:inherit;font-size:14px}',
 '#daaSupportDialog textarea{min-height:115px;resize:vertical}',
 '#daaSupportDialog .daa-support-hint{color:#aeb5c2;font-size:12px;line-height:1.7;margin:6px 0}',
 '#daaSupportSubmit{width:100%;margin-top:12px;border:0;border-radius:10px;padding:12px;background:linear-gradient(135deg,#ffe8a0,#c99b38);color:#17120a;font-weight:700;cursor:pointer;min-height:44px}',
 '#daaSupportSubmit:disabled{opacity:.55;cursor:wait}',
 '#daaSupportStatus{font-size:13px;line-height:1.7;margin-top:10px;color:#f0d58e}',
 '@media(max-width:520px){#daaSupportLauncher{right:12px;bottom:12px;padding:11px 14px;font-size:13px}#daaSupportDialog{padding:14px}}'
 ].join('');
 document.head.appendChild(css);
 const launcher=document.createElement('button');launcher.id='daaSupportLauncher';launcher.type='button';launcher.innerHTML='<i class="bi bi-tools" aria-hidden="true"></i><span>المشاكل الفنية – اضغط هنا</span>';
 const modal=document.createElement('div');modal.id='daaSupportModal';
 modal.innerHTML='<section id="daaSupportDialog" role="dialog" aria-modal="true" aria-labelledby="daaSupportTitle">'+
 '<header><h2 id="daaSupportTitle"><i class="bi bi-headset"></i> الإبلاغ عن مشكلة فنية</h2><button id="daaSupportClose" type="button" aria-label="إغلاق">×</button></header>'+
 '<p class="daa-support-hint">اكتب اسمك واشرح المشكلة اللي ظهرت لك. تقدر ترفق لقطة شاشة لو متاحة، والبلاغ هيوصل مباشرة لفريق الإدارة.</p>'+
 '<form id="daaSupportForm"><label for="daaSupportName">اسمك</label><input id="daaSupportName" name="name" maxlength="90" minlength="2" required autocomplete="name" placeholder="اكتب اسمك">'+
 '<label for="daaSupportMessage">وصف المشكلة</label><textarea id="daaSupportMessage" name="message" maxlength="5000" minlength="8" required placeholder="إيه اللي حصل؟ وإيه الخطوات اللي سبقت ظهور المشكلة؟"></textarea>'+
 '<label for="daaSupportImage">لقطة شاشة للمشكلة (اختياري)</label><input id="daaSupportImage" type="file" accept="image/png,image/jpeg,image/webp">'+
 '<p class="daa-support-hint">الصيغ المقبولة PNG أو JPG أو WEBP، وبحد أقصى 5 ميجابايت.</p>'+
 '<button id="daaSupportSubmit" type="submit">إرسال البلاغ للإدارة</button><div id="daaSupportStatus" role="status" aria-live="polite"></div></form></section>';
 document.body.append(launcher,modal);
 const close=()=>modal.classList.remove('open');
 const $=id=>document.getElementById(id);
 launcher.addEventListener('click',()=>{modal.classList.add('open');setTimeout(()=>$('daaSupportName').focus(),40);});
 $('daaSupportClose').addEventListener('click',close);
 modal.addEventListener('click',e=>{if(e.target===modal)close();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modal.classList.contains('open'))close();});
 db.auth.getSession().then(({data})=>{
  const u=data?.session?.user;if(!u)return;
  const name=u.user_metadata?.display_name||u.user_metadata?.full_name||u.user_metadata?.name||'';
  if(name&&!$('daaSupportName').value)$('daaSupportName').value=name;
 });
 $('daaSupportForm').addEventListener('submit',async e=>{
  e.preventDefault();
  const status=$('daaSupportStatus'),submit=$('daaSupportSubmit'),file=$('daaSupportImage').files?.[0];
  const name=$('daaSupportName').value.trim(),message=$('daaSupportMessage').value.trim();
  if(name.length<2||message.length<8){status.textContent='راجع الاسم ووصف المشكلة قبل الإرسال.';return;}
  if(file&&(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>5*1024*1024)){status.textContent='الصورة لازم تكون PNG أو JPG أو WEBP وأقل من 5 ميجابايت.';return;}
  let uploadedPath=null;
  submit.disabled=true;status.textContent='جاري إرسال البلاغ...';
  try{
   const {data:{session},error:authError}=await db.auth.getSession();
   if(authError)throw authError;
   if(!session)throw new Error('لازم تسجل دخولك الأول من صفحة المنصة، وبعدها ارجع وابعت البلاغ.');
   if(file){
    const ext=file.type==='image/png'?'png':file.type==='image/webp'?'webp':'jpg';
    uploadedPath=session.user.id+'/'+Date.now()+'-'+Math.random().toString(36).slice(2,9)+'.'+ext;
    const up=await db.storage.from('support-attachments').upload(uploadedPath,file,{cacheControl:'3600',upsert:false,contentType:file.type});
    if(up.error)throw up.error;
   }
   const ins=await db.from('support_tickets').insert({user_id:session.user.id,requester_name:name,subject:'مشكلة فنية بالموقع',message,attachment_path:uploadedPath,priority:'normal'}).select('id').single();
   if(ins.error)throw ins.error;
   status.textContent='وصل بلاغك للإدارة بنجاح. رقم البلاغ: #'+ins.data.id+'. شكرًا لمساعدتنا في تحسين المنصة.';
   e.target.reset();
  }catch(err){
   if(uploadedPath)await db.storage.from('support-attachments').remove([uploadedPath]);
   status.textContent=err?.message||'تعذر إرسال البلاغ. حاول مرة أخرى.';
  }finally{submit.disabled=false;}
 });
}

function installPublicExperience(db){
 const adminPage=location.pathname.toLowerCase().endsWith('/admin.html');
 const welcome=async()=>{
  if(adminPage)return;
  try{
   const {data:{session}}=await db.auth.getSession();
   const user=session?.user;if(!user)return;
   const key='daa-welcome-shown-'+user.id;
   if(sessionStorage.getItem(key))return;
   let name=user.user_metadata?.display_name||user.user_metadata?.full_name||user.user_metadata?.name||'';
   const {data:profile}=await db.from('profiles').select('display_name').eq('id',user.id).maybeSingle();
   name=String(profile?.display_name||name||'').trim();
   if(!name)return;
   sessionStorage.setItem(key,'1');
   const style=document.createElement('style');style.textContent='#daaWelcomeToast{position:fixed;z-index:99998;top:18px;left:50%;transform:translate(-50%,-16px);opacity:0;pointer-events:none;width:min(92vw,520px);padding:15px 18px;border:1px solid #d4af37;border-radius:16px;background:linear-gradient(135deg,#17150f,#080b11);color:#fff;box-shadow:0 14px 40px #0009;direction:rtl;text-align:right;font:inherit;transition:opacity .25s,transform .25s}#daaWelcomeToast.show{opacity:1;transform:translate(-50%,0)}#daaWelcomeToast strong{display:block;color:#f5d989;margin-bottom:4px}#daaWelcomeToast small{color:#e6e0d2;line-height:1.7}';document.head.appendChild(style);
   const toast=document.createElement('div');toast.id='daaWelcomeToast';toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');
   const title=document.createElement('strong');title.textContent='أهلاً بيك يا '+name+'، نورت داعم المواهب';
   const msg=document.createElement('small');msg.textContent='وجودك معانا يسعدنا، وربنا يجعل القرآن نور قلبك ويكتب لك الأجر والقبول.';
   toast.append(title,msg);document.body.appendChild(toast);requestAnimationFrame(()=>toast.classList.add('show'));setTimeout(()=>{toast.classList.remove('show');setTimeout(()=>toast.remove(),350);},7000);
  }catch(error){console.warn('Welcome message unavailable:',error?.message||error);}
 };
 if(!adminPage){
  db.rpc('get_public_maintenance_status').then(async({data,error})=>{
   if(error||!data){console.warn('Maintenance status unavailable:',error?.message||'');await welcome();return;}
   if(data.maintenance_enabled&&!data.is_admin){
    const style=document.createElement('style');style.textContent='html.daa-maintenance-active,html.daa-maintenance-active body{overflow:hidden!important}#daaMaintenanceScreen{position:fixed;inset:0;z-index:1000000;display:grid;place-items:center;padding:24px;background:radial-gradient(circle at 50% 35%,#252014,#080a0e 68%);color:#f7f3e8;text-align:center;direction:rtl}#daaMaintenanceScreen .inner{width:min(100%,620px);padding:clamp(24px,5vw,48px);border:1px solid #b99343;border-radius:26px;background:#0c1019ed;box-shadow:0 25px 90px #000b}#daaMaintenanceScreen .symbol{font-size:48px;color:#e6c66d;margin-bottom:16px}#daaMaintenanceScreen h1{font-size:clamp(24px,5vw,38px);color:#f1d78f;margin:0 0 16px}#daaMaintenanceScreen p{font-size:16px;line-height:2;color:#eee8d9;margin:10px 0}#daaMaintenanceScreen .sub{color:#d8bd78;font-size:14px}';document.head.appendChild(style);
    const overlay=document.createElement('section');overlay.id='daaMaintenanceScreen';overlay.setAttribute('role','alert');overlay.setAttribute('aria-live','polite');
    const inner=document.createElement('div');inner.className='inner';
    const symbol=document.createElement('div');symbol.className='symbol';symbol.textContent='⚙';
    const title=document.createElement('h1');title.textContent='المنصة في وضع الصيانة والتطوير';
    const message=document.createElement('p');message.textContent=data.maintenance_message||'نعمل على تحسين المنصة لتقديم تجربة أفضل. نعود إليكم قريباً بإذن الله.';
    inner.append(symbol,title,message);
    if(data.maintenance_subtext){const sub=document.createElement('p');sub.className='sub';sub.textContent=data.maintenance_subtext;inner.appendChild(sub);}
    overlay.appendChild(inner);document.documentElement.classList.add('daa-maintenance-active');document.body.appendChild(overlay);
    return;
   }
   await welcome();
  }).catch(async error=>{console.warn('Public experience setup:',error?.message||error);await welcome();});
 }
}
function start(){
 if(!window.supabase?.createClient){
  if(document.getElementById('daa-supabase-loader'))return;
  const loader=document.createElement('script');loader.id='daa-supabase-loader';loader.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
  loader.onload=start;document.head.appendChild(loader);return;
 }
 const db=window.supabase.createClient(URL,KEY);
 installSupportWidget(db);
 installPublicExperience(db);
 db.rpc('get_public_site_design').then(({data,error})=>{
  if(error||!data)return;
  const d=data.design_data&&typeof data.design_data==='object'?{...data,...data.design_data}:data;
  apply(d);
 }).catch(()=>{});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();