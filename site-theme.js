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
 const currentPath=location.pathname.toLowerCase();
 const adminPage=currentPath.endsWith('/admin.html');
 const storyPage=currentPath.endsWith('/story.html');
 const maintenanceExempt=adminPage||storyPage;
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
 if(!maintenanceExempt){
  db.rpc('get_public_maintenance_status').then(async({data,error})=>{
   if(error||!data){console.warn('Maintenance status unavailable:',error?.message||'');await welcome();return;}
   if(data.maintenance_enabled&&!data.is_admin){
    const style=document.createElement('style');
    style.textContent=`
    html.daa-maintenance-active,html.daa-maintenance-active body{overflow:hidden!important}
    #daaMaintenanceScreen{position:fixed;inset:0;z-index:1000000;display:grid;place-items:center;overflow:hidden;padding:22px;background:radial-gradient(ellipse at 50% 8%,#283326 0%,#111b18 32%,#080d12 72%);color:#f7f4e9;text-align:center;direction:rtl;isolation:isolate}
    #daaMaintenanceScreen:before,#daaMaintenanceScreen:after{content:"";position:absolute;z-index:-1;width:min(78vw,620px);aspect-ratio:1;border-radius:50%;border:1px solid #d9b85b22;box-shadow:0 0 0 34px #d9b85b08,0 0 0 70px #d9b85b05;animation:daaOrbit 18s linear infinite}
    #daaMaintenanceScreen:after{width:min(110vw,850px);animation-duration:28s;animation-direction:reverse}
    #daaMaintenanceScreen .glow{position:absolute;z-index:-1;width:260px;height:260px;border-radius:50%;background:#c9a64a22;filter:blur(75px);top:8%;right:8%;animation:daaFloat 7s ease-in-out infinite alternate}
    #daaMaintenanceScreen .glow.two{top:auto;right:auto;bottom:4%;left:5%;background:#477d6328;animation-delay:-3s}
    #daaMaintenanceScreen .inner{position:relative;width:min(100%,650px);max-height:calc(100dvh - 34px);overflow:auto;padding:clamp(24px,5vw,48px);border:1px solid #d6b65d77;border-radius:30px;background:linear-gradient(145deg,#17221feF,#0b1116f5 68%);box-shadow:0 28px 100px #000b,inset 0 1px #ffffff12;backdrop-filter:blur(16px);animation:daaEnter .8s cubic-bezier(.2,.8,.2,1) both}

    #daaMaintenanceScreen .story-visual{width:min(100%,470px);margin:0 auto 12px;padding:4px 12px;border-radius:22px;background:linear-gradient(180deg,#d6b65d0d,#173e301c);border:1px solid #d6b65d22;overflow:hidden}
    #daaMaintenanceScreen .story-visual svg{display:block;width:100%;height:auto;max-height:170px}
    #daaMaintenanceScreen .qperson{transform-origin:280px 105px;animation:qPerson 3.6s ease-in-out infinite}
    #daaMaintenanceScreen .qbook{transform-origin:280px 140px;animation:qBook 4s ease-in-out infinite}
    #daaMaintenanceScreen .qmic{animation:qMic 2.8s ease-in-out infinite}
    @keyframes qPerson{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-4px) rotate(-2deg)}}
    @keyframes qBook{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}
    @keyframes qMic{0%,100%{transform:translateX(0)}50%{transform:translateX(3px)}}
    #daaMaintenanceScreen .brand{display:flex;align-items:center;justify-content:center;gap:13px;margin:0 auto 14px}
    #daaMaintenanceScreen .brand img{width:clamp(76px,18vw,112px);height:clamp(76px,18vw,112px);object-fit:contain;border-radius:50%;padding:5px;border:1px solid #e3c66e;background:radial-gradient(circle,#fff 0%,#f7edce 66%,#c9a64a 100%);box-shadow:0 0 0 7px #d8b65b15,0 0 36px #d6b65d45;animation:daaLogo 4s ease-in-out infinite}
    #daaMaintenanceScreen .brand-copy{text-align:right}
    #daaMaintenanceScreen .brand-copy strong{display:block;color:#f3d98e;font-size:clamp(16px,3vw,21px);letter-spacing:.2px}
    #daaMaintenanceScreen .brand-copy small{display:block;color:#c5cbbd;font-size:12px;margin-top:5px}
    #daaMaintenanceScreen .eyebrow{display:inline-flex;align-items:center;gap:8px;margin:4px auto 14px;padding:7px 13px;border:1px solid #d5b65a55;border-radius:999px;background:#d4b45a12;color:#e8cf8c;font-size:12px}
    #daaMaintenanceScreen .pulse{width:7px;height:7px;border-radius:50%;background:#e7c66b;box-shadow:0 0 0 0 #e7c66b88;animation:daaPulse 1.8s infinite}
    #daaMaintenanceScreen h1{font-size:clamp(25px,5vw,39px);line-height:1.45;color:#f6dfa0;margin:0 0 13px;font-weight:800}
    #daaMaintenanceScreen .lead{font-size:clamp(14px,2.4vw,17px);line-height:2;color:#f0eee5;margin:8px auto;max-width:520px}
    #daaMaintenanceScreen .sub{color:#d8c58f;font-size:14px;line-height:1.9;margin:14px auto 0;max-width:520px}
    #daaMaintenanceScreen .divider{height:1px;width:min(100%,330px);margin:24px auto 17px;background:linear-gradient(90deg,transparent,#c8a64e99,transparent)}
    #daaMaintenanceScreen .dua{color:#d8dfd4;font-size:13px;line-height:1.9}
    #daaMaintenanceScreen .story-link{display:inline-flex;align-items:center;justify-content:center;margin:8px auto 0;padding:9px 16px;border:1px solid #d6b65d88;border-radius:999px;background:#d6b65d12;color:#f1d995;text-decoration:none;font-size:13px;transition:background .2s,transform .2s}
    #daaMaintenanceScreen .story-link:hover{background:#d6b65d25;transform:translateY(-2px)}
    #daaMaintenanceScreen .progress{width:min(100%,250px);height:4px;margin:21px auto 0;border-radius:9px;overflow:hidden;background:#ffffff15}
    #daaMaintenanceScreen .progress span{display:block;width:35%;height:100%;border-radius:9px;background:linear-gradient(90deg,#9d7c34,#f4dc91,#9d7c34);animation:daaProgress 2.4s ease-in-out infinite}
    @keyframes daaEnter{from{opacity:0;transform:translateY(22px) scale(.975)}to{opacity:1;transform:translateY(0) scale(1)}}
    @keyframes daaLogo{0%,100%{transform:translateY(0);box-shadow:0 0 0 7px #d8b65b15,0 0 30px #d6b65d35}50%{transform:translateY(-5px);box-shadow:0 0 0 10px #d8b65b20,0 0 44px #d6b65d60}}
    @keyframes daaPulse{70%{box-shadow:0 0 0 9px #e7c66b00}100%{box-shadow:0 0 0 0 #e7c66b00}}
    @keyframes daaOrbit{to{transform:rotate(360deg)}}
    @keyframes daaFloat{to{transform:translate(25px,-22px) scale(1.18)}}
    @keyframes daaProgress{0%{transform:translateX(300%)}100%{transform:translateX(-300%)}}
    @media(max-width:480px){#daaMaintenanceScreen{padding:12px}#daaMaintenanceScreen .inner{padding:25px 19px;border-radius:23px}#daaMaintenanceScreen .brand{gap:10px}#daaMaintenanceScreen .brand-copy small{font-size:10px}}
    @media(prefers-reduced-motion:reduce){#daaMaintenanceScreen *,#daaMaintenanceScreen *:before,#daaMaintenanceScreen *:after{animation:none!important;transition:none!important}}
    `;
    document.head.appendChild(style);
    const overlay=document.createElement('section');overlay.id='daaMaintenanceScreen';overlay.setAttribute('role','alert');overlay.setAttribute('aria-live','polite');
    const glow=document.createElement('span');glow.className='glow';glow.setAttribute('aria-hidden','true');
    const glowTwo=document.createElement('span');glowTwo.className='glow two';glowTwo.setAttribute('aria-hidden','true');
    const inner=document.createElement('div');inner.className='inner';
    const brand=document.createElement('div');brand.className='brand';
    const logo=document.createElement('img');logo.src='https://i.postimg.cc/0yZxfgx2/Picsart-26-01-13-17-01-28-072.png';logo.alt='شعار داعم المواهب للقرآن الكريم';logo.decoding='async';
    const brandCopy=document.createElement('div');brandCopy.className='brand-copy';
    const brandName=document.createElement('strong');brandName.textContent='داعم المواهب للقرآن الكريم';
    const brandTag=document.createElement('small');brandTag.textContent='تلاوةٌ تُرتّل، وأثرٌ يبقى';
    brandCopy.append(brandName,brandTag);brand.append(logo,brandCopy);
    const eyebrow=document.createElement('div');eyebrow.className='eyebrow';const pulse=document.createElement('span');pulse.className='pulse';const eyebrowText=document.createElement('span');eyebrowText.textContent='نعمل على تطوير المنصة';eyebrow.append(pulse,eyebrowText);
    const title=document.createElement('h1');title.textContent='راجعين لكم بتجربة أجمل';
    const message=document.createElement('p');message.className='lead';message.textContent=data.maintenance_message||'المنصة في وضع الصيانة والتطوير حاليًا. بنشتغل على تحسين تجربتكم وتقديم خدمة تليق بأهل القرآن.';
    const storyVisual=document.createElement('div');storyVisual.className='story-visual';storyVisual.innerHTML="<svg viewBox=\"0 0 560 210\" role=\"img\" aria-label=\"مشهد توضيحي لشخصية كرتونية تقرأ القرآن بجوار ميكروفون\"><defs><linearGradient id=\"qgold\" x1=\"0\" x2=\"1\"><stop stop-color=\"#f7e2a1\"/><stop offset=\"1\" stop-color=\"#c99c3c\"/></linearGradient><filter id=\"qglow\"><feGaussianBlur stdDeviation=\"5\"/></filter></defs><ellipse cx=\"280\" cy=\"188\" rx=\"210\" ry=\"12\" fill=\"#d6b65d\" opacity=\".13\"/><circle cx=\"280\" cy=\"84\" r=\"74\" fill=\"#d6b65d\" opacity=\".08\" filter=\"url(#qglow)\"/><g class=\"qbook\"><path d=\"M215 112 Q249 94 280 112 Q311 94 345 112 L345 166 Q310 148 280 166 Q250 148 215 166Z\" fill=\"#173e30\" stroke=\"url(#qgold)\" stroke-width=\"3\"/><path d=\"M280 112V166\" stroke=\"#e8cf8c\" stroke-width=\"2\"/><path d=\"M228 125q25-9 42 0m-42 11q25-9 42 0m62-11q-25-9-42 0m42 11q-25-9-42 0\" fill=\"none\" stroke=\"#e8cf8c\" stroke-width=\"2\" opacity=\".8\"/></g><g class=\"qperson\" stroke=\"url(#qgold)\" stroke-width=\"6\" stroke-linecap=\"round\" fill=\"none\"><circle cx=\"280\" cy=\"45\" r=\"17\" fill=\"#e6c779\" stroke=\"none\"/><path d=\"M280 65V105M280 78L248 94M280 78L310 91M280 105L258 145M280 105L302 145\"/></g><g class=\"qmic\" stroke=\"#e8cf8c\" stroke-width=\"4\" fill=\"none\" stroke-linecap=\"round\"><path d=\"M402 55v62m-18-42a18 18 0 0 0 36 0V55a18 18 0 0 0-36 0v20Zm-9 0a27 27 0 0 0 54 0m-27 27v20m-17 0h34\"/></g><g fill=\"#e9d18d\" font-size=\"19\"><text x=\"100\" y=\"65\">✦</text><text x=\"450\" y=\"140\">۞</text><text x=\"155\" y=\"150\">♫</text></g><path d=\"M280 14v-8m-34 20-6-7m74 7 6-7\" stroke=\"#e9d18d\" stroke-width=\"2\" stroke-linecap=\"round\" opacity=\".7\"/></svg>";
    inner.append(brand,storyVisual,eyebrow,title,message);
    if(data.maintenance_subtext){const sub=document.createElement('p');sub.className='sub';sub.textContent=data.maintenance_subtext;inner.appendChild(sub);}
    const divider=document.createElement('div');divider.className='divider';
    const dua=document.createElement('p');dua.className='dua';dua.textContent='شكرًا لصبركم وثقتكم… نسأل الله أن يجعل هذا العمل خالصًا لوجهه الكريم.';
    const storyLink=document.createElement('a');storyLink.className='story-link';storyLink.href='story.html';storyLink.textContent='اعرف حكاية داعم المواهب';
    const progress=document.createElement('div');progress.className='progress';const bar=document.createElement('span');progress.appendChild(bar);
    inner.append(divider,dua,storyLink,progress);overlay.append(glow,glowTwo,inner);
    document.documentElement.classList.add('daa-maintenance-active');document.body.appendChild(overlay);
    return;
   }
   await welcome();
  }).catch(async error=>{console.warn('Public experience setup:',error?.message||error);await welcome();});
 }else if(storyPage){welcome();}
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