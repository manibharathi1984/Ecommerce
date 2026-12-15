/* GreenCart customer authentication — Phase 09.
 * Supabase Auth is authoritative when configured; the Phase 1 local demo remains
 * available only when public Supabase configuration is absent.
 */
(() => {
 const client=window.GreenCartCategories?.client;
 if(!client)return;
 const $=id=>document.getElementById(id);
 const escape=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 let mode="login";
 function show(html){if(typeof window.showModal==="function")window.showModal(html,"account");else{$("modalContent").innerHTML=html;$("modalBackdrop").classList.add("show");}}
 function renderAuth(){
  const title=mode==="login"?"Welcome back":mode==="signup"?"Create your account":mode==="recover"?"Reset your password":"Set a new password";
  let fields="";
  if(mode==="signup")fields+='<label>Full name<input name="full_name" required minlength="2" maxlength="100" autocomplete="name"></label>';
  if(mode==="signup")fields+='<label>Phone number (optional)<input name="phone" inputmode="numeric" pattern="[0-9]{10}" maxlength="10" autocomplete="tel"></label>';
  if(mode!=="newpassword")fields+='<label>Email address<input name="email" type="email" required autocomplete="email"></label>';
  if(mode==="login"||mode==="signup")fields+='<label>Password<input name="password" type="password" required minlength="8" autocomplete="'+(mode==="login"?"current-password":"new-password")+'"></label>';
  if(mode==="newpassword")fields+='<label>New password<input name="password" type="password" required minlength="8" autocomplete="new-password"></label>';
  const submit=mode==="login"?"Sign in":mode==="signup"?"Create account":mode==="recover"?"Send reset link":"Update password";
  show('<span class="eyebrow">MY GREENCART</span><h2>'+title+'</h2><form id="customerAuthForm" class="form-grid">'+fields+'<button class="primary" type="submit">'+submit+' →</button></form><p id="authMessage" class="muted" role="status"></p><div class="account-actions">'+(mode==="login"?'<button class="text-button" id="switchSignup">Create account</button><button class="text-button" id="switchRecover">Forgot password?</button>':mode==="signup"?'<button class="text-button" id="switchLogin">Already have an account? Sign in</button>':mode==="recover"?'<button class="text-button" id="switchLogin">Back to sign in</button>':'')+'</div>');
  $("customerAuthForm").addEventListener("submit",submitAuth);
  $("switchSignup")?.addEventListener("click",()=>{mode="signup";renderAuth()});
  $("switchLogin")?.addEventListener("click",()=>{mode="login";renderAuth()});
  $("switchRecover")?.addEventListener("click",()=>{mode="recover";renderAuth()});
 }
 function message(text,error=false){const el=$("authMessage");if(el){el.textContent=text;el.className=error?"error-text":"success-text";}}
 async function submitAuth(e){
  e.preventDefault();const fd=new FormData(e.target),email=String(fd.get("email")||"").trim(),password=String(fd.get("password")||"");
  const button=e.target.querySelector("button[type=submit]");button.disabled=true;
  try{
   if(mode==="signup"){
    const {data,error}=await client.auth.signUp({email,password,options:{data:{full_name:String(fd.get("full_name")||"").trim(),phone:String(fd.get("phone")||"").trim()}}});
    if(error)throw error;
    if(data.session){showAccount(data.session.user);return;}
    message("Account created. Check your email to confirm your address before signing in.");
   }else if(mode==="login"){
    const {data,error}=await client.auth.signInWithPassword({email,password});if(error)throw error;showAccount(data.user);
   }else if(mode==="recover"){
    const {error}=await client.auth.resetPasswordForEmail(email,{redirectTo:window.location.href.split("#")[0]});if(error)throw error;
    message("If an account exists for this email, a password reset link has been sent.");
   }else{
    const {error}=await client.auth.updateUser({password});if(error)throw error;
    mode="login";message("Password updated. Please sign in with your new password.");
    setTimeout(renderAuth,900);
   }
  }catch(error){message(error.message||"Authentication failed. Please try again.",true);}
  finally{if(button.isConnected)button.disabled=false;}
 }
 async function showAccount(user){
  const {data:profile,error}=await client.from("profiles").select("full_name,phone").eq("id",user.id).single();
  if(error){show('<p class="error-text">Could not load your profile: '+escape(error.message)+'</p>');return;}
  show('<span class="eyebrow">MY GREENCART</span><h2>Account settings</h2><p class="muted">'+escape(user.email||"")+'</p><form id="profileForm" class="form-grid"><label>Full name<input name="full_name" required minlength="2" maxlength="100" value="'+escape(profile.full_name||"")+'"></label><label>Phone number<input name="phone" inputmode="numeric" pattern="[0-9]{10}" maxlength="10" value="'+escape(profile.phone||"")+'" placeholder="10-digit mobile number"></label><button class="primary" type="submit">Save profile</button></form><p id="profileMessage" class="muted" role="status"></p><div class="account-actions"><button class="secondary" id="authOrders">My orders</button><button class="secondary" id="authSupport">Support</button><button class="secondary" id="authSignOut">Sign out</button></div>');
  $("profileForm").addEventListener("submit",async e=>{
   e.preventDefault();const fd=new FormData(e.target),full_name=String(fd.get("full_name")||"").trim(),phone=String(fd.get("phone")||"").trim();
   if(phone&&!/^\d{10}$/.test(phone)){$("profileMessage").textContent="Enter a valid 10-digit phone number.";return;}
   const button=e.target.querySelector("button[type=submit]");button.disabled=true;
   const {error}=await client.from("profiles").update({full_name,phone:phone||null}).eq("id",user.id);
   button.disabled=false;$("profileMessage").textContent=error?("Could not save profile: "+error.message):"Profile updated successfully.";
   $("profileMessage").className=error?"error-text":"success-text";
  });
  $("authOrders").addEventListener("click",()=>window.GreenCartOrders?.open());
  $("authSignOut").addEventListener("click",async()=>{const {error}=await client.auth.signOut();if(error){$("profileMessage").textContent=error.message;return;}mode="login";renderAuth();});
 }
 async function openAccount(){
  const {data:{session},error}=await client.auth.getSession();
  if(error){mode="login";renderAuth();return;}
  if(session)showAccount(session.user);else{mode="login";renderAuth();}
 }
 const accountButton=document.getElementById("accountBtn");
 if(accountButton)accountButton.onclick=()=>openAccount();
 client.auth.onAuthStateChange((event,session)=>{
  if(event==="PASSWORD_RECOVERY"){mode="newpassword";renderAuth();}
  if(event==="SIGNED_OUT"){mode="login";}
 });
 window.GreenCartAuth={open:openAccount,client};
})();
