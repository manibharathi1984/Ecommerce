/* GreenCart database-managed storefront content — Phase 19. */
(() => {
 const client=window.GreenCartCategories?.client;
 if(!client)return;
 const safeUrl=value=>{if(typeof value!=="string"||!value.trim())return "";try{const u=new URL(value,location.href);return ["https:","http:"].includes(u.protocol)?u.href:"";}catch{return "";}};
 const sectionRoot=document.getElementById("dynamicHomeSections");
 const bannerRoot=document.getElementById("dynamicStoreBanners");
 const node=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 function link(target,label){const url=safeUrl(target);if(!url)return null;const a=node("a","primary",label);a.href=url;return a;}
 async function loadBanners(){
  const {data,error}=await client.from("store_banners").select("*").eq("is_active",true).order("sort_order");
  if(error){console.warn("GreenCart banners:",error.message);return;}
  const now=Date.now(),active=(data||[]).filter(x=>(!x.starts_at||new Date(x.starts_at).getTime()<=now)&&(!x.ends_at||new Date(x.ends_at).getTime()>now));
  const hero=active.find(x=>x.placement==="home_hero");
  if(hero){
   const title=document.querySelector(".hero-copy h1"),subtitle=document.querySelector(".hero-copy p"),image=document.querySelector(".hero-photo img");
   if(title)title.textContent=hero.title;
   if(subtitle)subtitle.textContent=hero.subtitle||"Discover fresh picks at GreenCart.";
   if(image&&safeUrl(hero.image_url)){image.src=safeUrl(hero.image_url);image.alt=hero.title;}
   const shop=document.querySelector(".hero-copy>a.primary");if(shop&&hero.target_url&&safeUrl(hero.target_url))shop.href=safeUrl(hero.target_url);
  }
  bannerRoot.replaceChildren();
  active.filter(x=>x.placement==="home_promo"||x.placement==="category").forEach(b=>{
   const section=node("section","section promo"),copy=node("div",""),eyebrow=node("span","eyebrow",b.placement==="home_promo"?"GREENCart OFFER":"EXPLORE MORE"),title=node("h2","",b.title),desc=node("p","",b.subtitle||"");
   copy.append(eyebrow,title,desc);const a=link(b.target_url,"Explore offer →");if(a)copy.append(a);
   const img=node("img","");img.src=safeUrl(b.image_url);img.alt=b.title;section.append(copy,img);bannerRoot.append(section);
  });
 }
 async function loadSections(){
  const {data,error}=await client.from("home_sections").select("*").eq("is_active",true).order("sort_order");
  if(error){console.warn("GreenCart homepage sections:",error.message);return;}
  sectionRoot.replaceChildren();
  for(const section of data||[]){
   const config=section.configuration||{};
   if(section.section_type==="banner"){
    const wrap=node("section","section promo"),copy=node("div",""),eyebrow=node("span","eyebrow","GREENCart"),title=node("h2","",section.title),desc=node("p","",config.subtitle||"");
    copy.append(eyebrow,title,desc);const a=link(config.target_url,"Explore →");if(a)copy.append(a);
    const imageUrl=safeUrl(config.image_url);if(imageUrl){const img=node("img","");img.src=imageUrl;img.alt=section.title;wrap.append(copy,img);}else wrap.append(copy);
    sectionRoot.append(wrap);continue;
   }
   const wrap=node("section","section"),head=node("div","heading"),heading=node("div",""),eyebrow=node("span","eyebrow","GREENCART PICKS"),title=node("h2","",section.title);
   heading.append(eyebrow,title);head.append(heading);wrap.append(head);
   if(section.section_type==="category_list"){
    const {data:categories,error:categoryError}=await client.from("categories").select("id,name,slug,description").eq("is_active",true).order("sort_order");
    if(categoryError)continue;
    const chosen=Array.isArray(config.category_ids)&&config.category_ids.length?categories.filter(x=>config.category_ids.includes(x.id)):categories;
    const grid=node("div","category-grid");
    chosen.forEach(c=>{const b=node("button","category");b.type="button";b.dataset.category=c.name;b.append(node("span","", "🛍️"),node("b","",c.name),node("small","",c.description||"Explore products"));grid.append(b);});
    wrap.append(grid);
   }else{
    let query=client.from("products").select("id,name,description,image_url,price_paise,unit,stock_quantity,category_id,category:categories(name)").eq("is_active",true);
    if(Array.isArray(config.product_ids)&&config.product_ids.length)query=query.in("id",config.product_ids.slice(0,12));
    else query=query.order("created_at",{ascending:false}).limit(4);
    const {data:items,error:itemError}=await query;
    if(itemError)continue;
    const mapped=(items||[]).map(p=>({id:p.id,name:p.name,category:p.category?.name||"Uncategorised",price:Number(p.price_paise)/100,unit:p.unit,stock:p.stock_quantity,description:p.description||"",image:p.image_url||""}));
    window.GreenCartAddProducts?.(mapped);
    const grid=node("div","product-grid");
    mapped.forEach(p=>{
     const card=node("article","product-card"),media=node("div","product-image"),img=node("img","");img.src=safeUrl(p.image);img.alt=p.name;img.loading="lazy";
     const info=node("div","product-info"),tag=node("span","tag",p.category),name=node("h3",""),detail=node("button","product-link",p.name);detail.type="button";detail.dataset.detail=p.id;name.append(detail);
     const bottom=node("div","product-bottom"),price=node("span","price","₹"+p.price.toLocaleString("en-IN")),add=node("button","add","+");add.type="button";add.dataset.add=p.id;add.setAttribute("aria-label","Add "+p.name+" to cart");bottom.append(price,add);
     media.append(img);info.append(tag,name,bottom);card.append(media,info);grid.append(card);
    });
    wrap.append(grid);
   }
   sectionRoot.append(wrap);
  }
 }
 Promise.all([loadBanners(),loadSections()]).catch(error=>console.warn("GreenCart content:",error));
})();
