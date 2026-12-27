(() => {
 "use strict";
 const products = Array.isArray(window.COSMETIC_HOUSE_CATALOG) ? window.COSMETIC_HOUSE_CATALOG : [];
 const imageFiles = new Set(["beauty-of-joseon-glow-serum-propolis-niacinamide.jpg","beauty-of-joseon-relief-sun-rice-probiotics-spf50-pa.jpg","celimax-the-vita-a-retinol-shot-tightening-serum-30ml.jpg","cerave-moisturizing-cream-340g.jpg","cosrx-low-ph-good-morning-gel-cleanser.jpg","dove-renewing-glow-pink-clay-shower-gel-500-ml.jpg","eos-shea-better-body-lotion-pomegranate-raspberry-473ml.jpg","fino-premium-touch-penetrating-serum-hair-mask-hair-treatment-230g.jpg","la-roche-posay-anthelios-uvmune-400-invisible-fluid-spf50-non-perfumed.jpg","laneige-water-sleeping-mask-70ml.jpg","mac-m-a-c-sculpt-glow-duo-highlight-contour-palette.jpg","medicube-pdrn-pink-peptide-serum.jpg","ogx-quenching-coconut-curls-curl-defining-shampoo-conditioner.jpg","peptide-lip-tint-ribbon.jpg","skin1004-madagascar-centella-tone-brightening-capsule-ampoule.jpg","the-ordinary-hyaluronic-acid-2-b5.jpg","the-ordinary-niacinamide-10-zinc-1.jpg","torriden-dive-in-low-molecular-hyaluronic-acid-soothing-cream-100ml.jpg","tresemme-keratin-smooth-shampoo-conditioner-680ml.jpg"]);
 const available = products.filter(p => p && p.slug && typeof p.image === "string" && p.image.startsWith("assets/products/") && imageFiles.has(p.image.split("/").pop()) && Number(p.price)>0);
 const picks = {
  new:["torriden-dive-in-low-molecular-hyaluronic-acid-soothing-cream-100ml","fino-premium-touch-penetrating-serum-hair-mask-hair-treatment-230g","mac-m-a-c-sculpt-glow-duo-highlight-contour-palette","eos-shea-better-body-lotion-pomegranate-raspberry-473ml"],
  best:["laneige-water-sleeping-mask-70ml","skin1004-madagascar-centella-tone-brightening-capsule-ampoule","medicube-pdrn-pink-peptide-serum","beauty-of-joseon-glow-serum-propolis-niacinamide"],
  kbeauty:["beauty-of-joseon-relief-sun-rice-probiotics-spf50-pa","beauty-of-joseon-glow-serum-propolis-niacinamide","cosrx-low-ph-good-morning-gel-cleanser","skin1004-madagascar-centella-tone-brightening-capsule-ampoule"]
 };
 const format = n => "Rs. " + Number(n).toLocaleString("en-LK",{maximumFractionDigits:0}) + ".00";
 document.querySelectorAll("[data-home-collection]").forEach(track=>{
  const list=(picks[track.dataset.homeCollection]||[]).map(slug=>available.find(p=>p.slug===slug)).filter(Boolean);
  if(!list.length){track.innerHTML='<p>Collection updates coming soon.</p>';return;}
  track.replaceChildren(...list.map(p=>{
   const a=document.createElement("a");a.className="home-product-card";
   const category=encodeURIComponent(String(p.category||"").toLowerCase().replace(/\s+/g,"-"));
   a.href="products.html?q="+encodeURIComponent(p.name);
   const img=document.createElement("img");img.src=p.image;img.alt=p.name;img.loading="lazy";img.onerror=()=>{img.onerror=null;img.src="cosmetic-house-logo.jpeg";img.alt=p.name+" image unavailable";img.classList.add("image-unavailable");};
   const copy=document.createElement("span");copy.className="home-product-copy";
   const brand=document.createElement("span");brand.className="home-product-brand";brand.textContent=p.brand||"Cosmetic House";
   const name=document.createElement("span");name.className="home-product-name";name.textContent=p.name;
   const price=document.createElement("span");price.className="home-product-price";price.textContent=format(p.price);
   copy.append(brand,name,price);a.append(img,copy);return a;
  }));
 });
 document.querySelectorAll("[data-home-search]").forEach(el=>el.addEventListener("click",()=>{window.location.href="products.html";}));
})();