(() => {
 "use strict";
 const products = Array.isArray(window.COSMETIC_HOUSE_CATALOG) ? window.COSMETIC_HOUSE_CATALOG : [];
 const imageFiles = null;
 const available = products.filter(p => p && p.slug && typeof p.image === "string" && p.image.startsWith("assets/products/") && Number(p.price)>0);
 const koreanBrands=["Anua","Beauty of Joseon","COSRX","Medicube","Torriden","Round Lab","SKIN1004","Laneige","Innisfree","Some By Mi","AXIS-Y","Numbuzin","Celimax","Dr. Althea","TIRTIR","Biodance","K Secret","Mary & May"];
 const picks = {
  new:available.slice(0,4).map(p=>p.slug),
  best:available.filter(p=>p.category==="Best Moving").slice(0,4).map(p=>p.slug),
  kbeauty:available.filter(p=>koreanBrands.some(b=>String(p.brand||"").toLowerCase().includes(b.toLowerCase()))).slice(0,4).map(p=>p.slug)
 };
 const format = n => "Rs. " + Number(n).toLocaleString("en-LK",{maximumFractionDigits:0}) + ".00";
 document.querySelectorAll("[data-home-collection]").forEach(track=>{
  const list=(picks[track.dataset.homeCollection]||[]).map(slug=>available.find(p=>p.slug===slug)).filter(Boolean);
  if(!list.length){track.innerHTML='<p>Collection updates coming soon.</p>';return;}
  track.replaceChildren(...list.map(p=>{
   const a=document.createElement("a");a.className="home-product-card";
   const category=encodeURIComponent(String(p.category||"").toLowerCase().replace(/\s+/g,"-"));
   a.href="products.html?q="+encodeURIComponent(p.name);
   const img=document.createElement("img");img.src=p.image;img.alt=p.name;img.loading="lazy";img.onerror=()=>{img.onerror=null;img.removeAttribute("src");img.alt=p.name+" image unavailable";img.classList.add("image-unavailable");};
   const copy=document.createElement("span");copy.className="home-product-copy";
   const brand=document.createElement("span");brand.className="home-product-brand";brand.textContent=p.brand||"Cosmetic House";
   const name=document.createElement("span");name.className="home-product-name";name.textContent=p.name;
   const price=document.createElement("span");price.className="home-product-price";price.textContent=format(p.price);
   copy.append(brand,name,price);a.append(img,copy);return a;
  }));
 });
 document.querySelectorAll("[data-home-search]").forEach(el=>el.addEventListener("click",()=>{window.location.href="products.html";}));
})();