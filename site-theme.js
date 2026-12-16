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
 const ghazawatPage=currentPath.endsWith('/ghazawat.html');
 const loginPage=currentPath.endsWith('/login.html');
 const maintenanceExempt=adminPage||ghazawatPage||loginPage;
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
    #daaMaintenanceScreen{position:fixed;inset:0;z-index:1000000;display:grid;place-items:center;overflow:hidden;padding:22px;background:radial-gradient(ellipse at 50% 8%,#30250f 0%,#11100c 32%,#050609 76%);color:#f7f4e9;text-align:center;direction:rtl;isolation:isolate}
    #daaMaintenanceScreen:before,#daaMaintenanceScreen:after{content:"";position:absolute;z-index:-1;width:min(78vw,620px);aspect-ratio:1;border-radius:50%;border:1px solid #d9b85b22;box-shadow:0 0 0 34px #d9b85b08,0 0 0 70px #d9b85b05;animation:daaOrbit 18s linear infinite}
    #daaMaintenanceScreen:after{width:min(110vw,850px);animation-duration:28s;animation-direction:reverse}
    #daaMaintenanceScreen .glow{position:absolute;z-index:-1;width:260px;height:260px;border-radius:50%;background:#c9a64a22;filter:blur(75px);top:8%;right:8%;animation:daaFloat 7s ease-in-out infinite alternate}
    #daaMaintenanceScreen .glow.two{top:auto;right:auto;bottom:4%;left:5%;background:#b98b2b20;animation-delay:-3s}
    #daaMaintenanceScreen .inner{position:relative;width:min(100%,650px);max-height:calc(100dvh - 34px);overflow:auto;padding:clamp(24px,5vw,48px);border:1px solid #d6b65d77;border-radius:30px;background:linear-gradient(145deg,#1b170dF2,#080b10f7 68%);box-shadow:0 28px 100px #000b,inset 0 1px #ffffff12;backdrop-filter:blur(16px);animation:daaEnter .8s cubic-bezier(.2,.8,.2,1) both}

    #daaMaintenanceScreen .story-visual{width:min(100%,470px);margin:0 auto 12px;padding:4px 12px;border-radius:22px;background:linear-gradient(180deg,#d6b65d12,#3a2a0f1c);border:1px solid #d6b65d22;overflow:hidden}
    #daaMaintenanceScreen .story-visual svg{display:block;width:100%;height:auto;max-height:170px}
    #daaMaintenanceScreen .tech-body{transform-origin:280px 100px;animation:techBob 3.4s ease-in-out infinite}
    #daaMaintenanceScreen .tech-arm{transform-origin:305px 105px;animation:techWork 2.2s ease-in-out infinite}
    #daaMaintenanceScreen .tech-wrench{transform-origin:370px 85px;animation:techWrench 2.2s ease-in-out infinite}
    #daaMaintenanceScreen .tech-gear{transform-origin:430px 105px;animation:techGear 12s linear infinite}
    #daaMaintenanceScreen .tech-screen{animation:techScreen 2.8s ease-in-out infinite}
    #daaMaintenanceScreen .tech-spark{transform-origin:center;animation:techSpark 1.7s ease-in-out infinite}
    #daaMaintenanceScreen .tech-spark.delay{animation-delay:-.8s}
    @keyframes techBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
    @keyframes techWork{0%,100%{transform:rotate(0)}45%{transform:rotate(-13deg)}70%{transform:rotate(5deg)}}
    @keyframes techWrench{0%,100%{transform:rotate(-8deg)}48%{transform:rotate(16deg)}70%{transform:rotate(-3deg)}}
    @keyframes techGear{to{transform:rotate(360deg)}}
    @keyframes techScreen{0%,100%{opacity:.65}50%{opacity:1}}
    @keyframes techSpark{0%,100%{opacity:.15;transform:scale(.65)}45%{opacity:1;transform:scale(1.15)}}
    #daaMaintenanceScreen .work-steps{display:flex;justify-content:center;flex-wrap:wrap;gap:8px;margin:15px auto 0}
    #daaMaintenanceScreen .work-steps span{padding:6px 11px;border:1px solid #d6b65d30;border-radius:999px;background:#d6b65d0d;color:#e6d29c;font-size:11px}
    #daaMaintenanceScreen .work-steps i{margin-left:5px;color:#e8ca7c}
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
    #daaMaintenanceScreen .maintenance-actions{display:flex;justify-content:center;flex-wrap:wrap;gap:9px;margin:15px auto 0}
    #daaMaintenanceScreen .maintenance-actions .story-link{margin:0;cursor:pointer;font:inherit;font-size:13px}
    #daaMaintenanceScreen .maintenance-actions .notify-link{border-color:#e5c96f;background:linear-gradient(135deg,#f5dfa0,#c99b3c);color:#17120a;font-weight:800}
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
    const eyebrow=document.createElement('div');eyebrow.className='eyebrow';const pulse=document.createElement('span');pulse.className='pulse';const eyebrowText=document.createElement('span');eyebrowText.textContent='فريق الصيانة شغّال دلوقتي';eyebrow.append(pulse,eyebrowText);
    const title=document.createElement('h1');title.textContent='بنصلّح ونجهّز المنصة ليك';
    const message=document.createElement('p');message.className='lead';message.textContent=data.maintenance_message||'موقعنا واخد استراحة صيانة قصيرة. الفني بتاعنا بيكشف على الأعطال، ويظبط التفاصيل، ويختبر كل حاجة قبل ما نفتح لكم من جديد.';
    const storyVisual=document.createElement('div');storyVisual.className='story-visual';storyVisual.setAttribute('aria-label','شخصية فني صيانة كرتونية تصلّح جهازًا وتفحص الموقع');storyVisual.innerHTML="<svg viewBox=\"0 0 560 210\" role=\"img\" aria-label=\"فني صيانة كرتوني يعمل على إصلاح شاشة الموقع\"><defs><linearGradient id=\"qgold\" x1=\"0\" x2=\"1\"><stop stop-color=\"#ffe8a0\"/><stop offset=\"1\" stop-color=\"#c99c3c\"/></linearGradient><linearGradient id=\"screenGlow\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#245d48\"/><stop offset=\"1\" stop-color=\"#101e1b\"/></linearGradient><filter id=\"qglow\"><feGaussianBlur stdDeviation=\"6\"/></filter></defs><ellipse cx=\"286\" cy=\"188\" rx=\"220\" ry=\"12\" fill=\"#d6b65d\" opacity=\".14\"/><circle cx=\"286\" cy=\"94\" r=\"94\" fill=\"#d6b65d\" opacity=\".08\" filter=\"url(#qglow)\"/><g class=\"tech-screen\"><rect x=\"355\" y=\"48\" width=\"142\" height=\"102\" rx=\"12\" fill=\"url(#screenGlow)\" stroke=\"#e8cf8c\" stroke-width=\"3\"/><rect x=\"366\" y=\"59\" width=\"120\" height=\"78\" rx=\"5\" fill=\"#08120f\" stroke=\"#66866c\"/><path d=\"M380 82h50m-50 13h83m-83 13h64\" stroke=\"#d6b65d\" stroke-width=\"4\" stroke-linecap=\"round\" opacity=\".75\"/><path d=\"M411 151v12m-28 0h56\" stroke=\"#e8cf8c\" stroke-width=\"5\" stroke-linecap=\"round\"/></g><g class=\"tech-gear\" fill=\"none\" stroke=\"#f0d58e\" stroke-width=\"4\"><circle cx=\"430\" cy=\"105\" r=\"13\"/><circle cx=\"430\" cy=\"105\" r=\"5\"/><path d=\"M430 84v-8m0 58v-8m21-21h8m-58 0h8m36-15 6-6m-42 42 6-6m30 0 6 6m-42-42 6 6\" stroke-linecap=\"round\"/></g><g class=\"tech-body\" stroke=\"url(#qgold)\" stroke-width=\"7\" stroke-linecap=\"round\" fill=\"none\"><path d=\"M278 84v62m0-39-30 26m30-26 32 0m-32 39-22 28m22-28 23 28\"/><circle cx=\"278\" cy=\"55\" r=\"19\" fill=\"#e6c779\" stroke=\"none\"/><path d=\"M253 48q25-29 50 0l-5 7h-40Z\" fill=\"#d8ad4e\" stroke=\"#f7e2a1\" stroke-width=\"3\"/><path d=\"M250 55h56\" stroke=\"#f7e2a1\" stroke-width=\"4\"/></g><g class=\"tech-arm\" stroke=\"url(#qgold)\" stroke-width=\"7\" stroke-linecap=\"round\" fill=\"none\"><path d=\"M306 107l43-20\"/></g><g class=\"tech-wrench\" stroke=\"#f5df9a\" stroke-width=\"6\" stroke-linecap=\"round\" fill=\"none\"><path d=\"M347 89l25-27m-26 27 13 12m-12-12-12-13\"/><circle cx=\"373\" cy=\"61\" r=\"8\"/></g><g class=\"tech-spark\" fill=\"#ffe9a8\"><path d=\"M340 58l4 10 10 4-10 4-4 10-4-10-10-4 10-4Z\"/></g><g class=\"tech-spark delay\" fill=\"#ffe9a8\"><path d=\"M326 125l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z\"/></g><g fill=\"#e9d18d\" font-size=\"19\"><text x=\"91\" y=\"68\">✦</text><text x=\"175\" y=\"126\">✧</text><text x=\"506\" y=\"35\">✦</text></g><path d=\"M220 181h286\" stroke=\"#d6b65d\" stroke-width=\"2\" opacity=\".25\"/></svg>";
    inner.append(brand,storyVisual,eyebrow,title,message);const historyLink=document.createElement('a');historyLink.className='story-link';historyLink.href='ghazawat.html';historyLink.textContent='تصفّح موسوعة الغزوات والأحداث';historyLink.setAttribute('aria-label','افتح موسوعة الغزوات والأحداث الإسلامية');inner.appendChild(historyLink);
    const actions=document.createElement('div');actions.className='maintenance-actions';
    const loginLink=document.createElement('a');loginLink.className='story-link';loginLink.href='login.html?v=20261216-social-auth&next=index.html';loginLink.textContent='تسجيل الدخول / إنشاء حساب';loginLink.setAttribute('aria-label','تسجيل الدخول أو إنشاء حساب لتلقي إشعار عودة المنصة');
    const notifyButton=document.createElement('button');notifyButton.type='button';notifyButton.className='story-link notify-link';notifyButton.textContent='فعّل إشعار عودة المنصة';
    const notificationKey='daa-maintenance-return-notice';
    const refreshNotifyLabel=()=>{if(localStorage.getItem(notificationKey)==='1'&&'Notification'in window&&Notification.permission==='granted')notifyButton.textContent='تم تفعيل إشعار عودة المنصة';};
    refreshNotifyLabel();
    notifyButton.addEventListener('click',async()=>{
     try{
      const {data:{session}}=await db.auth.getSession();
      if(!session){location.href='index.html#accountPanel';return;}
      if(!('Notification'in window)){notifyButton.textContent='المتصفح لا يدعم الإشعارات';return;}
      const permission=await Notification.requestPermission();
      if(permission!=='granted'){notifyButton.textContent='اسمح بالإشعارات من إعدادات المتصفح';return;}
      localStorage.setItem(notificationKey,'1');notifyButton.textContent='تم تفعيل إشعار عودة المنصة';
     }catch(error){console.warn('Maintenance notification setup:',error);notifyButton.textContent='تعذر تفعيل الإشعار';}
    });
    const checkMaintenanceReturn=async()=>{
     if(localStorage.getItem(notificationKey)!=='1'||!('Notification'in window)||Notification.permission!=='granted')return;
     try{
      const {data,error}=await db.rpc('get_public_maintenance_status');
      if(error||!data||data.maintenance_enabled)return;
      localStorage.removeItem(notificationKey);
      new Notification('منصة داعم المواهب رجعت للعمل',{body:'تم فتح المنصة من جديد. نورتونا!'});
      location.reload();
     }catch(error){console.warn('Maintenance return check:',error);}
    };
    const returnCheckTimer=setInterval(checkMaintenanceReturn,60000);
    window.addEventListener('pagehide',()=>clearInterval(returnCheckTimer),{once:true});
    actions.append(loginLink,notifyButton);inner.appendChild(actions);
    if(data.maintenance_subtext){const sub=document.createElement('p');sub.className='sub';sub.textContent=data.maintenance_subtext;inner.appendChild(sub);}
    const divider=document.createElement('div');divider.className='divider';
    const dua=document.createElement('p');dua.className='dua';dua.textContent='بنراجع ونختبر كل حاجة علشان ترجع تتصفح الموقع براحة. شكرًا إنك مستنينا ❤️';
    const steps=document.createElement('div');steps.className='work-steps';steps.innerHTML='<span><i class="bi bi-search"></i>فحص</span><span><i class="bi bi-wrench-adjustable"></i>إصلاح</span><span><i class="bi bi-check2-circle"></i>اختبار</span>';
    const progress=document.createElement('div');progress.className='progress';const bar=document.createElement('span');progress.appendChild(bar);
    inner.append(divider,dua,steps,progress);overlay.append(glow,glowTwo,inner);
    document.documentElement.classList.add('daa-maintenance-active');document.body.appendChild(overlay);
    return;
   }
   await welcome();
  }).catch(async error=>{console.warn('Public experience setup:',error?.message||error);await welcome();});
 }else if(ghazawatPage){welcome();}
}
function installOwnerAccountControls(db){
 if(location.pathname.toLowerCase().endsWith('/admin.html'))return;
 if(document.getElementById('daaProfileMenu'))return;
 const style=document.createElement('style');
 style.textContent=`
 #daaProfileMenu{position:fixed;z-index:999990;top:14px;left:14px;direction:rtl;font-family:inherit}
 #daaProfileMenu .daa-profile-trigger{width:48px;height:48px;padding:0;border:2px solid #d4af37;border-radius:50%;background:#111;box-shadow:0 7px 24px #0009;cursor:pointer;display:grid;place-items:center;overflow:hidden}
 #daaProfileMenu .daa-profile-trigger img{width:100%;height:100%;object-fit:cover}
 #daaProfileMenu .daa-profile-trigger:focus-visible,#daaProfileMenu a:focus-visible,#daaProfileMenu button:focus-visible{outline:2px solid #f5dc8b;outline-offset:3px}
 #daaProfileMenu .daa-profile-pop{position:absolute;top:58px;left:0;width:min(285px,calc(100vw - 28px));padding:12px;border:1px solid #d4af3788;border-radius:18px;background:linear-gradient(145deg,#19160f,#080a0d);box-shadow:0 18px 55px #000b;display:none}
 #daaProfileMenu.open .daa-profile-pop{display:block}
 #daaProfileMenu .daa-profile-head{display:flex;align-items:center;gap:10px;padding:7px 7px 12px;border-bottom:1px solid #d4af3738;margin-bottom:8px}
 #daaProfileMenu .daa-profile-head img{width:42px;height:42px;border:1px solid #d4af37;border-radius:50%;object-fit:cover}
 #daaProfileMenu .daa-profile-head span{display:grid;min-width:0;line-height:1.45}
 #daaProfileMenu .daa-profile-head b{font-size:13px;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:190px}
 #daaProfileMenu .daa-profile-head small{font-size:10px;color:#d8bd68}
 #daaProfileMenu .daa-profile-pop a,#daaProfileMenu .daa-profile-pop button{width:100%;display:flex;align-items:center;gap:10px;padding:11px 12px;border:0;border-radius:11px;background:transparent;color:#f3e6bf;text-decoration:none;font:inherit;font-size:12px;text-align:right;cursor:pointer}
 #daaProfileMenu .daa-profile-pop a:hover,#daaProfileMenu .daa-profile-pop button:hover{background:#d4af371c}
 #daaProfileMenu .daa-profile-pop [hidden]{display:none!important}
 #daaProfileMenu .daa-profile-divider{height:1px;background:#d4af3730;margin:6px 2px}
 @media(max-width:600px){#daaProfileMenu{top:auto;bottom:14px;left:12px}#daaProfileMenu .daa-profile-pop{top:auto;bottom:58px;left:0}}
 `;
 document.head.appendChild(style);
 const root=document.createElement('div');root.id='daaProfileMenu';
 root.innerHTML='<button class="daa-profile-trigger" id="daaProfileTrigger" type="button" aria-label="فتح قائمة الحساب" aria-expanded="false"><img id="daaProfileTriggerImage" alt=""></button><section class="daa-profile-pop" id="daaProfilePopover" aria-label="قائمة الحساب"><div class="daa-profile-head"><img id="daaProfileMenuImage" alt=""><span><b id="daaProfileMenuName">حسابي</b><small id="daaProfileMenuStatus">غير مسجل الدخول</small></span></div><a href="profile.html" id="daaMyProfile"><i class="bi bi-person-circle"></i> عرض ملفي الشخصي</a><a href="admin.html" id="daaOwnerDashboard" hidden><i class="bi bi-gem"></i> لوحة تحكم المالك</a><div class="daa-profile-divider"></div><button type="button" id="daaAccountLogout" hidden><i class="bi bi-box-arrow-right"></i> تسجيل الخروج</button><a href="index.html" id="daaLoginLink" hidden><i class="bi bi-box-arrow-in-right"></i> تسجيل الدخول</a></section>';
 document.body.appendChild(root);
 const fallback='https://i.postimg.cc/0yZxfgx2/Picsart-26-01-13-17-01-28-072.png';
 const trigger=root.querySelector('#daaProfileTrigger'),triggerImage=root.querySelector('#daaProfileTriggerImage'),menuImage=root.querySelector('#daaProfileMenuImage'),name=root.querySelector('#daaProfileMenuName'),status=root.querySelector('#daaProfileMenuStatus'),owner=root.querySelector('#daaOwnerDashboard'),logout=root.querySelector('#daaAccountLogout'),profileLink=root.querySelector('#daaMyProfile'),login=root.querySelector('#daaLoginLink');
 const setOpen=open=>{root.classList.toggle('open',open);trigger.setAttribute('aria-expanded',String(open));};
 trigger.addEventListener('click',()=>setOpen(!root.classList.contains('open')));
 document.addEventListener('click',e=>{if(!root.contains(e.target))setOpen(false);});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')setOpen(false);});
 const render=async session=>{
  const user=session?.user||null;
  owner.hidden=true;logout.hidden=!user;profileLink.hidden=!user;login.hidden=!!user;
  if(!user){name.textContent='زائر';status.textContent='سجّل الدخول للوصول إلى ملفك';triggerImage.src=fallback;menuImage.src=fallback;return;}
  name.textContent=user.user_metadata?.display_name||user.user_metadata?.full_name||user.user_metadata?.name||user.email||'حسابي';
  status.textContent='مسجل الدخول';
  const avatarUrl=user.user_metadata?.avatar_url||user.user_metadata?.picture||fallback;
  triggerImage.src=avatarUrl;menuImage.src=avatarUrl;
  try{
   const {data:profile}=await db.from('profiles').select('avatar_url,display_name').eq('id',user.id).maybeSingle();
   if(profile?.avatar_url){triggerImage.src=profile.avatar_url;menuImage.src=profile.avatar_url;}
   if(profile?.display_name)name.textContent=profile.display_name;
  }catch(e){console.warn('Account profile:',e?.message||e);}
  try{const {data,error}=await db.rpc('admin_check_access');if(error)throw error;owner.hidden=!(data?.allowed===true&&data?.is_owner===true);}
  catch(e){owner.hidden=true;console.warn('Owner permission check:',e?.message||e);}
 };
 db.auth.getSession().then(({data,error})=>{if(!error)render(data?.session||null);});
 db.auth.onAuthStateChange((_event,session)=>{render(session);});
 owner.addEventListener('click',()=>setOpen(false));profileLink.addEventListener('click',()=>setOpen(false));login.addEventListener('click',()=>setOpen(false));
 logout.addEventListener('click',async()=>{logout.disabled=true;try{const {error}=await db.auth.signOut();if(error)throw error;setOpen(false);}catch(e){alert('تعذر تسجيل الخروج: '+(e?.message||'خطأ غير معروف'));}finally{logout.disabled=false;}});
}
function start(){
 if(!window.supabase?.createClient){
  if(document.getElementById('daa-supabase-loader'))return;
  const loader=document.createElement('script');loader.id='daa-supabase-loader';loader.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
  loader.onload=start;document.head.appendChild(loader);return;
 }
 const db=window.supabase.createClient(URL,KEY);
 installSupportWidget(db);
 installOwnerAccountControls(db);
 installPublicExperience(db);
 db.rpc('get_public_site_design').then(({data,error})=>{
  if(error||!data)return;
  const d=data.design_data&&typeof data.design_data==='object'?{...data,...data.design_data}:data;
  apply(d);
 }).catch(()=>{});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();