let galleries = [];
const main_container = document.getElementsByTagName("main")[0];

// Make it not too strict like 0 or 1
const scroll_detection_offset = 20;

document.addEventListener("DOMContentLoaded", async () => {

    // CATEGORY CONFIGURATION
    const categories = [
        {
            container: "art-projects-container",
            source: "assets/data/arts.json"
        },
        {
            container: "photo-projects-container",
            source: "assets/data/photos.json"
        },
        {
            container: "game-projects-container",
            source: "assets/data/games.json"
        },
        {
            container: "website-projects-container",
            source: "assets/data/websites.json"
        }
    ];

    const DEFAULT_MEDIA = "assets/images/misc/placeholder.webp";
    const minimal_arrow = "assets/images/icons/minimalArrow.svg";

    // Fetching
    for (const category of categories) {

        const container = document.getElementById(category.container);

        // Skip categories that dont exist on this page
        if (!container) continue;

        try {

            const response = await fetch(category.source);

            if (!response.ok) {
                throw new Error(`HTTP Error: ${response.status}`);
            }

            const data = await response.json();

            // For every project...
            data.projects.forEach(project => {

                // Create a project section
                const section = document.createElement("section");
                section.classList.add("project");

                // With a title
                const title = document.createElement("h1");
                title.textContent = project.title;
                section.appendChild(title);

                // And roles (OPTIONAL)
                if (project.role) {

                    const role = document.createElement("p");
                    role.className = "role";
                    role.innerHTML = project.role;

                    section.appendChild(role);

                }

                // And description
                const description = document.createElement("p");
                description.innerHTML = project.description;

                section.appendChild(description);

                // And links
                if (project.links?.length > 0) {

                    const linksContainer = document.createElement("div");
                    linksContainer.classList.add("project-links");

                    project.links.forEach(link => {

                        const anchor = document.createElement("a");

                        anchor.href = link.url;
                        anchor.textContent = link.label;
                        // anchor.target = "_blank";
                        // anchor.rel = "noopener noreferrer";

                        linksContainer.appendChild(anchor);

                    });

                    section.appendChild(linksContainer);
                }

                // MEDIA GALLERY
                const gallery = document.createElement("div");
                gallery.classList.add("scrollable-gallery");

                // For each media obj for this project
                project.media?.forEach(media => {

                    const mediaContainer = document.createElement("div");
                    mediaContainer.classList.add("clickable-media");

                    const loadingDiv = document.createElement("div");
                    loadingDiv.classList.add("loading-media");
                    mediaContainer.appendChild(loadingDiv);

                    const mediaLoaded = (media) => {
                        media.setAttribute("show", "yes");
                    }

                    let element;

                    // FALLBACK MEDIA
                    if (!media.src) {

                        element = document.createElement("img");
                        element.src = DEFAULT_MEDIA;
                        element.alt = media.alt || "Media placeholder";
                        element.loading = "lazy";
                        element.decoding = "async";

                    } else {

                        // MEDIA TYPE
                        switch (media.type) {

                            case "image":
                                element = document.createElement("img");
                                element.src = media.src;
                                element.alt = media.alt || "";
                                element.loading = "lazy";
                                element.decoding = "async";
                                element.setAttribute("show", "no");

                                // Tell css that the media is loaded
                                element.onload = () => mediaLoaded(element);
                                break;

                            case "video":
                                element = document.createElement("video");
                                element.src = media.src;
                                element.autoplay = true;
                                element.muted = true;
                                element.loop = true;
                                element.playsInline = true;
                                element.setAttribute("show", "no");
                                element.setAttribute(
                                    "aria-label",
                                    media.alt || "Project video"
                                );

                                // Tell css that the media is loaded
                                element.onloadeddata = () => mediaLoaded(element);
                                break;

                            default:
                                console.warn(`Unknown media type: ${media.type}`);
                                return;
                        }
                    }

                    // APPEND MEDIA
                    mediaContainer.appendChild(element);
                    gallery.appendChild(mediaContainer);

                });

                // Create left and right arrow
                const leftArrowContainer = document.createElement("div");
                leftArrowContainer.classList.add("leftArrowContainer");
                const leftArrowImg = document.createElement("img");
                leftArrowImg.src = minimal_arrow;
                leftArrowContainer.appendChild(leftArrowImg);

                const rightArrowContainer = document.createElement("div");
                rightArrowContainer.classList.add("rightArrowContainer");
                const rightArrowImg = document.createElement("img");
                rightArrowImg.src = minimal_arrow;
                rightArrowContainer.appendChild(rightArrowImg);

                // Initially, left arrow is off, and right arrow is on
                // I think this can be automated so imma comment for now
                // leftArrowContainer.setAttribute("show", "no");
                // rightArrowContainer.setAttribute("show", "yes");

                // Add arrows to the gallery area
                gallery.appendChild(leftArrowContainer);
                gallery.appendChild(rightArrowContainer);

                // Add a listener to check for user scrolling it
                gallery.addEventListener("scroll", () => {
                    showGalleryArrow(gallery);
                });

                galleries.push(gallery);

                section.appendChild(gallery);

                // add the section to the page container gg
                container.appendChild(section);

                // observe gallery
                // We want to check if there's any update to the gallery, especially it's SIZE
                // This catches changes to the CONTAINER ITSELF
                const galleryObserver = new ResizeObserver(() => {
                    showGalleryArrow(gallery);
                });

                galleryObserver.observe(gallery);

                // Check for images and videos
                // This catches changes to the CONTENT inside the CONTAINER
                gallery.querySelectorAll("img, video").forEach(media => {
                    galleryObserver.observe(media);
                });

                clickGalleryArrow(leftArrowContainer, rightArrowContainer, gallery);
            });

        } catch (error) {

            console.error(
                `Failed to load ${category.source}:`,
                error
            );

            container.textContent = "Failed to load projects! Try to refresh the page again.";

        }

    }

});

