(() => {
  const asset = "../Recursos/SK_assets_clickson/";
  const icon = (name) => `${asset}iconos/${name}.svg`;
  const photos = "../Fotos/Foto Cuadrada DIDI/";
  const productPhotos = `${asset}productos/`;
  const CATALOG_MASCOT_SOURCE = "../Recursos/Recursos Externos SK/Personaje/Stickers/12-B.png";
  const CART_MASCOT_SOURCE = "../Recursos/SK_assets_clickson/mascota/chef-principal.png";
  const CART_KEY = "super-kitchen-order-v1";
  const products = [
    {id:"teriyaki",category:"Especialidades",name:"Teriyaki",description:"Salteado de cebolla, morrón, calabaza, zanahoria y brócoli. Bañado en salsa teriyaki, acompañado con arroz.",image:photos+"Teriyaki de pollo.png",choices:[{label:"Proteína",options:[["Pollo",139],["Res",164]]}],allowAddOns:true},
    {id:"pechuga",category:"Especialidades",name:"Pechuga Grill",description:"Pollo con vegetales salteados (zanahoria, brócoli, calabaza, cebolla blanca y morrón) y salsa roja, acompañado de arroz.",image:photos+"Pechuga Grill.png",choices:[],price:139,allowAddOns:true},
    {id:"pasta-teriyaki",category:"Especialidades",name:"Pasta Teriyaki",description:"Spaghetti con verduras salteadas (zanahoria, brócoli, calabaza, cebolla blanca y morrón), servido con ensalada fresca.",image:photos+"Pasta teriyaki de Res.png",choices:[{label:"Proteína",options:[["Pollo",139],["Res",164]]}],allowAddOns:true},
    {id:"pasta-chipotle",category:"Especialidades",name:"Pasta Chipotle",description:"Spaghetti con verduras salteadas (zanahoria, brócoli, calabaza, cebolla blanca y morrón), servido con ensalada fresca.",image:photos+"Pasta Chipotle de Pollo.png",choices:[{label:"Proteína",options:[["Pollo",139],["Res",164]]}],allowAddOns:true},
    {id:"pasta-verde",category:"Especialidades",name:"Pasta Verde",description:"Spaghetti con verduras salteadas (zanahoria, brócoli, calabaza, cebolla blanca y morrón), servido con ensalada fresca.",image:photos+"Pasta Verde de Pollo.png",choices:[{label:"Proteína",options:[["Pollo",139],["Res",164]]}],allowAddOns:true},
    {id:"papas",category:"Especialidades",name:"Pollo con papas",description:"Trozos de pollo con papas en salsa a tu elección, acompañado de ensalada fresca y parmesano.",image:productPhotos+"pollo-papas-chipotle.webp",choices:[{label:"Salsa",options:[["Brava"],["Verde"],["Chipotle"]]}],price:139,allowAddOns:true},
    {id:"ensalada",category:"Especialidades",name:"Ensalada",description:"Mix fresco de lechuga, col morada, pepino, jitomate, almendras y arándanos. Elige pollo, res o atún sellado con ajonjolí, con aderezo Ranch o de Jamaica.",image:photos+"Ensalada de Pollo.png",choices:[{label:"Proteína",options:[["Pollo",139],["Res",164],["Atún sellado",164]]},{label:"Aderezo",options:[["Ranch"],["Jamaica"]]}],allowAddOns:true},
    {id:"ceviche",category:"Especialidades",name:"Ceviche de atún",description:"Atún fresco con cebolla, tomate, pepino, chile jalapeño, mango y aguacate. Se acompaña con clamato y salseado especial.",image:productPhotos+"ceviche-atun.webp",choices:[],price:164,allowAddOns:true},
    {id:"tiradito",category:"Especialidades",name:"Tiradito de atún",description:"Tiras de atún bañadas con nuestro salseado de la casa, acompañadas de ajonjolí, cubitos de pepino, chile jalapeño y aguacate, coronado con cebolla morada en tiras.",image:photos+"Tiradito de Atún.png",choices:[],price:164,allowAddOns:true},
    {id:"bowl-pollo",category:"Bowls",name:"Bowl de Pollo",description:"Base de arroz con pepino, aguacate y zanahoria. Se sirve con salsa de soya y aderezo chipotle.",image:photos+"Bowl de Pollo.png",choices:[],price:139,allowAddOns:true},
    {id:"teri-bowl",category:"Bowls",name:"Teri Bowl",description:"Bowl de pollo con estilo teriyaki. Base de arroz, pepino, aguacate y zanahoria.",image:photos+"Teribowl.png",choices:[],price:139,allowAddOns:true},
    {id:"spicy-bowl",category:"Bowls",name:"Spicy Bowl",description:"Bowl de pollo estilo spicy. Base de arroz, pepino, aguacate y zanahoria.",image:photos+"Spicy Bowl.png",choices:[],price:139,allowAddOns:true},
    {id:"chipotle-bowl",category:"Bowls",name:"Chipotle Bowl",description:"Bowl de pollo estilo chipotle. Base de arroz, pepino, aguacate y zanahoria.",image:photos+"Chipotle Bowl.png",choices:[],price:139,allowAddOns:true},
    {id:"green-bowl",category:"Bowls",name:"Green Bowl",description:"Bowl de pollo estilo Green. Base de arroz, pepino, aguacate y zanahoria.",image:photos+"Green Bowl.png",choices:[],price:139,allowAddOns:true},
    {id:"bowl-res",category:"Bowls",name:"Bowl de Res",description:"Bowl de res con base de arroz, pepino, aguacate y zanahoria.",image:photos+"Bowl de Res.png",choices:[],price:164,allowAddOns:true},
    {id:"bowl-atun",category:"Bowls",name:"Bowl de Atún",description:"Bowl de atún con base de arroz, pepino, aguacate y zanahoria.",image:photos+"Bowl de Atún.png",choices:[],price:164,allowAddOns:true},
    {id:"bowl-atun-sellado",category:"Bowls",name:"Bowl de Atún Sellado",description:"Atún sellado con ajonjolí sobre base de arroz, pepino, aguacate y zanahoria.",image:photos+"Bowl de Atún.png",choices:[],price:164,allowAddOns:true},
    {id:"extra-soya",category:"Extras",name:"Soya 2 oz",description:"Porción de salsa de soya.",image:icon("extras"),imageFit:"contain",choices:[],price:10},
    {id:"extra-chipotle",category:"Extras",name:"Aderezo Chipotle 2 oz",description:"Porción de aderezo chipotle.",image:icon("extras"),imageFit:"contain",choices:[],price:15},
    {id:"extra-ranch",category:"Extras",name:"Aderezo Ranch 2 oz",description:"Porción de aderezo ranch.",image:icon("extras"),imageFit:"contain",choices:[],price:15},
    {id:"extra-aguacate",category:"Extras",name:"Aguacate",description:"Porción extra de aguacate.",image:icon("extras"),imageFit:"contain",choices:[],price:20},
    {id:"extra-arroz",category:"Extras",name:"Arroz",description:"Porción extra de arroz.",image:icon("extras"),imageFit:"contain",choices:[],price:30},
    {id:"extra-pollo",category:"Extras",name:"Pollo extra",description:"Porción extra de pollo.",image:icon("extras"),imageFit:"contain",choices:[],price:39},
    {id:"extra-res",category:"Extras",name:"Res extra",description:"Porción extra de res.",image:icon("extras"),imageFit:"contain",choices:[],price:49},
    {id:"extra-atun",category:"Extras",name:"Atún extra",description:"Porción extra de atún.",image:icon("extras"),imageFit:"contain",choices:[],price:49},
    {id:"bebida-500",category:"Bebidas",name:"Bebida 500 ml",description:"Todas nuestras bebidas son sin azúcar. Elige limonada, té o jamaica.",image:productPhotos+"bebidas.webp",choices:[{label:"Bebida",options:[["Limonada sin azúcar"],["Té sin azúcar"],["Jamaica sin azúcar (Stevia)"]]}],price:35},
    {id:"coca-355",category:"Bebidas",name:"Coca Cola Zero / Light 355 ml",description:"Elige Coca Cola Zero o Light.",image:"./assets/coca-cola-zero-355.jpg",imageFit:"contain",choices:[{label:"Variante",options:[["Zero",35,"./assets/coca-cola-zero-355.jpg"],["Light",35,"./assets/coca-cola-light-355.png"]]}],price:35},
    {id:"coca-600",category:"Bebidas",name:"Coca Cola Zero / Light 600 ml",description:"Elige Coca Cola Zero o Light.",image:"./assets/coca-cola-zero-600.jpg",imageFit:"contain",choices:[{label:"Variante",options:[["Zero",35,"./assets/coca-cola-zero-600.jpg"],["Light",35,"./assets/coca-cola-light-600.jpg"]]}],price:35},
    {id:"aderezo-teriyaki",category:"Aderezos",name:"Aderezo Teriyaki",description:"Aderezo embotellado.",image:photos+"Aderezo Teriyaki.png",choices:[],price:99},
    {id:"aderezo-ranch",category:"Aderezos",name:"Aderezo Ranch",description:"Aderezo embotellado.",image:photos+"Aderezo Ranch.png",choices:[],price:99},
    {id:"aderezo-chipotle-botella",category:"Aderezos",name:"Aderezo Chipotle",description:"Aderezo embotellado.",image:photos+"Aderezo Chipotle.png",choices:[],price:99}
  ];
  function variantImage(product, optionValues) {
    for (const group of product.choices) {
      for (const [label,,image] of group.options) {
        if (image && optionValues.includes(`${group.label}: ${label}`)) return image;
      }
    }
    return product.image;
  }
  const addOns = [
    {id:"extra-soya",name:"Soya 2 oz",price:10},{id:"extra-chipotle",name:"Aderezo Chipotle 2 oz",price:15},
    {id:"extra-ranch",name:"Aderezo Ranch 2 oz",price:15},{id:"extra-aguacate",name:"Aguacate",price:20},
    {id:"extra-arroz",name:"Arroz",price:30},{id:"extra-pollo",name:"Pollo",price:39},
    {id:"extra-res",name:"Res",price:49},{id:"extra-atun",name:"Atún",price:49}
  ];
  const categories = [
    {name:"Especialidades",icon:"especialidades"},
    {name:"Bowls",icon:"bowls"},
    {name:"Bebidas",icon:"bebidas"},
    {name:"Aderezos",icon:"aderezos"}
  ];
  const $ = (selector, root=document) => root.querySelector(selector);
  const backToTop = $("#back-to-top");
  function syncBackToTop() { backToTop.hidden = window.scrollY < 480 || document.body.classList.contains("overlay-open"); }
  $("#catalog-mascot").src = CATALOG_MASCOT_SOURCE;
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  const categoryList = $("#category-list"), productSection = $("#product-section"), productGrid = $("#product-grid");
  const search = $("#catalog-search"), clearSearch = $("#clear-search");
  const money = (amount) => `$${amount}`;
  const normalize = (value) => String(value).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  let activeCategory = "Especialidades", activeProduct = null, modalQuantity = 1, previousFocus = null;
  function loadCart() {
    try {
      const stored = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      if (!Array.isArray(stored)) return [];
      return stored.flatMap((entry) => {
        const oldOptions=Array.isArray(entry.options)?entry.options.map(String):[];
        let restoredId=String(entry.id||""),restoredOptions=oldOptions;
        if(restoredId==="pastas"){
          const sauce=oldOptions.find((value)=>value.startsWith("Salsa: "))?.slice(7)||"Verde";
          restoredId={Teriyaki:"pasta-teriyaki",Chipotle:"pasta-chipotle",Verde:"pasta-verde"}[sauce]||"pasta-verde";
          restoredOptions=oldOptions.filter((value)=>value.startsWith("Proteína: "));
        }
        if(restoredId==="bowl"){
          const protein=oldOptions.find((value)=>value.startsWith("Proteína: "))?.slice(10)||"Pollo",style=oldOptions.find((value)=>value.startsWith("Estilo: "))?.slice(8)||"";
          restoredId=protein==="Res"?"bowl-res":protein==="Atún sellado"?"bowl-atun-sellado":protein==="Atún"?"bowl-atun":({Teriyaki:"teri-bowl",Spicy:"spicy-bowl","Green Bowl":"green-bowl","Chipotle Bowl":"chipotle-bowl"}[style]||"bowl-pollo");
          restoredOptions=[];
        }
        if(restoredId==="extra-proteina"){
          const protein=oldOptions.find((value)=>value.startsWith("Proteína: "))?.slice(10)||"Pollo";
          restoredId=protein==="Res"?"extra-res":protein==="Atún"?"extra-atun":"extra-pollo";
          restoredOptions=[];
        }
        if(restoredId==="aderezo"){
          const flavor=oldOptions.find((value)=>value.startsWith("Sabor: "))?.slice(7)||"Chipotle";
          restoredId={Teriyaki:"aderezo-teriyaki",Ranch:"aderezo-ranch",Chipotle:"aderezo-chipotle-botella"}[flavor]||"aderezo-chipotle-botella";
          restoredOptions=[];
        }
        if(restoredId==="coca-zero-355"){restoredId="coca-355";restoredOptions=["Variante: Zero"]; }
        if(restoredId==="coca-355"&&!oldOptions.some((value)=>value.startsWith("Variante: ")))restoredOptions=["Variante: Zero"];
        if(restoredId==="coca-600"&&!oldOptions.some((value)=>value.startsWith("Variante: ")))restoredOptions=["Variante: Zero"];
        const product = products.find((item) => item.id === restoredId);
        const quantity = Math.floor(Number(entry.quantity));
        const price = Number(entry.price);
        if (!product || quantity < 1 || !Number.isFinite(price) || price < 0) return [];
        const selectedAddOns=Array.isArray(entry.addOns)?entry.addOns.filter((addon)=>addOns.some((available)=>available.id===addon.id)).map((addon)=>({id:addon.id,quantity:Math.max(1,Math.min(10,Math.floor(Number(addon.quantity)||1)))})):[];
        const validGroups=new Set(product.choices.map((group)=>group.label));
        restoredOptions=restoredOptions.filter((value)=>validGroups.has(value.split(": ")[0]));
        const migrated=entry.id!==restoredId;
        const restoredChoice=product.choices.flatMap((group)=>group.options.map(([label,optionPrice])=>({group:group.label,label,price:optionPrice}))).find((choice)=>restoredOptions.includes(`${choice.group}: ${choice.label}`));
        const restoredPrice=migrated?(restoredChoice?.price??product.price??price):price;
        return [{id:product.id,name:product.name,options:restoredOptions,addOns:selectedAddOns,notes:String(entry.notes||""),price:restoredPrice,quantity,image:variantImage(product,restoredOptions)}];
      });
    } catch { return []; }
  }
  let cart = loadCart();
  function saveCart() { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch {} }
  function productSearchText(item) {
    return normalize(`${item.name} ${item.description} ${item.category} ${item.choices.map((group) => `${group.label} ${group.options.map((option) => option[0]).join(" ")}`).join(" ")}`);
  }
  function matchingProducts() {
    const query = normalize(search.value.trim());
    if (query) return products.filter((item) => item.category !== "Extras" && productSearchText(item).includes(query));
    return activeCategory ? products.filter((item) => item.category === activeCategory) : [];
  }
  function renderCategories() {
    const query = normalize(search.value.trim());
    const shown = query ? categories.filter((category) => products.some((item) => item.category === category.name && productSearchText(item).includes(query))) : categories;
    categoryList.innerHTML = shown.map((category) => `<button class="category-card" type="button" data-category="${category.name}" aria-pressed="${activeCategory === category.name && !query}"><img src="${icon(category.icon)}" alt=""><strong>${category.name}</strong></button>`).join("");
    categoryList.querySelectorAll("[data-category]").forEach((button) => button.addEventListener("click", () => {
      activeCategory = activeCategory === button.dataset.category ? "" : button.dataset.category;
      search.value = ""; clearSearch.hidden = true; renderCategories(); renderProducts();
    }));
  }
  function minimumPrice(item) {
    const values = item.choices.flatMap((group) => group.options.map((option) => option[1]).filter(Number.isFinite));
    if (Number.isFinite(item.price)) values.push(item.price);
    return values.length ? Math.min(...values) : null;
  }
  function renderProducts() {
    const list = matchingProducts();
    if (!activeCategory && !search.value.trim()) { productSection.hidden = true; return; }
    $("#product-category-title").textContent = search.value.trim() ? "Resultados" : activeCategory;
    productGrid.innerHTML = list.length ? list.map((item) => {
      const price = minimumPrice(item);
      const optionPrices=item.choices.flatMap((group)=>group.options.map((option)=>option[1]).filter(Number.isFinite));
      const hasPriceRange=optionPrices.length>1&&Math.min(...optionPrices)!==Math.max(...optionPrices);
      const label = price === null ? "Consultar" : `${hasPriceRange ? "Desde " : ""}${money(price)}`;
      return `<article class="product-card${item.imageFit === "contain" ? " product-card--contain" : ""}" data-product-card="${item.id}" tabindex="0" role="button" aria-label="Ver ${escapeHtml(item.name)}${price === null ? "" : `, ${label}`}" aria-haspopup="dialog"><div class="product-card__image"><img src="${item.image}" alt="${escapeHtml(item.name)}" loading="lazy" decoding="async"></div><div class="product-card__shade"></div><div class="product-card__body"><h4>${escapeHtml(item.name)}</h4><div class="product-card__bottom"><strong class="product-card__price">${label}</strong><span class="product-card__open" aria-hidden="true"><img src="${icon("flecha")}" alt=""></span></div></div></article>`;
    }).join("") : `<p class="catalog__empty">${search.value.trim()?"No encontramos coincidencias.":"Elige una categoría para ver sus platillos."}</p>`;
    productSection.hidden = false;
    productGrid.querySelectorAll("[data-product-card]").forEach((card) => {
      const open = () => openProduct(card.dataset.productCard);
      card.addEventListener("click", open);
      card.addEventListener("keydown", (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); open(); } });
    });
  }
  $("#close-category").addEventListener("click", () => { activeCategory = ""; renderCategories(); renderProducts(); });
  search.addEventListener("input", () => { clearSearch.hidden = !search.value; renderCategories(); renderProducts(); });
  clearSearch.addEventListener("click", () => { search.value = ""; clearSearch.hidden = true; renderCategories(); renderProducts(); search.focus(); });
  $("#catalog-menu-button").addEventListener("click", () => { $("#category-list").scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"center"}); });
  let customerPointBalance = 0;

  const modal = document.createElement("div");
  modal.className = "product-modal"; modal.hidden = true; modal.setAttribute("role", "presentation");
  modal.innerHTML = `<section class="product-modal__panel" role="dialog" aria-modal="true" aria-label="Configura tu platillo"><header class="product-modal__header"><button class="product-modal__back" type="button" aria-label="Volver al menú">‹</button><img src="./assets/logo-estrella-tagline.png" alt="Súper Kitchen"><button class="product-modal__cart" type="button" aria-label="Abrir mi pedido"><img src="${icon("carrito")}" alt=""></button></header><div class="product-modal__hero"><img id="modal-image" alt=""><button class="product-modal__close" type="button" aria-label="Cerrar detalle">‹</button></div><div class="product-modal__title-band"><h2 id="modal-name"></h2></div><div class="product-modal__content"><p class="product-modal__description" id="modal-description"></p><div id="modal-options"></div><label class="product-modal__notes"><span class="product-modal__notes-label">NOTAS (OPCIONAL)</span><textarea id="modal-notes" placeholder="Ej. sin cebolla"></textarea></label></div><div class="modal-controls"><div class="quantity-control"><button type="button" data-quantity="-1" aria-label="Quitar uno">−</button><strong id="modal-quantity">1</strong><button type="button" data-quantity="1" aria-label="Agregar uno">+</button></div><button class="add-to-cart" id="add-to-cart" type="button"></button></div></section>`;
  document.body.append(modal);
  const modalPanel = $(".product-modal__panel", modal);
  function selectedConfiguration() {
    const values = [];
    let basePrice = activeProduct.price ?? null;
    for (const [groupIndex, group] of activeProduct.choices.entries()) {
      const checked = $( `input[name="option-${activeProduct.id}-${groupIndex}"]:checked`, modal);
      if (!checked) return null;
      values.push(`${group.label}: ${checked.value}`);
      if (checked.dataset.price) basePrice = Number(checked.dataset.price);
    }
    if(basePrice===null)return null;
    const selectedAddOns=modal.querySelectorAll("input[name='product-addon']:checked");
    const chosenAddOns=[...selectedAddOns].map((input)=>addOns.find((addon)=>addon.id===input.value)).filter(Boolean).map((addon)=>({id:addon.id,quantity:1}));
    const addOnTotal=chosenAddOns.reduce((sum,addon)=>sum+addOns.find((available)=>available.id===addon.id).price*addon.quantity,0);
    return {values,addOns:chosenAddOns,basePrice,price:basePrice+addOnTotal,image:variantImage(activeProduct,values)};
  }
  function updateModalPrice() {
    const config = selectedConfiguration();
    const modalImage=$("#modal-image",modal);modalImage.src=config?.image||activeProduct.image;modalImage.alt=activeProduct.name;
    $("#add-to-cart",modal).textContent = config ? `AGREGAR AL PEDIDO  ${money(config.price * modalQuantity)}` : "ELIGE TUS OPCIONES";
    $("#add-to-cart",modal).disabled = !config;
  }
  function setOverlayOpen(overlay, isOpen) {
    overlay.hidden = !isOpen;
    document.body.classList.toggle("overlay-open",isOpen);
    document.body.style.overflow = isOpen ? "hidden" : "";
    syncBackToTop();
    if (isOpen) { previousFocus = document.activeElement; requestAnimationFrame(() => $("button",overlay)?.focus({preventScroll:true})); }
    else if (previousFocus?.isConnected) previousFocus.focus({preventScroll:true});
  }
  function openProduct(id) {
    activeProduct = products.find((item) => item.id === id); if (!activeProduct) return;
    modalQuantity = 1;
    $(".product-modal__hero",modal).classList.toggle("product-modal__hero--contain",activeProduct.imageFit === "contain");
    $("#modal-image",modal).src = activeProduct.image; $("#modal-image",modal).alt = activeProduct.name;
    $("#modal-name",modal).textContent = activeProduct.name; $("#modal-description",modal).textContent = activeProduct.description;
    $("#modal-notes",modal).value = ""; $("#modal-quantity",modal).textContent = modalQuantity;
    const optionGroups=activeProduct.choices.map((group, groupIndex) => `<fieldset class="option-group"><legend>${escapeHtml(group.label)}</legend><div class="option-list">${group.options.map(([label,price,image],optionIndex) => `<label class="option-chip"><input type="radio" name="option-${activeProduct.id}-${groupIndex}" value="${escapeHtml(label)}" ${Number.isFinite(price)?`data-price="${price}"`:""} ${image?`data-image="${escapeHtml(image)}"`:""} ${optionIndex===0?"checked":""}><span>${escapeHtml(label)}${Number.isFinite(price)?` · ${money(price)}`:""}</span></label>`).join("")}</div></fieldset>`).join("");
    const addOnGroup=activeProduct.allowAddOns?`<fieldset class="option-group product-addons"><legend>EXTRAS POR PLATILLO</legend><div class="option-list">${addOns.map((addon)=>`<label class="option-chip"><input type="checkbox" name="product-addon" value="${addon.id}"><span>${escapeHtml(addon.name)} · ${money(addon.price)}</span></label>`).join("")}</div></fieldset>`:"";
    $("#modal-options",modal).innerHTML=optionGroups+addOnGroup;
    modal.querySelectorAll("input[type=radio],input[type=checkbox]").forEach((input) => input.addEventListener("change", updateModalPrice));
    modalPanel.scrollTop = 0; setOverlayOpen(modal,true); updateModalPrice();
  }
  function closeProduct() { setOverlayOpen(modal,false); }
  $(".product-modal__back",modal).addEventListener("click",closeProduct);
  $(".product-modal__close",modal).addEventListener("click",closeProduct);
  $(".product-modal__cart",modal).addEventListener("click",() => { closeProduct(); openCart(); });
  modal.addEventListener("click",(event) => { if (event.target === modal) closeProduct(); });
  modal.querySelectorAll("[data-quantity]").forEach((button) => button.addEventListener("click",() => { modalQuantity=Math.max(1,modalQuantity+Number(button.dataset.quantity)); $("#modal-quantity",modal).textContent=modalQuantity; updateModalPrice(); }));

  const drawer = document.createElement("div"); drawer.className="cart-drawer"; drawer.hidden=true;
  drawer.innerHTML = `<section class="cart-drawer__panel" role="dialog" aria-modal="true" aria-label="Mi pedido"><header class="cart-drawer__header"><button class="cart-drawer__back" type="button" aria-label="Volver al menú">‹</button><h2>MI PEDIDO</h2><span></span></header><div class="cart-drawer__hero"><h3>TU<br>PEDIDO</h3><img src="${CART_MASCOT_SOURCE}" alt="Chef Súper Kitchen" width="1248" height="1732"></div><div class="cart-drawer__content"><form class="delivery-form" id="delivery-form" novalidate><h3>DATOS DE ENTREGA</h3><label>Nombre completo<input id="delivery-name" name="name" autocomplete="name" required placeholder="Tu nombre"></label><label>Teléfono<input id="delivery-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required placeholder="Tu número de contacto"></label><fieldset><legend>¿Cómo recibes tu pedido?</legend><div class="delivery-form__choices"><label><input type="radio" name="delivery-type" value="Recoger" checked><span>Recoger</span></label><label><input type="radio" name="delivery-type" value="Domicilio"><span>Domicilio</span></label></div></fieldset><div class="delivery-form__address" id="delivery-address-fields" hidden><label>Dirección<input id="delivery-address" name="address" autocomplete="street-address" placeholder="Calle y número"></label><div class="delivery-form__row"><label>Colonia<input id="delivery-neighborhood" name="neighborhood" autocomplete="address-level3" placeholder="Colonia"></label><label>Referencia<input id="delivery-reference" name="reference" placeholder="Entre calles / referencia"></label></div><p class="cart-shipping-note" id="delivery-estimate" aria-live="polite">Ingresa la dirección y colonia para calcular el envío.</p></div><fieldset><legend>Método de pago</legend><div class="delivery-form__choices"><label><input type="radio" name="payment-method" value="Efectivo" checked><span>Efectivo</span></label><label><input type="radio" name="payment-method" value="Transferencia"><span>Transferencia</span></label></div></fieldset><div class="transfer-details" id="transfer-details" hidden><strong>Datos para transferencia</strong><span>Scotiabank</span><span>Titular: Mariana Corral Aldama</span><span>CLABE: 044767256011249699</span></div><label id="cash-change-fields">¿Con cuánto pagarás? (opcional)<input id="cash-change" name="cash" inputmode="decimal" placeholder="Monto para tu cambio"></label><label>Notas para tu pedido<textarea id="delivery-notes" name="notes" rows="2" placeholder="Indicaciones adicionales"></textarea></label></form><div class="cart-summary-heading"><h3>RESUMEN DE TU PEDIDO</h3><div id="cart-rows"></div><p class="cart-drawer__empty" id="cart-empty" hidden>Tu pedido está vacío.</p><div class="cart-total"><span>Subtotal de productos</span><strong id="cart-total"></strong></div><div class="cart-total cart-total--shipping"><span>Envío</span><strong id="cart-shipping-total">$0</strong></div><div class="cart-total cart-total--grand"><span>Total</span><strong id="cart-grand-total">$0</strong></div><p class="cart-shipping-note" id="cart-shipping-note">Recoger en sucursal: sin costo de envío.</p></div><section class="cart-recommendations" id="cart-recommendations"><h4>COMPLETA TU PEDIDO</h4><div class="cart-recommendations__grid"><article class="cart-recommendation"><img src="${productPhotos}bebidas.webp" alt=""><div><strong>Bebida 500 ml</strong><small>$35</small></div><button type="button" data-recommend="bebida-500" aria-label="Configurar bebida">+</button></article><article class="cart-recommendation"><img src="${productPhotos}aderezo-chipotle.webp" alt=""><div><strong>Aderezo embotellado</strong><small>$99</small></div><button type="button" data-recommend="aderezo-chipotle-botella" aria-label="Configurar aderezo">+</button></article></div></section></div><div class="cart-actions"><button class="cart-clear" id="empty-cart" type="button">Vaciar</button><button id="send-order" type="button"><img src="${icon("whatsapp")}" alt="">ENVIAR PEDIDO POR WHATSAPP</button></div></section>`;
  document.body.append(drawer);
  const pointsControl=document.createElement("div");pointsControl.className="checkout-points";pointsControl.id="customer-points-checkout";pointsControl.hidden=true;pointsControl.innerHTML=`<label><input type="checkbox" id="use-customer-points"><span><strong>Canjear puntos</strong><small id="customer-points-available">Inicia sesión para ver tu saldo</small></span></label><small id="customer-points-note">35 puntos = $17.50 de descuento</small>`;$(".cart-summary-heading",drawer).prepend(pointsControl);
  const pointsRow=document.createElement("div");pointsRow.className="cart-total cart-total--points";pointsRow.id="cart-points-line";pointsRow.hidden=true;pointsRow.innerHTML=`<span>Descuento de puntos</span><strong id="cart-points-discount">−$0</strong>`;$("#cart-total",drawer).parentElement.after(pointsRow);
  const orderSubmitStatus=document.createElement("p");orderSubmitStatus.className="order-submit-status";orderSubmitStatus.setAttribute("role","alert");orderSubmitStatus.hidden=true;$(".cart-actions",drawer).before(orderSubmitStatus);
  const pendingOrderIdKey="super-kitchen-pending-order-id",pendingOrderPayloadKey="super-kitchen-pending-order-payload";
  function newOrderRequestId(){if(window.crypto?.randomUUID)return window.crypto.randomUUID();if(window.crypto?.getRandomValues)return Array.from(window.crypto.getRandomValues(new Uint8Array(16)),(byte)=>byte.toString(16).padStart(2,"0")).join("");let value=Date.now().toString(16);while(value.length<32)value+=Math.random().toString(16).slice(2);return value.slice(0,32);}
  function getOrderRequestId(payload){try{if(localStorage.getItem(pendingOrderPayloadKey)===payload){const current=localStorage.getItem(pendingOrderIdKey);if(current)return current;}const next=newOrderRequestId();localStorage.setItem(pendingOrderPayloadKey,payload);localStorage.setItem(pendingOrderIdKey,next);return next;}catch{return newOrderRequestId();}}
  function clearPendingOrderRequest(){try{localStorage.removeItem(pendingOrderIdKey);localStorage.removeItem(pendingOrderPayloadKey);}catch{}}
  const drawerPanel=$(".cart-drawer__panel",drawer);
  function openCart() { renderCart(); drawerPanel.scrollTop=0; setOverlayOpen(drawer,true); }
  function closeCart() { setOverlayOpen(drawer,false); }
  $("#open-cart").addEventListener("click",openCart);
  $("#order-bar").addEventListener("click",openCart);
  $(".cart-drawer__back",drawer).addEventListener("click",closeCart);
  drawer.addEventListener("click",(event) => { if(event.target===drawer) closeCart(); });
  drawer.querySelectorAll("[data-recommend]").forEach((button) => button.addEventListener("click",() => { const id=button.dataset.recommend; closeCart(); openProduct(id); }));
  const deliveryForm=$("#delivery-form",drawer);
  const addressFields=$("#delivery-address-fields",drawer);
  const cashChangeFields=$("#cash-change-fields",drawer);
  let deliveryQuote=null,deliveryQuoteKey="";
  function syncDeliveryFields(){const isHome=$("input[name=delivery-type]:checked",drawer).value==="Domicilio";addressFields.hidden=!isHome;$("#delivery-address",drawer).required=isHome;$("#delivery-neighborhood",drawer).required=isHome;syncPaymentFields();}
  function syncPaymentFields(){const method=$("input[name=payment-method]:checked",drawer).value;cashChangeFields.hidden=method!=="Efectivo";$("#transfer-details",drawer).hidden=method!=="Transferencia";}
  async function estimateDelivery(){
    const address=$("#delivery-address",drawer).value.trim(),neighborhood=$("#delivery-neighborhood",drawer).value.trim(),key=`${address}|${neighborhood}`,status=$("#delivery-estimate",drawer);
    if(!address||!neighborhood){deliveryQuote=null;deliveryQuoteKey="";status.textContent="Ingresa la dirección y colonia para calcular el envío.";renderCart();return null;}
    if(deliveryQuote&&deliveryQuoteKey===key)return deliveryQuote;
    deliveryQuote=null;deliveryQuoteKey=key;status.textContent="Calculando ruta desde Nainari 210…";renderCart();
    try{const response=await fetch("/api/delivery-quote",{method:"POST",headers:{"Content-Type":"application/json"},credentials:"same-origin",body:JSON.stringify({address,neighborhood})});const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||"No se pudo calcular el envío.");if(deliveryQuoteKey!==key)return null;deliveryQuote=data;if(data.fee==null){status.textContent="Envío por confirmar. Puedes enviar tu pedido y te confirmamos el costo por WhatsApp.";}else{status.textContent=`Envío ${money(data.fee)}${data.specialZone?" · zona especial":""}${data.distanceKm?` · ${data.distanceKm.toFixed(1)} km`:""}`;}renderCart();return data;}catch(error){if(deliveryQuoteKey!==key)return null;deliveryQuote={fee:null,feeStatus:"por_confirmar"};status.textContent="No pudimos calcular el envío automáticamente. Puedes enviar el pedido y confirmaremos el costo por WhatsApp.";renderCart();return deliveryQuote;}
  }
  drawer.querySelectorAll('input[name="delivery-type"],input[name="payment-method"]').forEach((input)=>input.addEventListener("change",()=>{syncDeliveryFields();if(input.name==="delivery-type"){deliveryQuote=null;deliveryQuoteKey="";if(input.value==="Domicilio")estimateDelivery().catch(()=>{});else renderCart();}}));
  [$("#delivery-address",drawer),$("#delivery-neighborhood",drawer)].forEach((input)=>{input.addEventListener("input",()=>{deliveryQuote=null;deliveryQuoteKey="";$("#delivery-estimate",drawer).textContent="Actualiza el envío al terminar la dirección.";renderCart();});input.addEventListener("blur",()=>estimateDelivery().catch(()=>{}));});
  deliveryForm.addEventListener("submit",(event)=>event.preventDefault());
  syncDeliveryFields();
  function cartTotals() { const count=cart.reduce((sum,item)=>sum+item.quantity,0),subtotal=cart.reduce((sum,item)=>sum+item.price*item.quantity,0),pointsEnabled=$("#use-customer-points",drawer)?.checked&&customerPointBalance>=35,pointsToRedeem=pointsEnabled?Math.min(customerPointBalance,subtotal*2):0,discount=pointsToRedeem*0.5,home=count>0&&$("input[name=delivery-type]:checked",drawer)?.value==="Domicilio",quotePending=home&&(!deliveryQuote||deliveryQuote.fee==null),shipping=count===0?0:(quotePending?null:(home?deliveryQuote.fee:0));return {count,subtotal,pointsToRedeem,discount,shipping,total:shipping==null?null:subtotal-discount+shipping,quotePending}; }
  function renderCart() {
    saveCart();
    const {count,subtotal,pointsToRedeem,discount,shipping,total,quotePending}=cartTotals(), badge=$("#cart-count");
    const pointsCheckbox=$("#use-customer-points",drawer);pointsCheckbox.disabled=customerPointBalance<35||subtotal*2<35;if(pointsCheckbox.disabled)pointsCheckbox.checked=false;
    badge.textContent=String(count); badge.hidden=count===0;
    const orderBar=$("#order-bar");
    orderBar.hidden=count===0;
    document.body.classList.toggle("has-order-bar",count>0);
    $("#order-count").textContent=`${count} ${count===1?"producto":"productos"}`;
    $("#order-total").textContent=quotePending?`${money(subtotal)} + envío`:money(total);
    orderBar.setAttribute("aria-label",`Ver pedido, ${count} ${count===1?"producto":"productos"}, ${quotePending?`${money(subtotal)} más envío por confirmar`:money(total)}`);
    $("#cart-rows",drawer).innerHTML=cart.map((item,index)=>{const addonText=(item.addOns||[]).map((selected)=>{const addon=addOns.find((entry)=>entry.id===selected.id);return addon?`${addon.name} × ${selected.quantity}`:""}).filter(Boolean).join(", ");return `<article class="cart-row"><div class="cart-row__image"><img src="${item.image}" alt="" loading="lazy"></div><div class="cart-row__info"><strong>${escapeHtml(item.name)}</strong><small>${escapeHtml([item.options.join(" · "),addonText,item.notes?`Nota: ${item.notes}`:""].filter(Boolean).join(" · "))}</small></div><strong class="cart-row__price">${money(item.price*item.quantity)}</strong><div class="cart-row__controls"><button type="button" data-cart-index="${index}" data-cart-delta="-1" aria-label="Quitar uno">−</button><strong>${item.quantity}</strong><button type="button" data-cart-index="${index}" data-cart-delta="1" aria-label="Agregar uno">+</button></div><button class="cart-row__remove" type="button" data-remove="${index}" aria-label="Eliminar ${escapeHtml(item.name)}"><img src="${icon("eliminar")}" alt=""></button></article>`}).join("");
    $("#cart-total",drawer).textContent=money(subtotal);
    $("#cart-points-line",drawer).hidden=discount===0;$("#cart-points-discount",drawer).textContent=`−${money(discount)}`;
    $("#cart-shipping-total",drawer).textContent=quotePending?"Pendiente":money(shipping);
    $("#cart-grand-total",drawer).textContent=quotePending?"Pendiente":money(total);
    $("#cart-shipping-note",drawer).textContent=count===0?"Agrega platillos para comenzar tu pedido.":($("input[name=delivery-type]:checked",drawer)?.value==="Domicilio"?(quotePending?"El costo se confirmará por WhatsApp antes de preparar tu pedido.":(deliveryQuote.distanceKm?`Ruta ${deliveryQuote.distanceKm.toFixed(1)} km desde Nainari 210.`:"Zona especial con tarifa fija de $70.")):"Recoger en sucursal: sin costo de envío.");
    $("#cart-empty",drawer).hidden=count>0;
    $("#empty-cart",drawer).disabled=count===0;
    $("#send-order",drawer).disabled=count===0;
    $("#cart-recommendations",drawer).hidden=count===0;
    drawer.querySelectorAll("[data-cart-index]").forEach((button)=>button.addEventListener("click",()=>{const item=cart[Number(button.dataset.cartIndex)];if(!item)return;item.quantity+=Number(button.dataset.cartDelta);if(item.quantity<1)cart.splice(Number(button.dataset.cartIndex),1);renderCart();}));
    drawer.querySelectorAll("[data-remove]").forEach((button)=>button.addEventListener("click",()=>{cart.splice(Number(button.dataset.remove),1);renderCart();}));
  }
  $("#use-customer-points",drawer).addEventListener("change",renderCart);
  document.addEventListener("sk-auth-changed",(event)=>{const user=event.detail?.user;pointsControl.hidden=!user;if(!user){customerPointBalance=0;$("#use-customer-points",drawer).checked=false;}else if(event.detail.profile){if(!$("#delivery-name",drawer).value)$("#delivery-name",drawer).value=event.detail.profile.name||"";if(!$("#delivery-phone",drawer).value)$("#delivery-phone",drawer).value=event.detail.profile.phone||"";}$("#customer-points-available",drawer).textContent=user?`${customerPointBalance} puntos disponibles`:"Inicia sesión para ver tu saldo";renderCart();});
  document.addEventListener("sk-points-updated",(event)=>{customerPointBalance=Math.max(0,Number(event.detail?.points)||0);$("#customer-points-available",drawer).textContent=`${customerPointBalance} puntos disponibles`;$("#use-customer-points",drawer).disabled=customerPointBalance<35;if(customerPointBalance<35)$("#use-customer-points",drawer).checked=false;renderCart();});
  $("#add-to-cart",modal).addEventListener("click",()=>{
    const config=selectedConfiguration();if(!config)return;
    const notes=$("#modal-notes",modal).value.trim(),options=config.values;
    const addOnKey=config.addOns.map((item)=>item.id).join("|");
    const found=cart.find((item)=>item.id===activeProduct.id&&item.options.join("|")===options.join("|")&&(item.addOns||[]).map((addon)=>addon.id).join("|")===addOnKey&&item.notes===notes);
    if(found)found.quantity+=modalQuantity;else cart.push({id:activeProduct.id,name:activeProduct.name,options,addOns:config.addOns,notes,price:config.price,quantity:modalQuantity,image:config.image});
    saveCart();closeProduct();renderCart();
  });
  $("#empty-cart",drawer).addEventListener("click",()=>{cart=[];renderCart();});
  $("#send-order",drawer).addEventListener("click",async()=>{
    if(!cart.length)return;
    if(!deliveryForm.reportValidity())return;
    const submitButton=$("#send-order",drawer);if(submitButton.disabled)return;
    const delivery=$("input[name=delivery-type]:checked",drawer).value,payment=$("input[name=payment-method]:checked",drawer).value;
    const address=delivery==="Domicilio"?`\nDirección: ${$("#delivery-address",drawer).value.trim()}\nColonia: ${$("#delivery-neighborhood",drawer).value.trim()}${$("#delivery-reference",drawer).value.trim()?`\nReferencia: ${$("#delivery-reference",drawer).value.trim()}`:""}`:"\nRecoger en: Nainari 210, Cd. Obregón";
    const cash=payment==="Efectivo"&&$("#cash-change",drawer).value.trim()?`\nPagaré con: $${$("#cash-change",drawer).value.trim()}`:"";
    const notes=$("#delivery-notes",drawer).value.trim();
    const totals=cartTotals();const orderPayload={name:$("#delivery-name",drawer).value.trim(),phone:$("#delivery-phone",drawer).value.trim(),delivery,payment,address:$("#delivery-address",drawer).value.trim(),neighborhood:$("#delivery-neighborhood",drawer).value.trim(),reference:$("#delivery-reference",drawer).value.trim(),cash:$("#cash-change",drawer).value.trim(),notes,pointsToRedeem:totals.pointsToRedeem,items:cart.map((item)=>({id:item.id,quantity:item.quantity,options:item.options,addOns:item.addOns||[],notes:item.notes}))};
    const orderPayloadString=JSON.stringify(orderPayload),requestId=getOrderRequestId(orderPayloadString);
    const orderWindow=window.open("about:blank","_blank");
    orderSubmitStatus.hidden=true;orderSubmitStatus.textContent="";submitButton.disabled=true;submitButton.setAttribute("aria-busy","true");submitButton.dataset.label=submitButton.textContent;submitButton.textContent="GUARDANDO PEDIDO…";
    try{
      if(delivery==="Domicilio")await estimateDelivery();
      const token=await window.SKCustomer?.getIdToken?.()||"";const response=await fetch("/api/orders",{method:"POST",headers:{"Content-Type":"application/json",...(token?{Authorization:`Bearer ${token}`}:{})},credentials:"same-origin",body:JSON.stringify({...orderPayload,requestId})});
      const saved=await response.json().catch(()=>({}));if(!response.ok){const failure=new Error(saved.error||"No se pudo guardar el pedido.");failure.status=response.status;throw failure;}
      const lines=saved.items.map((item)=>`• ${item.quantity} x ${item.name}${item.options.length?` (${item.options.join(", ")})`:""}${item.addOns?.length?` · Extras: ${item.addOns.map((addon)=>`${addon.quantity} × ${addon.name}`).join(", ")}`:""}${item.notes?` — Nota: ${item.notes}`:""}: ${money(item.lineTotal)}`);
      const savedAddress=saved.delivery?.type==="Domicilio"?`\nDirección: ${saved.delivery.address}\nColonia: ${saved.delivery.neighborhood}${saved.delivery.reference?`\nReferencia: ${saved.delivery.reference}`:""}`:`\nRecoger en: ${saved.delivery?.pickupAt||"Nainari 210, Cd. Obregón"}`;
      const savedCash=saved.payment?.method==="Efectivo"&&saved.payment.cashChange?`\nPagaré con: $${saved.payment.cashChange}`:"";
      const shippingPending=saved.delivery?.type==="Domicilio"&&saved.shipping==null;
      const message=`Hola, quiero hacer este pedido de Súper Kitchen:\nFolio: ${saved.folio}\nNombre: ${saved.customer?.name||orderPayload.name}\nTeléfono: ${saved.customer?.phone||orderPayload.phone}\nEntrega: ${saved.delivery?.type||delivery}${savedAddress}\nPago: ${saved.payment?.method||payment}${savedCash}${saved.notes?`\nNotas: ${saved.notes}`:""}\n\n${lines.join("\n")}\nSubtotal de productos: ${money(saved.subtotal)}${saved.points?.discount?`\nDescuento por puntos: −${money(saved.points.discount)}`:""}\nEnvío: ${shippingPending?"Por confirmar por WhatsApp":`${money(saved.shipping||0)}${saved.deliveryDistanceKm?` (${saved.deliveryDistanceKm.toFixed(1)} km)`:""}`}\nTotal: ${shippingPending?"Subtotal + envío por confirmar":money(saved.total)}`;
      const whatsappUrl=`https://wa.me/526442561819?text=${encodeURIComponent(message)}`;
      if(orderWindow){orderWindow.location.href=whatsappUrl;orderWindow.opener=null;}else window.location.href=whatsappUrl;
      clearPendingOrderRequest();cart=[];saveCart();$("#use-customer-points",drawer).checked=false;renderCart();await window.SKCustomer?.refresh?.();
    }catch(error){if(orderWindow&&!orderWindow.closed)orderWindow.close();if(error.status&&error.status<500&&error.status!==429)clearPendingOrderRequest();orderSubmitStatus.textContent=error.message||"No se pudo guardar el pedido. Inténtalo de nuevo.";orderSubmitStatus.hidden=false;}
    finally{submitButton.disabled=cart.length===0;submitButton.removeAttribute("aria-busy");submitButton.textContent=submitButton.dataset.label||"ENVIAR PEDIDO POR WHATSAPP";delete submitButton.dataset.label;}
  });
  document.addEventListener("keydown",(event)=>{
    if(event.key==="Escape"){if(!modal.hidden)closeProduct();else if(!drawer.hidden)closeCart();}
    if(event.key==="Tab"&&(!modal.hidden||!drawer.hidden)){
      const overlay=!modal.hidden?modal:drawer,focusable=overlay.querySelectorAll('button:not(:disabled),input,textarea,[tabindex="0"]');
      if(!focusable.length)return;const first=focusable[0],last=focusable[focusable.length-1];
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
    }
  });
  const catalog=$("#menu");let catalogWasActive=false,catalogHasArrived=false,arrivalTimer;
  function syncCatalogHeader(){
    const box=catalog.getBoundingClientRect(),active=box.top<=64&&box.bottom>64;
    document.body.classList.toggle("catalog-active",active);
    if(active&&!catalogWasActive&&!catalogHasArrived){
      catalogHasArrived=true;
      document.body.classList.add("catalog-arriving");
      window.clearTimeout(arrivalTimer);
      arrivalTimer=window.setTimeout(()=>document.body.classList.remove("catalog-arriving"),620);
    }
    catalogWasActive=active;
  }
  window.addEventListener("scroll",syncCatalogHeader,{passive:true});window.addEventListener("resize",syncCatalogHeader);syncCatalogHeader();
  window.addEventListener("scroll",syncBackToTop,{passive:true});
  backToTop.addEventListener("click",()=>window.scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"}));
  syncBackToTop();
  renderCategories();renderProducts();renderCart();
})();
