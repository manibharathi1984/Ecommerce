/* GreenCart customer address book — Phase 13.
 * Customer address rows are private and governed by addresses RLS policies.
 */
(() => {
 const client=window.GreenCartAuth?.client||window.GreenCartCategories?.client;
 if(!client||!window.GreenCartSetAddresses||!window.GreenCartGetAddresses)return;
 let userId=null,busy=false,generation=0;
 const toRow=(a,owner)=>({user_id:owner,recipient_name:String(a.name||"").trim(),phone:String(a.phone||"").trim(),address_line:String(a.line||"").trim(),city:String(a.city||"").trim(),state:String(a.state||"").trim(),postal_code:String(a.pin||"").trim(),is_default:Boolean(a.is_default)});
 const fromRow=a=>({id:a.id,name:a.recipient_name,phone:a.phone,line:a.address_line,city:a.city,state:a.state,pin:a.postal_code,is_default:a.is_default});
 async function load(){
  if(!userId)return;
  const {data,error}=await client.from("addresses").select("id,recipient_name,phone,address_line,city,state,postal_code,is_default").eq("user_id",userId).order("is_default",{ascending:false}).order("created_at");
  if(error)throw error;window.GreenCartSetAddresses((data||[]).map(fromRow));
 }
 async function add(address){
  if(!userId)return;
  if(!/^[0-9]{6}$/.test(String(address.pin||""))||!/^[0-9]{10}$/.test(String(address.phone||""))){throw new Error("Enter a valid 6-digit PIN code and 10-digit phone number.");}
  const {data,error}=await client.from("addresses").insert(toRow(address,userId)).select("id").single();
  if(error)throw error;await load();return data.id;
 }
 async function remove(address){
  if(!userId||!address?.id)return;
  const {error}=await client.from("addresses").delete().eq("id",address.id).eq("user_id",userId);
  if(error)console.error("GreenCart address delete:",error);else await load();
 }
 async function setDefault(address){
  if(!userId||!address?.id)return;
  const {error:clearError}=await client.from("addresses").update({is_default:false}).eq("user_id",userId);
  if(clearError){console.error("GreenCart default address:",clearError);return;}
  const {error}=await client.from("addresses").update({is_default:true}).eq("id",address.id).eq("user_id",userId);
  if(error)console.error("GreenCart default address:",error);else await load();
 }
 async function hydrate(session){
  const next=session?.user?.id||null;
  if(!next){if(userId){userId=null;generation++;window.GreenCartSetAddresses([]);}return;}
  if(userId===next||busy)return;
  const token=++generation;userId=next;busy=true;
  try{
   const {data:existing,error:existingError}=await client.from("addresses").select("recipient_name,phone,address_line,city,state,postal_code,is_default").eq("user_id",next);
   if(existingError)throw existingError;
   const signature=a=>[a.recipient_name,a.phone,a.address_line,a.city,a.state,a.postal_code].map(v=>String(v||"").trim().toLowerCase()).join("|");
   const known=new Set((existing||[]).map(signature));
   const guest=window.GreenCartGetAddresses().filter(a=>!a.id&&/^[0-9]{6}$/.test(String(a.pin||""))&&/^[0-9]{10}$/.test(String(a.phone||"")));
   let hasDefault=(existing||[]).some(a=>a.is_default);
   const rows=[];
   for(const a of guest){const row=toRow(a,next);if(known.has(signature(row)))continue;row.is_default=!hasDefault&&Boolean(a.is_default);if(row.is_default)hasDefault=true;rows.push(row);}
   if(rows.length){const {error}=await client.from("addresses").insert(rows);if(error)throw error;}
   if(token===generation)await load();
  }catch(error){console.error("GreenCart address restore:",error);}
  finally{busy=false;}
 }
 async function start(){const {data:{session},error}=await client.auth.getSession();if(error){console.error(error);return;}await hydrate(session);}
 client.auth.onAuthStateChange((event,session)=>{
  if(event==="SIGNED_OUT"){generation++;userId=null;window.GreenCartSetAddresses([]);return;}
  if(session)setTimeout(()=>hydrate(session),0);
 });
 window.GreenCartAddressSync={add:async a=>{try{return await add(a)}catch(e){console.error("GreenCart address save:",e);throw e;}},remove,setDefault,refresh:start};
 start();
})();
