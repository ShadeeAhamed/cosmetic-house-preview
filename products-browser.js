(() => {
 const items = Array.isArray(window.COSMETIC_HOUSE_CATALOG) ? window.COSMETIC_HOUSE_CATALOG : [];
 const grid=document.getElementById("catalog-grid"), search=document.getElementById("catalog-search"), query=document.getElementById("catalog-query"), cats=document.getElementById("catalog-categories"), count=document.getElementById("catalog-count"), empty=document.getElementById("catalog-empty"), sort=document.getElementById("catalog-sort");
 const params=new URLSearchParams(location.search);
 let activeCategory=params.get("category")||"All products";
 let activeQuery=params.get("q")||"";
 query.value=activeQuery;
 const categoryAliases={"Skincare":["Skincare","Cleansers","Serums","Moisturizers","Toners","Masks"],"Korean beauty":["Korean Beauty","Best Moving"],"Hair care":["Shampoos & Hair","Hair Care"],"Body care":["Body Care","Body Wash"],"Sunscreen":["Sunscreen","SPF & Sun Care"],"Best sellers":["Best Moving"]};
 const categoryLinks=["All products","Best sellers","Skincare","Sunscreen","Cleansers","Serums","Moisturizers","Makeup","Hair care","Body care","Korean beauty"];
 function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
 function norm(v){return String(v||"").toLowerCase().trim();}
 function matchesCategory(p){if(activeCategory==="All products")return true;const allowed=categoryAliases[activeCategory];if(allowed)return [p.category,p.type].some(x=>allowed.some(a=>norm(x)===norm(a)));return [p.category,p.type].some(x=>norm(x)===norm(activeCategory));}
 function renderCats(){cats.innerHTML=categoryLinks.map(c=>'<a href="'+(c==="All products"?"products.html":"products.html?category="+encodeURIComponent(c))+'" '+(c===activeCategory?'aria-current="true"':'')+'>'+esc(c)+'</a>').join("");}
 function render(){const q=norm(query.value);let list=items.filter(p=>matchesCategory(p)&&(!q||[p.name,p.brand,p.category,p.type,p.description].some(x=>norm(x).includes(q))));
 const mode=sort.value;if(mode==="name")list.sort((a,b)=>a.name.localeCompare(b.name));if(mode==="low")list.sort((a,b)=>(Number(a.price)||0)-(Number(b.price)||0));if(mode==="high")list.sort((a,b)=>(Number(b.price)||0)-(Number(a.price)||0));
 count.textContent=list.length+" products"+(activeCategory!=="All products"?" in "+activeCategory:"");
 grid.innerHTML=list.map(p=>'<a class="catalog-card" href="products/'+encodeURIComponent(p.slug)+'.html"><img loading="lazy" src="'+esc(p.image||"cosmetic-house-logo.jpeg")+'" alt="'+esc(p.name)+'"><div class="catalog-card-copy"><span class="catalog-card-brand">'+esc(p.brand||"Cosmetic House")+'</span><span class="catalog-card-name">'+esc(p.name)+'</span><span class="catalog-card-price">Rs. '+(Number(p.price)||0).toLocaleString("en-LK",{minimumFractionDigits:2,maximumFractionDigits:2})+'</span></div></a>').join("");
 empty.hidden=list.length!==0;grid.hidden=list.length===0;
 }
 renderCats();render();
 search.addEventListener("submit",e=>{e.preventDefault();const q=query.value.trim();const url=new URL(location.href);url.searchParams.set("q",q);if(!q)url.searchParams.delete("q");url.searchParams.delete("category");location.href=url.pathname+url.search;});
 sort.addEventListener("change",render);
 query.addEventListener("input",()=>{activeCategory="All products";renderCats();render();});
 cats.addEventListener("click",e=>{const a=e.target.closest("a");if(!a)return;e.preventDefault();const href=new URL(a.href);location.href=href.pathname+href.search+(query.value.trim()?"&q="+encodeURIComponent(query.value.trim()):"");});
})();