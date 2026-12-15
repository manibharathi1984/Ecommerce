/* GreenCart in-app notifications — Phase 20. */
(() => {
 const client=window.GreenCartAuth?.client;
 const button=document.getElementById("notificationsBtn"),count=document.getElementById("notificationsCount")||document.getElementById("menuNotificationCount"),modal=document.getElementById("modalContent");
 if(!modal)return;
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 async function refresh(){
  if(!client){if(count)count.textContent="0";return;}
  const {data:{session}}=await client.auth.getSession();if(!session){if(count)count.textContent="0";return;}
  const {count:unread,error}=await client.from("notifications").select("id",{count:"exact",head:true}).is("read_at",null);
  if(error){console.warn("GreenCart notifications:",error.message);return;}
  if(count)count.textContent=String(unread||0);
 }
 async function open(){
  if(!client){window.GreenCartAuth?.open();return;}
  const {data:{session},error:sessionError}=await client.auth.getSession();
  if(sessionError||!session){window.GreenCartAuth?.open();return;}
  const root=el("section","gc-notifications");root.append(el("span","eyebrow","MY GREENCART"),el("h2","","Notifications"));
  const status=el("p","muted","Loading notifications…");root.append(status);modal.replaceChildren(root);document.getElementById("modalBackdrop").classList.add("show");
  const {data,error}=await client.from("notifications").select("id,title,body,notification_type,read_at,created_at").order("created_at",{ascending:false}).limit(50);
  if(error){status.textContent="Could not load notifications: "+error.message;return;}
  root.replaceChildren(el("span","eyebrow","MY GREENCART"),el("h2","","Notifications"));
  if(!(data||[]).length){root.append(el("div","empty-state","No notifications yet."));return;}
  const markAll=el("button","secondary","Mark all as read");markAll.type="button";markAll.dataset.markAllRead="true";root.append(markAll);
  data.forEach(n=>{
   const card=el("article","address-card"),head=el("div",""),title=el("b","",n.title),date=el("small","",new Date(n.created_at).toLocaleString("en-IN"));head.append(title,date);
   card.append(head,el("p","",n.body),el("small","muted",n.notification_type.replaceAll("_"," ")+(n.read_at?" · Read":" · Unread")));
   if(!n.read_at){const mark=el("button","text-button","Mark as read");mark.type="button";mark.dataset.markNotification=n.id;card.append(mark);}root.append(card);
  });
 }
 modal.addEventListener("click",async e=>{
  const one=e.target.closest("[data-mark-notification]"),all=e.target.closest("[data-mark-all-read]");
  if(!one&&!all)return;
  const {error}=await client.rpc("mark_notification_read",{p_notification_id:one?one.dataset.markNotification:null});
  if(error){window.GreenCartToast?.(error.message);return;}await open();await refresh();
 });
 button?.addEventListener("click",open);
 client?.auth.onAuthStateChange(()=>setTimeout(refresh,0));
 refresh();
 window.GreenCartNotifications={open,refresh};
})();
