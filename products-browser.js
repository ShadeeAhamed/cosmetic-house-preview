(() => {
 "use strict";
 const items=Array.isArray(window.COSMETIC_HOUSE_CATALOG)?window.COSMETIC_HOUSE_CATALOG:[];
 const grid=document.getElementById("catalog-grid"),form=document.getElementById("catalog-search"),query=document.getElementById("catalog-query"),cats=document.getElementById("catalog-categories"),count=document.getElementById("catalog-count"),empty=document.getElementById("catalog-empty"),sort=document.getElementById("catalog-sort");
 if(!grid||!form||!query||!cats||!count||!empty||!sort)return;
 const params=new URLSearchParams(location.search);let activeCategory=params.get("category")||"All products";query.value=params.get("q")||"";
 const categoryAliases={"Skincare":"skincare","Hair care":"hair-care","Body care":"body-care","Sunscreen":"sunscreen","Cleansers":"cleansers","Serums":"serums","Moisturizers":"moisturizers","Makeup":"makeup","Korean beauty":"korean-beauty"};
 const koreanBrands=["Anua","Beauty of Joseon","COSRX","Medicube","Torriden","Round Lab","SKIN1004","Laneige","Innisfree","Some By Mi","AXIS-Y","Numbuzin","Celimax","Dr. Althea","TIRTIR","Biodance","K Secret","Mary & May"];
 const links=["All products","Best sellers","Skincare","Sunscreen","Cleansers","Serums","Moisturizers","Makeup","Hair care","Body care","Korean beauty"];
 const fallbackImages={"sunscreen":"assets/editorial/signature-model-glasses.webp","cleansers":"assets/products/cosrx-low-ph-good-morning-gel-cleanser.jpg","serums":"assets/products/the-ordinary-niacinamide-10-zinc-1.jpg","moisturizers":"assets/products/cerave-moisturizing-cream-340g.jpg","makeup":"assets/products/mac-m-a-c-sculpt-glow-duo-highlight-contour-palette.jpg","hair":"assets/products/fino-premium-touch-penetrating-serum-hair-mask-hair-treatment-230g.jpg","body":"assets/products/eos-shea-better-body-lotion-pomegranate-raspberry-473ml.jpg","default":"assets/products/beauty-of-joseon-glow-serum-propolis-niacinamide.jpg"};
 const norm=v=>String(v||"").toLowerCase().trim();
 const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 function fallbackFor(p){const s=norm([p.category,p.type,p.brand].join(" "));if(/sun|spf/.test(s))return fallbackImages.sunscreen;if(/clean|wash/.test(s))return fallbackImages.cleansers;if(/hair|shampoo|conditioner/.test(s))return fallbackImages.hair;if(/body|lotion|soap/.test(s))return fallbackImages.body;if(/makeup|lip|foundation|palette/.test(s))return fallbackImages.makeup;if(/moistur|cream|mask/.test(s))return fallbackImages.moisturizers;if(/serum|ampoule|toner/.test(s))return fallbackImages.serums;return fallbackImages.default;}
 function categoryMatch(p){
  if(activeCategory==="All products")return true;
  if(activeCategory==="Best sellers")return norm(p.category)==="best moving";
  const slug=categoryAliases[activeCategory];
  if(!slug)return [p.category,p.type].some(v=>norm(v)===norm(activeCategory));
  const text=norm([p.name,p.brand,p.category,p.type].join(" "));
  const category=norm(p.category),type=norm(p.type);
  const hair=category==="shampoos & hair"||/shampoo|conditioner|hair mask|hair oil|hair treatment/.test(text);
  const body=category==="body wash"||/body lotion|body wash|body scrub|body polish|body oil|body mist|bath salt/.test(text);
  const makeup=category==="makeup"||/lip tint|lipstick|lip balm|foundation|concealer|mascara|eyeliner|blush|contour|highlighter|makeup palette|eyeshadow/.test(text);
  if(slug==="korean-beauty")return koreanBrands.some(b=>norm(p.brand).includes(norm(b)));
  if(slug==="hair-care")return hair;
  if(slug==="body-care")return body;
  if(slug==="makeup")return makeup;
  if(slug==="sunscreen")return category==="sunscreen"||type==="sunscreen"||/spf|sunscreen|sun cream|sun serum|uvmune/.test(text);
  if(slug==="cleansers")return (!hair&&!body)&&(/cleanser|cleansing|face wash|facial wash|micellar water|cleansing foam/.test(text)||category==="face wash"||type==="cleanser");
  if(slug==="serums")return (!hair&&!body&&!makeup)&&(/serum|ampoule|essence/.test(text)||type==="serum");
  if(slug==="moisturizers")return (!hair&&!body&&!makeup)&&(/moistur|moisturiser|moisturizer|face cream|facial cream|sleeping mask|eye cream/.test(text)||category==="moisturizers"||type==="moisturiser");
  if(slug==="skincare")return (!hair&&!body&&!makeup)&&/(serum|ampoule|essence|toner|cleanser|face wash|facial|sunscreen|spf|moistur|cream|mask|retinol|niacinamide|eye care|peel|exfoliat)/.test(text);
  return false;
}
 function renderCategories(){cats.innerHTML=links.map(c=>'<a href="'+(c==="All products"?"products.html":"products.html?category="+encodeURIComponent(c))+'" '+(c===activeCategory?'aria-current="true"':'')+'>'+esc(c)+'</a>').join("");}
 function attachImageFallbacks(list){grid.querySelectorAll("img[data-product-image]").forEach((img,index)=>{img.addEventListener("error",()=>{const p=list[index],fallback=fallbackFor(p),url=new URL(fallback,location.href).href;if(img.dataset.fallbackApplied!=="true"&&img.src!==url){img.dataset.fallbackApplied="true";img.src=fallback;img.alt="Representative beauty image; exact product photo unavailable for "+(p.name||"this item");img.title="Representative beauty image; exact product photo is unavailable in this preview.";img.classList.add("catalog-image-fallback");}else if(!img.src.endsWith("/cosmetic-house-logo.jpeg")){img.src="cosmetic-house-logo.jpeg";img.alt="Cosmetic House logo";img.classList.add("catalog-image-fallback");}});if(img.complete&&img.naturalWidth===0)img.dispatchEvent(new Event("error"));});}
 function render(){
  const q=norm(query.value);
  let list=items.filter(p=>categoryMatch(p)&&(!q||[p.name,p.brand,p.category,p.type,p.description].some(v=>norm(v).includes(q))));
  if(sort.value==="name")list.sort((a,b)=>a.name.localeCompare(b.name));
  if(sort.value==="low")list.sort((a,b)=>(+a.price||0)-(+b.price||0));
  if(sort.value==="high")list.sort((a,b)=>(+b.price||0)-(+a.price||0));
  count.textContent=list.length+(list.length===1?" product":" products")+(activeCategory!=="All products"?" in "+activeCategory:"");
  grid.classList.toggle("is-single-result",list.length===1);
  grid.innerHTML=list.map(p=>{
   const slug=p.slug||norm(p.name).replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
   const href="products/"+encodeURIComponent(slug)+"/";
   const badge=norm(p.category)==="best moving"?"BEST SELLER":norm(p.type).includes("hair")?"HAIR CARE":norm(p.category).includes("new")?"JUST LANDED":"";
   return '<article class="catalog-card">'+
    '<a class="catalog-card-media" href="'+href+'" aria-label="View '+esc(p.name)+'">'+
     (badge?'<span class="catalog-card-badge">'+esc(badge)+'</span>':"")+
     '<img loading="lazy" src="'+esc(p.image||"cosmetic-house-logo.jpeg")+'" alt="'+esc(p.name)+'" data-product-image>'+
    '</a>'+
    '<div class="catalog-card-copy">'+
     '<span class="catalog-card-brand">'+esc(p.brand||"Cosmetic House")+'</span>'+
     '<a class="catalog-card-name" href="'+href+'">'+esc(p.name)+'</a>'+
     '<span class="catalog-card-price">Rs. '+(+p.price||0).toLocaleString("en-LK",{minimumFractionDigits:2,maximumFractionDigits:2})+'</span>'+
     '<a class="catalog-card-action" href="'+href+'" aria-label="View details for '+esc(p.name)+'" title="View product details">+</a>'+
    '</div></article>';
  }).join("");
  attachImageFallbacks(list);
  empty.hidden=list.length>0;
  grid.hidden=list.length===0;
 }
 renderCategories();render();
 form.addEventListener("submit",e=>{e.preventDefault();const url=new URL("products.html",location.href);if(query.value.trim())url.searchParams.set("q",query.value.trim());location.href=url.pathname+url.search;});
 sort.addEventListener("change",render);
 query.addEventListener("input",()=>{activeCategory="All products";renderCategories();render();});
 cats.addEventListener("click",e=>{const a=e.target.closest("a");if(!a)return;e.preventDefault();const url=new URL(a.href);if(query.value.trim())url.searchParams.set("q",query.value.trim());location.href=url.pathname+url.search;});
})();