window.addEventListener("resize", () => {
    galleries.forEach(gallery => {
        showGalleryArrow(gallery)
    });
});

// console.log(main_container.clientWidth)

function showGalleryArrow(gallery) {
    // If there's no gallery just return nothing
    if (!gallery) return;

    // Grab the arrows inside this SPECIFIC gallery
    const leftArrow = gallery.querySelector(".leftArrowContainer");
    const rightArrow = gallery.querySelector(".rightArrowContainer");

    // If they nonexistent, return nothing
    if (!leftArrow || !rightArrow) return;

    // Check if the gallery actually needs a scrollbar
    // (We can use gallery.clientWidth instead of main_container.clientWidth xdd)
    const hasScrollbar = gallery.scrollWidth > gallery.clientWidth;

    if (!hasScrollbar) {
        leftArrow.setAttribute("show", "no");
        rightArrow.setAttribute("show", "no");
        return; //no scroll bar, no arrows
    }

    // Check scroll positions
    const isAtStart = gallery.scrollLeft <= scroll_detection_offset;
    const isAtEnd = gallery.scrollWidth - gallery.scrollLeft - gallery.clientWidth <= scroll_detection_offset;

    if (isAtStart) {
        leftArrow.setAttribute("show", "no");
        rightArrow.setAttribute("show", "yes");
    } else if (isAtEnd) {
        leftArrow.setAttribute("show", "yes");
        rightArrow.setAttribute("show", "no");
    } else {
        // show both when they are somewhere in the middle
        leftArrow.setAttribute("show", "yes");
        rightArrow.setAttribute("show", "yes");
    }
}

function clickGalleryArrow(leftArrow, rightArrow, gallery) {
    // fail safe check
    if (!leftArrow || !rightArrow || !gallery) return;

    // function to get the media inside the gallery
    const getMediaItems = () => Array.from(gallery.querySelectorAll(".clickable-media"));

    // Click RIGHT arrow, scroll RIGHT to the next item
    rightArrow.addEventListener("click", () => {
        const items = getMediaItems();
        // Find the first item positioned further right than the current scroll position (with a small buffer)
        const nextItem = items.find(item => item.offsetLeft > gallery.scrollLeft + 50);

        if (nextItem) {
            gallery.scrollTo({
                left: nextItem.offsetLeft,
                behavior: "smooth"
            });
        }
    });

    // Click LEFT arrow, scroll LEFT to the previous item
    leftArrow.addEventListener("click", () => {
        const items = getMediaItems();
        // Reverse the list to find the closest item positioned to the left of the current scroll position
        const prevItem = [...items].reverse().find(item => item.offsetLeft < gallery.scrollLeft - 50);

        // If there is no previous item, OR the previous item is the first image
        if (!prevItem || prevItem === items[0]) {
            gallery.scrollTo({
                left: 0,
                behavior: "smooth"
            });
        } else {
            gallery.scrollTo({
                left: prevItem.offsetLeft,
                behavior: "smooth"
            });
        }
    });
}