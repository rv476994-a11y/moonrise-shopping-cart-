const products = [
  {id:"01",name:"Sunday Journal",price:549,category:"Desk",description:"For thoughts worth keeping.",emoji:"📓",tag:"BESTSELLER",bg:"#f4d8c9",label:"PAPER GOODS"},
  {id:"02",name:"Cloud Mug",price:699,category:"Lifestyle",description:"Your slow-morning companion.",emoji:"☕",tag:"COZY PICK",bg:"#d9e7dc",label:"SLOW LIVING"},
  {id:"03",name:"Little Bloom Clip",price:299,category:"Accessories",description:"A tiny pop of happy.",emoji:"🌼",tag:"JUST IN",bg:"#f5e7a9",label:"DAILY DETAILS"},
  {id:"04",name:"Desk Buddy Lamp",price:1299,category:"Desk",description:"A warm glow for late ideas.",emoji:"💡",tag:"MOONRISE FAVE",bg:"#dcd4ff",label:"DESK LIFE"},
  {id:"05",name:"Weekend Tote",price:899,category:"Accessories",description:"Room for plans and surprises.",emoji:"👜",tag:"EASY EVERYDAY",bg:"#e7d6bb",label:"ON THE GO"},
  {id:"06",name:"Daydream Candle",price:749,category:"Lifestyle",description:"A little pause in a busy day.",emoji:"🕯️",tag:"SOFT MOMENTS",bg:"#f0d6df",label:"HOME RITUALS"}
];

const money = value => value.toLocaleString("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0});
const grid = document.querySelector("#product-grid");
const cartBody = document.querySelector("#cart-items");
const cart = JSON.parse(localStorage.getItem("moonrise-cart") || "{}");
let activeCategory = "All";
let toastTimer;

function renderProducts(){
  const shown = products.filter(p => activeCategory === "All" || p.category === activeCategory);
  document.querySelector("#result-count").textContent = `${String(shown.length).padStart(2,"0")} FINDS`;
  grid.innerHTML = shown.map(p => `
    <article class="product-card">
      <div class="product-art" style="background:${p.bg}">
        <span class="product-tag">${p.tag}</span><span class="emoji">${p.emoji}</span><span class="art-label">${p.label}</span>
      </div>
      <div class="product-info"><div><h3>${p.name}</h3><p>${p.description}</p></div><span class="product-price">${money(p.price)}</span></div>
      <button class="add-btn" data-id="${p.id}">Add to bag <span>＋</span></button>
    </article>`).join("");
}
function saveCart(){localStorage.setItem("moonrise-cart",JSON.stringify(cart));}
function addToCart(id){cart[id]=(cart[id]||0)+1;saveCart();renderCart();showToast(`${products.find(p=>p.id===id).name} added to your bag ✳`);}
function changeQuantity(id,delta){if(!cart[id])return;cart[id]+=delta;if(cart[id]<=0)delete cart[id];saveCart();renderCart();}
function removeItem(id){delete cart[id];saveCart();renderCart();showToast("Item removed from your bag.");}
function getCartItems(){return Object.entries(cart).map(([id,qty])=>({product:products.find(p=>p.id===id),qty})).filter(x=>x.product);}
function renderCart(){
  const items=getCartItems(), count=items.reduce((sum,item)=>sum+item.qty,0);
  const subtotal=items.reduce((sum,item)=>sum+item.product.price*item.qty,0);
  const delivery=subtotal===0||subtotal>=2000?0:99, total=subtotal+delivery;
  document.querySelector("#header-count").textContent=count;
  document.querySelector("#bag-count").textContent=`${count} ${count===1?"ITEM":"ITEMS"}`;
  document.querySelector("#subtotal").textContent=money(subtotal);
  document.querySelector("#delivery").textContent=delivery===0?(subtotal===0?"₹0":"FREE"):money(delivery);
  document.querySelector("#grand-total").textContent=money(total);
  document.querySelector("#delivery-note").textContent=subtotal===0?"Add something lovely to see your delivery estimate.":delivery===0?"Lovely! Your delivery is on us.":"Add "+money(2000-subtotal)+" more for free delivery.";
  document.querySelector("#checkout-btn").disabled=count===0;
  document.querySelector("#empty-cart").style.display=count===0?"block":"none";
  document.querySelector(".cart-table").style.display=count===0?"none":"table";
  cartBody.innerHTML=items.map(({product:p,qty})=>`
    <tr><td><div class="cart-product"><div class="mini-art" style="background:${p.bg}">${p.emoji}</div><div><strong>${p.name}</strong><small>${p.category}</small></div></div></td>
    <td>${money(p.price)}</td><td><div class="qty-control"><button data-action="minus" data-id="${p.id}" aria-label="Decrease quantity">−</button><span>${qty}</span><button data-action="plus" data-id="${p.id}" aria-label="Increase quantity">+</button></div></td>
    <td><strong>${money(p.price*qty)}</strong></td><td><button class="remove-btn" data-action="remove" data-id="${p.id}" aria-label="Remove ${p.name}">×</button></td></tr>`).join("");
}
function showToast(message){const toast=document.querySelector("#toast");toast.textContent=message;toast.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),2200);}
document.querySelector("#filters").addEventListener("click",e=>{const btn=e.target.closest("[data-category]");if(!btn)return;activeCategory=btn.dataset.category;document.querySelectorAll(".filter").forEach(b=>b.classList.toggle("active",b===btn));renderProducts();});
grid.addEventListener("click",e=>{const btn=e.target.closest("[data-id]");if(btn)addToCart(btn.dataset.id);});
cartBody.addEventListener("click",e=>{const btn=e.target.closest("[data-action]");if(!btn)return;const {id,action}=btn.dataset;if(action==="plus")changeQuantity(id,1);if(action==="minus")changeQuantity(id,-1);if(action==="remove")removeItem(id);});
document.querySelector("#checkout-btn").addEventListener("click",()=>{
  const items=getCartItems(),subtotal=items.reduce((s,x)=>s+x.product.price*x.qty,0),delivery=subtotal>=2000?0:99;
  document.querySelector("#dialog-items").innerHTML=items.map(({product,qty})=>`<div class="dialog-item"><span>${product.name} × ${qty}</span><strong>${money(product.price*qty)}</strong></div>`).join("")+`<div class="dialog-item"><span>Delivery</span><strong>${delivery===0?"FREE":money(delivery)}</strong></div>`;
  document.querySelector("#dialog-total").textContent=money(subtotal+delivery);
  document.querySelector("#checkout-dialog").showModal();
});
document.querySelector("#done-btn").addEventListener("click",()=>document.querySelector("#checkout-dialog").close());
renderProducts();renderCart();
