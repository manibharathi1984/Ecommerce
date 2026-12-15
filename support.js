/* GreenCart customer support portal — Phase 20. */
(() => {
 const client=window.GreenCartAuth?.client;if(!client)return;
 const modal=document.getElementById("modalContent"),backdrop=document.getElementById("modalBackdrop");
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 let tickets=[];
 function show(root){modal.replaceChildren(root);backdrop.classList.add("show");}
 async function open(){
  const {data:{session},error}=await client.auth.getSession();
  if(error||!session){window.GreenCartAuth?.open();return;}
  await list();
 }
 async function list(){
  const root=el("section","gc-support");root.append(el("span","eyebrow","",""),el("h2","","Customer support"),el("p","muted","Create a support request or review your previous conversations."));
  const form=el("form","form-grid");form.id="supportTicketForm";
  const subject=el("label","","Subject");const si=el("input");si.name="subject";si.required=true;si.minLength=3;si.maxLength=120;subject.append(si);
  const message=el("label","","Message");const ta=el("textarea");ta.name="message";ta.required=true;ta.maxLength=4000;message.append(ta);
  const submit=el("button","primary","Create support ticket");submit.type="submit";form.append(subject,message,submit);root.append(form);
  const status=el("p","muted","Loading your tickets…");root.append(status);show(root);
  const {data,error}=await client.from("support_tickets").select("id,subject,status,priority,created_at,updated_at").order("updated_at",{ascending:false});
  if(error){status.textContent="Could not load tickets: "+error.message;return;}
  tickets=data||[];status.textContent=tickets.length? "Your support tickets": "No support tickets yet.";
  tickets.forEach(t=>{const row=el("article","order-card"),title=el("b","",t.subject),meta=el("small","",t.status.replaceAll("_"," ")+" · "+t.priority+" · "+new Date(t.updated_at).toLocaleString("en-IN")),button=el("button","secondary","Open conversation");button.type="button";button.dataset.ticketOpen=t.id;row.append(title,meta,button);root.append(row);});
 }
 async function detail(id){
  const ticket=tickets.find(t=>t.id===id);if(!ticket)return;
  const {data:messages,error}=await client.from("support_messages").select("id,sender_id,message,created_at").eq("ticket_id",id).order("created_at");
  const root=el("section","gc-support");root.append(el("span","eyebrow","SUPPORT TICKET"),el("h2","",ticket.subject),el("p","status",ticket.status.replaceAll("_"," ")+" · "+ticket.priority));
  if(error){root.append(el("p","error-text",error.message));show(root);return;}
  (messages||[]).forEach(m=>{const box=el("div","address-card"),who=el("b","",m.sender_id===((awaitUserId)||"")?"You":"Support team"),body=el("p","",m.message),time=el("small","",new Date(m.created_at).toLocaleString("en-IN"));box.append(who,body,time);root.append(box);});
  const form=el("form","form-grid");form.id="supportReplyForm";form.dataset.ticketId=id;const label=el("label","","Reply");const ta=el("textarea");ta.name="message";ta.required=true;ta.maxLength=4000;label.append(ta);const send=el("button","primary","Send reply");send.type="submit";form.append(label,send);root.append(form);
  const back=el("button","secondary","Back to support tickets");back.type="button";back.dataset.supportBack="true";root.append(back);show(root);
 }
 let awaitUserId=null;
 async function loadUser(){const {data:{session}}=await client.auth.getSession();awaitUserId=session?.user?.id||null;}
 modal.addEventListener("click",async e=>{
  const openButton=e.target.closest("[data-ticket-open]");if(openButton){await loadUser();detail(openButton.dataset.ticketOpen);return;}
  if(e.target.closest("[data-support-back]")){list();return;}
 });
 modal.addEventListener("submit",async e=>{
  if(e.target.id==="supportTicketForm"){e.preventDefault();const fd=new FormData(e.target),button=e.target.querySelector("button");button.disabled=true;const {data,error}=await client.rpc("create_support_ticket",{p_subject:String(fd.get("subject")).trim(),p_message:String(fd.get("message")).trim()});button.disabled=false;if(error){alert(error.message);return;}await list();return;}
  if(e.target.id==="supportReplyForm"){e.preventDefault();const fd=new FormData(e.target),button=e.target.querySelector("button");button.disabled=true;const {error}=await client.rpc("add_support_message",{p_ticket_id:e.target.dataset.ticketId,p_message:String(fd.get("message")).trim()});button.disabled=false;if(error){alert(error.message);return;}await loadUser();await detail(e.target.dataset.ticketId);}
 });
 window.GreenCartSupport={open};
 const supportButton=document.getElementById("authSupport");
 if(supportButton)supportButton.addEventListener("click",open);
 const footerLink=document.getElementById("supportLink");if(footerLink)footerLink.addEventListener("click",e=>{e.preventDefault();open();});
})();
