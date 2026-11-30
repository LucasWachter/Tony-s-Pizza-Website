const cartKey = "tonysPizzaCart";

function readCart() {
    try {
        const items = JSON.parse(localStorage.getItem(cartKey) ?? "[]");
        return Array.isArray(items) ? items : [];
    } catch {
        return [];
    }
}

const cartNotice = document.querySelector(".cart-notice");

document.querySelectorAll(".add-to-cart").forEach((button) => {
    button.addEventListener("click", () => {
        const card = button.closest(".menu-item");
        const name = card.querySelector("h2").textContent;
        const items = readCart();
        const existing = items.find((item) => item.name === name);

        if (existing) {
            existing.quantity += 1;
        } else {
            items.push({ name, option: "", price: Number(button.dataset.price), quantity: 1 });
        }

        localStorage.setItem(cartKey, JSON.stringify(items));
        cartNotice.hidden = false;
        const count = items.reduce((total, item) => total + item.quantity, 0);
        cartNotice.textContent = `Added ${name}. Cart items: ${count}.`;
    });
});

async function loadComponent(placeholder) {
    const { component, source } = placeholder.dataset;

    try {
        const response = await fetch(source);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const markup = new DOMParser().parseFromString(await response.text(), "text/html");
        const element = markup.querySelector(component);
        if (!element) throw new Error(`Missing <${component}> element`);

        for (const link of element.querySelectorAll("a[href]")) {
            link.href = new URL(link.getAttribute("href"), response.url).href;
            if (link.href === window.location.href) link.setAttribute("aria-current", "page");
        }

        placeholder.replaceWith(element);
    } catch (error) {
        console.error(`Could not load the shared ${component}.`, error);
        placeholder.textContent = window.location.protocol === "file:"
            ? `Open this page through a local web server to load the ${component}.`
            : `The ${component} could not be loaded.`;
    }
}

document.querySelectorAll("[data-component]").forEach(loadComponent);
