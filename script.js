
// NORTH STAR BAKERY - PRODUCT FAVORITES

const bakeryProducts = [
    { id: "signature-loaf", name: "Signature Loaf" },
    { id: "artisan-bread", name: "Artisan Bread" },
    { id: "pastry-selection", name: "Bakery Pastry Selection" },
    { id: "specialty-treats", name: "Specialty Treats" },
    { id: "celebration-cakes", name: "Celebration Cakes" },
    { id: "custom-cakes", name: "Custom Cakes" }
];

const storageKey = "northStarFavorites";
let favorites = [];
let storageAvailable = true;

// Load saved favorites.
function loadFavorites() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(storageKey)
        );

        if (Array.isArray(saved)) {
            favorites = [...new Set(saved.filter(id =>
                bakeryProducts.some(p => p.id === id)
            ))];
        }
    } catch (error) {
        storageAvailable = false;
    }
}

// Save favorites in the browser.
function saveFavorites() {
    try {
        localStorage.setItem(
            storageKey,
            JSON.stringify(favorites)
        );

        storageAvailable = true;
    } catch (error) {
        storageAvailable = false;
    }
}

// Update heart buttons.
function updateFavoriteButtons() {
    document.querySelectorAll(".favorite-button")
        .forEach(button => {

        const product = bakeryProducts.find(
            p => p.id === button.dataset.favorite
        );

        if (!product) return;

        const isFavorite = favorites.includes(product.id);

        button.innerHTML = `
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>
            </svg>
        `;

        button.setAttribute(
            "aria-pressed",
            String(isFavorite)
        );

        button.setAttribute(
            "aria-label",
            "Favorite " + product.name
        );

        button.removeAttribute("title");
    });
}

// Display saved products.
function updateFavoritesList() {
    const list = document.getElementById("favorites-list");
    const count = document.getElementById("favorites-count");
    const note = document.getElementById("favorites-storage-note");

    if (!list || !count) return;

    list.replaceChildren();

    bakeryProducts
        .filter(product => favorites.includes(product.id))
        .forEach(product => {

            const item = document.createElement("li");

            const name = document.createElement("span");
            name.textContent = product.name;

            const remove = document.createElement("button");
            remove.type = "button";
            remove.className = "favorite-remove";
            remove.textContent = "×";

            remove.setAttribute(
                "aria-label",
                "Remove " + product.name
            );

            remove.addEventListener("click", function() {
                toggleFavorite(product.id);

                document.querySelector(
                    `[data-favorite="${product.id}"]`
                )?.focus();
            });

            item.append(name, remove);
            list.append(item);
        });

    count.textContent = favorites.length
        ? `${favorites.length} saved favorite${favorites.length === 1 ? "" : "s"}`
        : "Your favorite treats will appear here.";

    if (note) {
        note.textContent = storageAvailable
            ? ""
            : "Favorites may not be saved after refreshing.";
    }
}

// Add or remove a favorite.
function toggleFavorite(id) {
    if (!bakeryProducts.some(p => p.id === id)) return;

    if (favorites.includes(id)) {
        favorites = favorites.filter(value => value !== id);
    } else {
        favorites.push(id);
    }

    saveFavorites();
    updateFavoriteButtons();
    updateFavoritesList();
}

// Initialize favorites.
function initializeFavorites() {
    loadFavorites();

    document.querySelectorAll(".favorite-button")
        .forEach(button => {

        button.addEventListener("click", function() {
            toggleFavorite(button.dataset.favorite);
        });
    });

    updateFavoriteButtons();
    updateFavoritesList();
}

if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        initializeFavorites
    );
} else {
    initializeFavorites();
}

// =========================================
// NORTH STAR BAKERY - CONTACT FORM VALIDATION
// =========================================

function initializeContactForm() {

    const form = document.getElementById("bakery-contact-form");

    if (!form) return;

    form.noValidate = true;

    const name = document.getElementById("customer-name");
    const email = document.getElementById("customer-email");
    const topic = document.getElementById("message-topic");
    const message = document.getElementById("customer-message");
    const feedback = document.getElementById("form-feedback");

    // Display validation errors.
    function showError(field, errorId, text) {

        const error = document.getElementById(errorId);

        error.textContent = text;
        error.style.color = "#B83C3C";
        error.style.fontSize = "13px";
        error.style.marginTop = "6px";

        field.style.borderColor = "#B83C3C";
        field.setAttribute("aria-invalid", "true");
    }

    // Clear validation errors.
    function clearError(field, errorId) {

        document.getElementById(errorId).textContent = "";

        field.style.borderColor = "";
        field.removeAttribute("aria-invalid");
    }

    // Form validation rules.
    const fields = [
        {
            field: name,
            errorId: "name-error",
            validate: () => name.value.trim()
                ? ""
                : "Please enter your name."
        },
        {
            field: email,
            errorId: "email-error",
            validate: () => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())
                ? ""
                : "Please enter a valid email address."
        },
        {
            field: topic,
            errorId: "topic-error",
            validate: () => topic.value
                ? ""
                : "Please select a topic."
        },
        {
            field: message,
            errorId: "message-error",
            validate: () => message.value.trim().length >= 10
                ? ""
                : "Please enter at least 10 characters."
        }
    ];

    function validateField(item) {

        const errorMessage = item.validate();

        if (errorMessage) {
            showError(item.field, item.errorId, errorMessage);
            return false;
        }

        clearError(item.field, item.errorId);
        return true;
    }

    // Update errors as customers correct their information.
    fields.forEach(item => {

        function handleCorrection() {

            feedback.hidden = true;

            if (item.field.hasAttribute("aria-invalid")) {
                validateField(item);
            }
        }

        item.field.addEventListener("input", handleCorrection);
        item.field.addEventListener("change", handleCorrection);
    });

    // Handle form submission.
    form.addEventListener("submit", function(event) {

        // Prevent the browser from opening an error page.
        event.preventDefault();

        feedback.hidden = true;

        let firstInvalidField = null;

        fields.forEach(item => {

            if (!validateField(item) && !firstInvalidField) {
                firstInvalidField = item.field;
            }
        });

        if (firstInvalidField) {
            firstInvalidField.focus();
            return;
        }

        // Display successful validation.
        feedback.hidden = false;

        feedback.textContent =
            "Thank you for reaching out to North Star Bakery! Your information has been successfully validated. This demonstration does not send messages.";

        feedback.style.backgroundColor = "#EDF4E8";
        feedback.style.color = "#41633A";
        feedback.style.border = "1px solid #B8CBAE";
        feedback.style.borderRadius = "5px";
        feedback.style.padding = "15px";
        feedback.style.marginTop = "20px";
        feedback.style.fontSize = "14px";

        form.reset();
    });
}

// Initialize contact form.
if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        initializeContactForm
    );
} else {
    initializeContactForm();
}
