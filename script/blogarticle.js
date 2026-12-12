async function loadBlogArticle() {
    const response = await fetch("../assets/data/blog.json");
    const blogs = await response.json();

    const currentPage = window.location.pathname.split("/").pop();

    const blog = blogs.find(blog => {
        return blog.url.split("/").pop() === currentPage;
    });

    if (!blog) {
        console.error("Blog post not found:", currentPage);
        return;
    }

    // Title
    const title = document.querySelector(".articleBlog .title");
    title.textContent = `[ ${blog.title} ]`;

    // Date
    const date = document.querySelector(".articleBlog time");
    date.dateTime = blog.date;
    date.textContent = formatDate(blog.date);

    // Tags
    const tagContainer = document.querySelector(
        ".articleBlog .tagContainer"
    );

    blog.tags.forEach(tag => {
        const tagElement = document.createElement("li");
        tagElement.textContent = tag;

        tagContainer.appendChild(tagElement);
    });
}

function formatDate(dateString) {
    const date = new Date(dateString + "T00:00:00");

    const day = date.getDate();

    const month = date.toLocaleString("en-US", {
        month: "long"
    });

    const year = date.getFullYear();

    return `${getOrdinal(day)} ${month} ${year}`;
}


function getOrdinal(day) {
    if (day >= 11 && day <= 13) {
        return `${day}th`;
    }

    switch (day % 10) {
        case 1:
            return `${day}st`;
        case 2:
            return `${day}nd`;
        case 3:
            return `${day}rd`;
        default:
            return `${day}th`;
    }
}

function generateBlogNavigation() {
    const submenu = document.querySelector(".nav-submenu");
    const subheadings = document.querySelectorAll(
        ".articleBlog .subheading"
    );

    if (!submenu) return;

    // Clear existing navigation
    submenu.innerHTML = "";

    subheadings.forEach((heading, index) => {

        // Generate an ID if the heading doesn't have one
        if (!heading.id) {
            heading.id = `subheading-${index + 1}`;
        }

        // List item
        const listItem = document.createElement("li");

        // Link
        const link = document.createElement("a");
        link.classList.add("nav-sublink");
        link.href = `#${heading.id}`;
        link.textContent = heading.textContent;

        // Indicator
        const indicator = document.createElement("div");
        indicator.classList.add("nav-sublink-indicator");

        const diamond = document.createElement("div");
        diamond.classList.add("diamond");

        indicator.appendChild(diamond);

        // Assemble
        listItem.appendChild(link);
        listItem.appendChild(indicator);

        submenu.appendChild(listItem);
    });
}


function calculateReadingTime() {
    const article = document.querySelector(".articleBlog");
    const readingTime = document.querySelector(".readingTime");

    if (!article || !readingTime) return;

    // Clone the article so we can exclude non-article content.
    const content = article.cloneNode(true);

    content.querySelectorAll(
        ".title, .articleMeta, footer, script, style, h3"
    ).forEach(element => element.remove());

    // Count the words in the remaining article.
    const text = content.textContent.trim();
    const wordCount = text
        ? text.split(/\s+/).length
        : 0;

    // 200wpm
    const wordsPerMinute = 200;
    const minutes = Math.max(
        1,
        Math.ceil(wordCount / wordsPerMinute)
    );

    readingTime.textContent = `${minutes} min read`;
}

// Create that footer part so I don't have to
function generateBlogFooter() {
    const article = document.querySelector(".articleBlog");

    if (!article) return;

    // Prevent duplicate footers
    if (article.querySelector(".articleFooter")) return;

    // Footer
    const footer = document.createElement("footer");
    footer.classList.add("articleFooter");

    // Heading
    const heading = document.createElement("h1");
    heading.textContent = "Written with love, Q.A 🦦";

    // Paragraph
    const paragraph = document.createElement("p");
    paragraph.append("Thanks for reading! You can go back to ");

    // Blog link
    const link = document.createElement("a");
    link.href = "../fieldnotes.html";
    link.textContent = "Fieldnotes";

    paragraph.append(link, ", or look around!");

    // Assemble footer
    footer.append(heading, paragraph);

    // Append to the bottom of the article
    article.appendChild(footer);
}

calculateReadingTime();
loadBlogArticle();
generateBlogNavigation();
generateBlogFooter();