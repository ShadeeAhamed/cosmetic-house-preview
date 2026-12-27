(() => {
 "use strict";
 const products = Array.isArray(window.COSMETIC_HOUSE_CATALOG) ? window.COSMETIC_HOUSE_CATALOG : [];
 const imageFiles = new Set([
  "assets/products/beauty-of-joseon-glow-serum-propolis-niacinamide.jpg",
  "assets/products/beauty-of-joseon-relief-sun-rice-probiotics-spf50-pa.jpg",
  "assets/products/celimax-the-vita-a-retinol-shot-tightening-serum-30ml.jpg",
  "assets/products/cerave-moisturizing-cream-340g.jpg",
  "assets/products/cosrx-low-ph-good-morning-gel-cleanser.jpg",
  "assets/products/dove-renewing-glow-pink-clay-shower-gel-500-ml.jpg",
  "assets/products/eos-shea-better-body-lotion-pomegranate-raspberry-473ml.jpg",
  "assets/products/fino-premium-touch-penetrating-serum-hair-mask-hair-treatment-230g.jpg",
  "assets/products/la-roche-posay-anthelios-uvmune-400-invisible-fluid-spf50-non-perfumed.jpg",
  "assets/products/laneige-water-sleeping-mask-70ml.jpg",
  "assets/products/mac-m-a-c-sculpt-glow-duo-highlight-contour-palette.jpg",
  "assets/products/medicube-pdrn-pink-peptide-serum.jpg",
  "assets/products/ogx-quenching-coconut-curls-curl-defining-shampoo-conditioner.jpg",
  "assets/products/peptide-lip-tint-ribbon.jpg",
  "assets/products/skin1004-madagascar-centella-tone-brightening-capsule-ampoule.jpg",
  "assets/products/the-ordinary-hyaluronic-acid-2-b5.jpg",
  "assets/products/the-ordinary-niacinamide-10-zinc-1.jpg",
  "assets/products/torriden-dive-in-low-molecular-hyaluronic-acid-soothing-cream-100ml.jpg",
  "assets/products/tresemme-keratin-smooth-shampoo-conditioner-680ml.jpg"
 ]);
 const available = products.filter(p => p && p.slug && imageFiles.has(p.image) && Number(p.price)>0);
 const picks = {
  new:["torriden-dive-in-low-molecular-hyaluronic-acid-soothing-cream-100ml","rhodes-peptide-lip-tint-ribbon","fino-premium-touch-penetrating-serum-hair-mask-hair-treatment-230g","eos-shea-better-body-lotion-pomegranate-raspberry-473ml"],
  best:["laneige-water-sleeping-mask-70ml","medicube-pdrn-pink-peptide-serum","skin1004-madagascar-centella-tone-brightening-capsule-ampoule","beauty-of-joseon-glow-serum-propolis-niacinamide"],
  kbeauty:["beauty-of-joseon-relief-sun-rice-probiotics-spf50-pa","cosrx-low-ph-good-morning-gel-cleanser","skin1004-madagascar-centella-tone-brightening-capsule-ampoule","torriden-dive-in-low-molecular-hyaluronic-acid-soothing-cream-100ml"]
 };
 const format = n => "Rs. " + Number(n).toLocaleString("en-LK",{maximumFractionDigits:0}) + ".00";
 document.querySelectorAll("[data-home-collection]").forEach(track=>{
  const list=(picks[track.dataset.homeCollection]||[]).map(slug=>available.find(p=>p.slug===slug)).filter(Boolean);
  if(!list.length){track.innerHTML='<p>Collection updates coming soon.</p>';return;}
  track.replaceChildren(...list.map(p=>{
   const a=document.createElement("a");a.className="home-product-card";
   const category=encodeURIComponent(String(p.category||"").toLowerCase().replace(/\s+/g,"-"));
   a.href="products.html#category-"+category;
   const img=document.createElement("img");img.src=p.image;img.alt=p.name;img.loading="lazy";img.onerror=()=>{img.onerror=null;img.src="cosmetic-house-logo.jpeg";};
   const copy=document.createElement("span");copy.className="home-product-copy";
   const brand=document.createElement("span");brand.className="home-product-brand";brand.textContent=p.brand||"Cosmetic House";
   const name=document.createElement("span");name.className="home-product-name";name.textContent=p.name;
   const price=document.createElement("span");price.className="home-product-price";price.textContent=format(p.price);
   copy.append(brand,name,price);a.append(img,copy);return a;
  }));
 });
 document.querySelectorAll("[data-home-search]").forEach(el=>el.addEventListener("click",()=>{window.location.href="products.html";}));
})();