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

                // isBestWork? An indicator saying that this is my best work or proudest work
                // I'm not going to implement this because if there's best work, then the work that doesn't have the tag means it is bad
                // if (project.isBestWork) {
                //     console.log("Heya, this project:", project.title, "is the best work!")
                //     // Create a div element inside the H1 text, should work
                //     const isBestWorkStar = document.createElement("img")

                //     title.appendChild(isBestWorkStar);
                // }



                // MEDIA GALLERY
                const gallery = document.createElement("div");
                gallery.classList.add("scrollable-gallery");

                project.media?.forEach(media => {

                    const mediaContainer = document.createElement("div");
                    mediaContainer.classList.add("clickable-media");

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
                                break;

                            case "video":
                                element = document.createElement("video");
                                element.src = media.src;
                                element.autoplay = true;
                                element.muted = true;
                                element.loop = true;
                                element.playsInline = true;
                                element.setAttribute(
                                    "aria-label",
                                    media.alt || "Project video"
                                );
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

                // Add arrows to the gallery area
                gallery.appendChild(leftArrowContainer);
                gallery.appendChild(rightArrowContainer);
                
                section.appendChild(gallery);
                
                // add the section to the page container gg
                container.appendChild(section);
                
                // Only show when gallery has a scroll bar This should be in IndexNavigation.js?
                // When user initially in art page, it can check for the art project, but not for other type of projects out there :/
                console.log(category.source, gallery.scrollWidth);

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