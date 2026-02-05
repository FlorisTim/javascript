//vars
let total = 0;
let stock;
let items = []
let list = false

//items is the stuff in cart, tries to load else it sets list to empty
try {
    // sets paramin (parameter in) to the value items in the search bar
    let paramin = new URLSearchParams(location.search).get('items');

    //here it checks if it can parse it back into json and if not it just sets it to an empty list
    items = paramin ? JSON.parse(paramin) : [];
} catch {
    //just to be safe...
    items = []
}

addEventListener('DOMContentLoaded', async () => {
    const response = await fetch('./stock.json');
    stock = await response.json();
    loadDoc();

    //expose for html onclick
    window.toggleList = toggleList;
});

//creates and updates all items but only after the site has loaded cus else it doesnt work becuase it tries to change objects that dont exist yet
function loadDoc() {
    for (let i = 0; i < stock.length; i = i + 3) {
        let main = document.getElementById('main')
        main.innerHTML +=
        `
        <div class="row">

            <div class="product" id="product${i}">

            </div>
            <div class="product" id="product${i+1}">
             
            </div>
            <div class="product" id="product${i+2}">

            </div>

        </div>
        `;

    }

    for (let ind = 0; ind < Math.ceil(stock.length/3)*3; ind++) {
        let product = document.getElementById('product' + ind)
        if (!product) continue

        if (ind < stock.length) {
            product.innerHTML =
                `
         <img class="productimg" id="${ind}img" src="Images/Placeholder.png">
         <h1 class="producttitle" id="${ind}title"></h1>
         <h3 class="productnumbers" id="${ind}numbers"></h3>
         <button class="itembutton" id="${ind}button" onclick="addToCart(${ind})">Add to Cart</button>
         <button class="itembutton" id="${ind}remove" onclick="removeFromCart(${ind})">Remove from Cart</button>
        `
            update(ind, true)
        } else {
            product.remove()
        }
    }
}

//add and remove items from cart
function addToCart(item){
    items.push(item)
    console.log(items)
    update(item, true)
}
function removeFromCart(item){
    if (items.includes(item)) {
        items.splice(items.indexOf(item), 1)
        console.log(items)
        update(item, true)
    }
}

//update a product display block
function update(item, includecart) {
    let img = document.getElementById(item + "img")
    let button1 = document.getElementById(item + "button")
    let button2 = document.getElementById(item + "remove")
    let numbers = document.getElementById(item + "numbers")

    let itemprice = stock[item].price
    let itemname = stock[item].item
    let itemstock = stock[item].stock
    let itemimgref = stock[item].imgref

    document.getElementById(item + "title").innerHTML = itemname + " (€" + itemprice + ")"

    let amt = getAmountOf(item)

    img.src = itemimgref

    if (includecart) {
        let cartbutton = document.getElementById("cart")
        cartbutton.innerHTML = items.length > 0 ? "Cart (" + items.length + ")" : "Cart"
    }

    numbers.innerHTML = amt > 0
        ? itemstock + " in stock, " + amt + " in cart"
        : itemstock + " in stock"

    button1.disabled = amt >= itemstock
    button2.disabled = amt == 0

    total = 0
    for (let i = 0; i < items.length; i++) {
        total += stock[items[i]].price
    }

    let paramout = new URLSearchParams();
    paramout.set('items', JSON.stringify(items));
    history.replaceState(null, "", "?" + paramout.toString());

    generateDisplayList();
}

function getAmountOf(item){
    let matches = items.filter(x => x === item)
    return matches.length
}

//shopping list
function toggleList() {
    let cart = document.getElementById("shoppingcart")

    if (list == false) {
        showCart()
    } else {
        hideCart()
    }
}
function showCart(){
    let cart = document.getElementById("shoppingcart")
    cart.className = "shoppingcart"
    list = true
    generateDisplayList()
}
function hideCart(){
    let cart = document.getElementById("shoppingcart")
    cart.className = "hidden"
    list = false
}
function generateDisplayList() {
    let container = document.getElementById("items")
    container.innerHTML = ""

    let counts = {}
    let total = 0

    for (let item of items) {
        counts[item] = (counts[item] || 0) + 1
    }

    for (let itemId in counts) {
        container.innerHTML += `
            <h1>€${stock[itemId].price} ${stock[itemId].item} x ${counts[itemId]}</h1>
        `
        total += stock[itemId].price * counts[itemId];
    }

    document.getElementById("totalamt").innerHTML = "€" + total.toFixed(2) + " Total";
}