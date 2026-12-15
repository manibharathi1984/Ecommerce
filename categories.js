/* GreenCart dynamic category catalogue — Phase 05.
 * Uses public reads and admin writes protected by Supabase RLS.
 * The storefront remains usable in demo mode until public credentials are configured.
 */
(() => {
  const cfg = window.GREENCART_SUPABASE_CONFIG || {};
  const ready = Boolean(cfg.url && cfg.publishableKey && window.supabase?.createClient);
  const client = ready ? window.supabase.createClient(cfg.url, cfg.publishableKey) : null;
  const emoji = {fruits:"🍎",vegetables:"🥦",dairy:"🥛",pantry:"🥜",snacks:"🥑"};
  const iconFor = (slug) => emoji[slug] || "🛍️";
  const fallback = [
    {name:"Fruits",slug:"fruits",description:"Fresh & juicy"},
    {name:"Vegetables",slug:"vegetables",description:"Farm picked"},
    {name:"Dairy",slug:"dairy",description:"Daily essentials"},
    {name:"Pantry",slug:"pantry",description:"Kitchen staples"},
    {name:"Snacks",slug:"snacks",description:"Feel-good bites"}
  ];

  function makeButton(label, className, attr, value) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.textContent = label;
    button.setAttribute(attr, value);
    return button;
  }
  function paint(categories) {
    const active = categories.filter(c => c.is_active !== false);
    const tiles = document.getElementById("categoryGrid");
    const filters = document.getElementById("filters");
    const select = document.getElementById("categorySelect");
    if (!tiles || !filters || !select) return;
    tiles.replaceChildren();
    filters.replaceChildren();
    filters.append(makeButton("All","active","data-filter","All"));
    active.forEach(c => {
      const slug = c.slug || c.name.toLowerCase().replace(/[^a-z0-9]+/g,"-");
      const tile = document.createElement("button");
      tile.type = "button"; tile.className = "category";
      tile.setAttribute("data-category", c.name);
      const icon = document.createElement("span"); icon.textContent = iconFor(slug);
      const name = document.createElement("b"); name.textContent = c.name;
      const desc = document.createElement("small"); desc.textContent = c.description || "Explore products";
      tile.append(icon,name,desc); tiles.append(tile);
      filters.append(makeButton(c.name,"","data-filter",c.name));
    });
    select.replaceChildren();
    const all = document.createElement("option"); all.value = "All"; all.textContent = "All categories"; select.append(all);
    active.forEach(c => { const o=document.createElement("option"); o.value=c.name; o.textContent=c.name; select.append(o); });
  }
  async function load() {
    if (!client) { paint(fallback); return; }
    const {data,error} = await client.from("categories")
      .select("id,name,slug,description,image_url,sort_order,is_active")
      .eq("is_active",true).order("sort_order").order("name");
    if (error) {
      console.error("GreenCart categories:",error.message);
      paint(fallback);
      return;
    }
    paint(data || []);
  }
  window.GreenCartSupabase = client;
  window.GreenCartCategories = { client, reload: load };
  load();
})();
