const products = [
 {id:1,name:"Sculpted Ceramic Vase",category:"Home",price:1299,old:1599,rating:"4.9",badge:"BESTSELLER",image:"https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=700&q=85"},
 {id:2,name:"Everyday Carry Tote",category:"Lifestyle",price:899,old:null,rating:"4.8",badge:"JUST IN",image:"https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=700&q=85"},
 {id:3,name:"Quiet Hours Candle",category:"Home",price:749,old:null,rating:"4.9",badge:"",image:"https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=700&q=85"},
 {id:4,name:"Minimal Dial Watch",category:"Accessories",price:2499,old:2999,rating:"4.7",badge:"LIMITED",image:"https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=85"},
 {id:5,name:"Textured Table Set",category:"Home",price:1899,old:null,rating:"4.8",badge:"",image:"https://images.unsplash.com/photo-1603199506016-b9a594b593c0?auto=format&fit=crop&w=700&q=85"},
 {id:6,name:"Weekend Essential Pouch",category:"Lifestyle",price:699,old:null,rating:"4.6",badge:"",image:"https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=700&q=85"},
 {id:7,name:"Classic Everyday Shades",category:"Accessories",price:1199,old:1499,rating:"4.8",badge:"POPULAR",image:"https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=700&q=85"},
 {id:8,name:"Soft Form Cushion",category:"Home",price:999,old:null,rating:"4.9",badge:"",image:"https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=700&q=85"}
];
const money = n => new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(n);
let cart = JSON.parse(localStorage.getItem("oakory-cart")||"[]");
let wishlist = JSON.parse(localStorage.getItem("oakory-wishlist")||"[]");
let activeFilter = "All";
const grid = document.getElementById("productGrid");
const toastEl = document.getElementById("toast");
let toastTimer;
function toast(message){toastEl.textContent=message;toastEl.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toastEl.classList.remove("show"),2200)}
function save(){localStorage.setItem("oakory-cart",JSON.stringify(cart));localStorage.setItem("oakory-wishlist",JSON.stringify(wishlist));updateCounts()}
function updateCounts(){document.getElementById("cartCount").textContent=cart.reduce((n,x)=>n+x.qty,0);document.getElementById("wishCount").textContent=wishlist.length;document.getElementById("drawerCount").textContent=`(${cart.reduce((n,x)=>n+x.qty,0)})`}
function renderProducts(){
 let list=products.filter(p=>activeFilter==="All"||p.category===activeFilter);
 const sort=document.getElementById("sortSelect").value;
 if(sort==="low")list.sort((a,b)=>a.price-b.price);if(sort==="high")list.sort((a,b)=>b.price-a.price);if(sort==="name")list.sort((a,b)=>a.name.localeCompare(b.name));
 grid.innerHTML=list.map(p=>`<article class="product-card"><div class="product-image"><img src="${p.image}" alt="${p.name}" loading="lazy">${p.badge?`<span class="product-badge">${p.badge}</span>`:""}<button class="heart-btn ${wishlist.includes(p.id)?"active":""}" data-wish="${p.id}" aria-label="Save ${p.name}">${wishlist.includes(p.id)?"♥":"♡"}</button><button class="quick-add" data-add="${p.id}">Add to bag　＋</button></div><div class="product-info"><div class="product-category">${p.category}</div><h3 class="product-name">${p.name}</h3><div class="product-bottom"><div><span class="price">${money(p.price)}</span>${p.old?`<span class="old-price">${money(p.old)}</span>`:""}</div><span class="rating">★ ${p.rating}</span></div></div></article>`).join("");
}
function addToCart(id){const item=cart.find(x=>x.id===id);if(item)item.qty++;else cart.push({id,qty:1});save();renderCart();toast("Added to your bag")}
function toggleWish(id){wishlist.includes(id)?wishlist=wishlist.filter(x=>x!==id):wishlist.push(id);save();renderProducts();renderWishlist();toast(wishlist.includes(id)?"Saved to wishlist":"Removed from wishlist")}
function renderCart(){
 const el=document.getElementById("cartItems");
 if(!cart.length){el.innerHTML='<div class="empty-state">Your bag is taking a little break.<br>Find something you love and bring it home.</div>'}
 else el.innerHTML=cart.map(x=>{const p=products.find(p=>p.id===x.id);return `<div class="cart-row"><img src="${p.image}" alt=""><div><h4>${p.name}</h4><small>${p.category}</small><strong class="price">${money(p.price)}</strong><div class="qty"><button data-qty="${p.id}" data-delta="-1">−</button><span>${x.qty}</span><button data-qty="${p.id}" data-delta="1">＋</button></div></div><button class="remove-btn" data-remove="${p.id}">Remove</button></div>`}).join("");
 document.getElementById("subtotal").textContent=money(cart.reduce((n,x)=>n+products.find(p=>p.id===x.id).price*x.qty,0));updateCounts();
}
function renderWishlist(){const el=document.getElementById("wishlistItems");if(!wishlist.length){el.innerHTML='<div class="empty-state">Nothing saved just yet.<br>Tap the heart on a product to keep it here.</div>';return}el.innerHTML=wishlist.map(id=>{const p=products.find(p=>p.id===id);return `<div class="cart-row"><img src="${p.image}" alt=""><div><h4>${p.name}</h4><small>${p.category}</small><strong class="price">${money(p.price)}</strong><button class="remove-btn" data-wish="${p.id}">Remove</button></div><button class="remove-btn" data-add="${p.id}">Add +</button></div>`}).join("")}
function openDrawer(id){document.getElementById("overlay").classList.add("show");document.getElementById(id).classList.add("open")}
function closeDrawers(){document.getElementById("overlay").classList.remove("show");document.querySelectorAll(".drawer").forEach(d=>d.classList.remove("open"))}
document.addEventListener("click",e=>{
 const add=e.target.closest("[data-add]");if(add){addToCart(Number(add.dataset.add));return}
 const wish=e.target.closest("[data-wish]");if(wish){toggleWish(Number(wish.dataset.wish));return}
 const qty=e.target.closest("[data-qty]");if(qty){const id=Number(qty.dataset.qty),item=cart.find(x=>x.id===id);item.qty+=Number(qty.dataset.delta);if(item.qty<=0)cart=cart.filter(x=>x.id!==id);save();renderCart();return}
 const rem=e.target.closest("[data-remove]");if(rem){cart=cart.filter(x=>x.id!==Number(rem.dataset.remove));save();renderCart();return}
 if(e.target.closest("[data-close]")||e.target.id==="overlay")closeDrawers();
 const category=e.target.closest("[data-category]");if(category){setFilter(category.dataset.category);document.getElementById("shop").scrollIntoView({behavior:"smooth"})}
});
function setFilter(filter){activeFilter=filter;document.querySelectorAll(".filter-chip").forEach(b=>b.classList.toggle("active",b.dataset.filter===filter));renderProducts()}
document.getElementById("filters").addEventListener("click",e=>{const b=e.target.closest("[data-filter]");if(b)setFilter(b.dataset.filter)});
document.getElementById("sortSelect").addEventListener("change",renderProducts);
document.getElementById("cartOpen").addEventListener("click",()=>{renderCart();openDrawer("cartDrawer")});
document.getElementById("wishlistOpen").addEventListener("click",()=>{renderWishlist();openDrawer("wishlistDrawer")});
document.getElementById("overlay").addEventListener("click",closeDrawers);
document.getElementById("checkoutBtn").addEventListener("click",()=>{if(!cart.length){toast("Your bag is empty");return}toast("Checkout and payment gateway will be connected in the next phase.")});
document.getElementById("newsletterForm").addEventListener("submit",e=>{e.preventDefault();document.getElementById("newsletterMessage").textContent="Thank you — you're on the list!";e.target.reset()});
document.getElementById("menuToggle").addEventListener("click",()=>document.querySelector(".main-nav").classList.toggle("open"));
document.querySelectorAll(".main-nav a").forEach(a=>a.addEventListener("click",()=>document.querySelector(".main-nav").classList.remove("open")));
document.getElementById("searchToggle").addEventListener("click",()=>{const term=prompt("What are you looking for?");if(term){const found=products.filter(p=>p.name.toLowerCase().includes(term.toLowerCase())||p.category.toLowerCase().includes(term.toLowerCase()));grid.innerHTML=found.length?found.map(p=>`<article class="product-card"><div class="product-image"><img src="${p.image}" alt="${p.name}"><button class="quick-add" data-add="${p.id}">Add to bag　＋</button></div><div class="product-info"><div class="product-category">${p.category}</div><h3 class="product-name">${p.name}</h3><span class="price">${money(p.price)}</span></div></article>`).join(""):'<p>No products found. Try another search.</p>';document.getElementById("shop").scrollIntoView({behavior:"smooth"})}});
updateCounts();renderProducts();renderCart();