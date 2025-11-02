
async function loadProducts(){ const r=await fetch('products.sample.json',{cache:'no-store'}); return r.json(); }
function qs(s,el=document){return el.querySelector(s)}
window.addEventListener('DOMContentLoaded', async ()=>{
  const grid = qs('#home-grid');
  if(grid){
    const products = await loadProducts();
    grid.innerHTML = products.map(p=>`
      <a class="card" href="product.html?pid=${p.id}" title="${p.seo?.title||p.name}">
        <img src="${p.images[0]}" alt="${p.name} ${p.brand} Top Quality">
        <div class="p">
          <div class="kicker">${p.brand}</div>
          <div class="name">${p.name}</div>
          <div class="meta">${p.price}</div>
        </div>
      </a>`).join('');
  }

  const catGrid = qs('#catalog-grid');
  if(catGrid){
    const products = await loadProducts();
    const search = qs('#search');
    const filter = qs('#filter');
    const brands = [...new Set(products.map(p=>p.brand))];
    filter.innerHTML = ['ทั้งหมด', ...brands].map(b=>`<button class="chip" data-b="${b}">${b}</button>`).join('');
    function render(list){
      catGrid.innerHTML = list.map(p=>`
        <a class="card" href="product.html?pid=${p.id}">
          <img src="${p.images[0]}" alt="${p.name} ${p.brand}">
          <div class="p">
            <div class="kicker">${p.brand}</div>
            <div class="name">${p.name}</div>
            <div class="meta">${p.price}</div>
          </div>
        </a>`).join('');
    }
    let list = products.slice(); render(list);
    search?.addEventListener('input', e=>{
      const q=e.target.value.toLowerCase();
      render(products.filter(p=>(p.name+p.brand).toLowerCase().includes(q)));
    });
    filter?.addEventListener('click', e=>{
      const b=e.target.dataset.b; if(!b) return;
      if(b==='ทั้งหมด') render(products); else render(products.filter(p=>p.brand===b));
    });
  }

  const wrap = qs('#product-wrap');
  if(wrap){
    const products = await loadProducts();
    const pid = new URLSearchParams(location.search).get('pid');
    const p = products.find(x=>x.id===pid);
    if(!p){ wrap.innerHTML='<p>ไม่พบสินค้า</p>'; return; }
    document.title = (p.seo?.title || p.name) + '';
    wrap.innerHTML = `
      <div class="product-hero"><img src="${p.images[0]}" alt="${p.name} ${p.brand}"></div>
      <div class="product-info">
        <div class="kicker">${p.brand}</div>
        <h1>${p.name}</h1>
        <div class="price">${p.price}</div>
        <p>${p.status||''}</p>
        <div class="cta" style="display:flex;gap:10px;margin:12px 0;flex-wrap:wrap">
          <a class="btn btn-primary" href="${EBN_CONFIG.lineOA}" target="_blank">แชทสั่งซื้อใน LINE OA</a>
          <a class="btn btn-outline" href="${EBN_CONFIG.instagram}" target="_blank">ดูรีวิวใน Instagram</a>
        </div>
        <div class="meta" style="color:#6b7280;font-size:14px">* หมวย QC เองทุกใบ • ส่งด่วน กทม. 1 ชม. • Top Quality</div>
      </div>`;
    // JSON-LD
    const ld = {
      "@context":"https://schema.org",
      "@type":"Product",
      "name": p.name, "brand": p.brand, "image": (p.images||[]),
      "description": p.seo?.description || p.name,
      "offers": {"@type":"Offer","priceCurrency":"THB","availability":"https://schema.org/InStock"}
    };
    const tag = document.createElement('script'); tag.type='application/ld+json'; tag.textContent=JSON.stringify(ld);
    document.head.appendChild(tag);
  }
});
