const pages = document.querySelectorAll(".page");

if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
}

function resetScroll(el) {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });

    let node = el;
    while (node) {
        if (node.scrollTop) {
            node.scrollTo({ top: 0, left: 0, behavior: "instant" });
        }
        node = node.parentElement;
    }
}

function switchPage(targetID) {
    const targetPage = document.querySelector(targetID);
    if (!targetPage) return;

    pages.forEach(page => page.classList.remove("active"));
    targetPage.classList.add("active");

    document.querySelectorAll(".nav-sublink-indicator").forEach(indicator => {
        indicator.classList.remove("active");
    });

    const link = document.querySelector(`.nav-sublink[href="${targetID}"]`);
    const indicator = link?.parentElement?.querySelector(".nav-sublink-indicator");
    indicator?.classList.add("active");

    requestAnimationFrame(() => resetScroll(targetPage));
}

document.querySelectorAll("nav a").forEach(link => {
    link.addEventListener("click", event => {
        const targetID = link.getAttribute("href");
        if (!targetID || !targetID.startsWith("#")) return;

        event.preventDefault();
        link.blur();
        switchPage(targetID);
        history.pushState(null, "", targetID);
    });
});

window.addEventListener("popstate", () => {
    switchPage(window.location.hash || "#art");
});

switchPage(window.location.hash || "#art");
