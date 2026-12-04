const form = document.querySelector("#product-form");
const productList = document.querySelector("#product-list");
const emptyState = document.querySelector("#empty-state");
const productCount = document.querySelector("#product-count");
const formTitle = document.querySelector("#form-title");
const submitButton = document.querySelector("#submit-button");
const cancelButton = document.querySelector("#cancel-button");
const formFeedback = document.querySelector("#form-feedback");
const catalogMessage = document.querySelector("#catalog-message");
const connectionStatus = document.querySelector("#connection-status");
const connectionLabel = document.querySelector("#connection-label");

let editingId = null;

async function request(path, options = {}) {
    let response;
    try {
        response = await fetch(path, options);
    } catch {
        throw new Error("No se pudo conectar con la API. Comprueba que la aplicación esté iniciada.");
    }

    const contentType = response.headers.get("content-type") || "";
    const body = contentType.includes("application/json") ? await response.json() : null;

    if (!response.ok) {
        throw new Error(body?.message || `La solicitud falló (${response.status}).`);
    }

    return body;
}

function setConnectionStatus(connected) {
    connectionStatus.classList.toggle("is-connected", connected);
    connectionStatus.classList.toggle("is-disconnected", !connected);
    connectionLabel.textContent = connected ? "API conectada" : "API no disponible";
}

function showFeedback(element, message, isError = false) {
    element.textContent = message;
    element.classList.toggle("is-error", isError);
}

function createCell(className, text) {
    const cell = document.createElement("td");
    if (className) {
        cell.className = className;
    }
    cell.textContent = text;
    return cell;
}

function createProductRow(product) {
    const row = document.createElement("tr");
    const nameCell = document.createElement("td");
    const name = document.createElement("span");
    name.className = "product-name";
    name.textContent = product.nombre;
    nameCell.append(name);

    if (product.descripcion) {
        const description = document.createElement("span");
        description.className = "product-description";
        description.textContent = product.descripcion;
        nameCell.append(description);
    }

    const formattedPrice = new Intl.NumberFormat("es-AR", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(Number(product.precio));

    row.append(nameCell);
    row.append(createCell("product-price", formattedPrice));
    row.append(createCell("", String(product.stock)));

    const actionsCell = document.createElement("td");
    const actions = document.createElement("div");
    actions.className = "row-actions";

    const editButton = document.createElement("button");
    editButton.className = "button button-small";
    editButton.type = "button";
    editButton.textContent = "Editar";
    editButton.setAttribute("aria-label", `Editar ${product.nombre}`);
    editButton.addEventListener("click", () => beginEditing(product));

    const deleteButton = document.createElement("button");
    deleteButton.className = "button button-small button-danger";
    deleteButton.type = "button";
    deleteButton.textContent = "Eliminar";
    deleteButton.setAttribute("aria-label", `Eliminar ${product.nombre}`);
    deleteButton.addEventListener("click", () => deleteProduct(product));

    actions.append(editButton, deleteButton);
    actionsCell.append(actions);
    row.append(actionsCell);

    return row;
}

function renderProducts(products) {
    const fragment = document.createDocumentFragment();
    products.forEach((product) => fragment.append(createProductRow(product)));
    productList.replaceChildren(fragment);

    const count = products.length;
    productCount.textContent = `${count} ${count === 1 ? "producto" : "productos"}`;
    emptyState.hidden = count > 0;
}

async function loadProducts() {
    const products = await request("/api/productos");
    renderProducts(products);
    setConnectionStatus(true);
    showFeedback(catalogMessage, "");
}

function beginEditing(product) {
    editingId = product.id;
    form.elements.nombre.value = product.nombre;
    form.elements.descripcion.value = product.descripcion || "";
    form.elements.precio.value = product.precio;
    form.elements.stock.value = product.stock;
    formTitle.textContent = `Editar producto #${product.id}`;
    submitButton.textContent = "Guardar cambios";
    cancelButton.hidden = false;
    showFeedback(formFeedback, "");
    form.elements.nombre.focus();
}

function resetForm() {
    editingId = null;
    form.reset();
    formTitle.textContent = "Agregar producto";
    submitButton.textContent = "Guardar producto";
    cancelButton.hidden = true;
    showFeedback(formFeedback, "");
}

async function deleteProduct(product) {
    const confirmed = window.confirm(`¿Eliminar "${product.nombre}"? Esta acción no se puede deshacer.`);
    if (!confirmed) {
        return;
    }

    try {
        await request(`/api/productos/${product.id}`, { method: "DELETE" });
        if (editingId === product.id) {
            resetForm();
        }
        await loadProducts();
        showFeedback(catalogMessage, `Se eliminó "${product.nombre}".`);
    } catch (error) {
        setConnectionStatus(false);
        showFeedback(catalogMessage, error.message, true);
    }
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const data = new FormData(form);
    const product = {
        nombre: data.get("nombre").trim(),
        descripcion: data.get("descripcion").trim() || null,
        precio: Number(data.get("precio")),
        stock: Number(data.get("stock"))
    };
    const wasEditing = editingId !== null;
    const path = wasEditing ? `/api/productos/${editingId}` : "/api/productos";

    try {
        await request(path, {
            method: wasEditing ? "PUT" : "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(product)
        });
        resetForm();

        try {
            await loadProducts();
            showFeedback(formFeedback, wasEditing ? "Producto actualizado." : "Producto creado.");
        } catch (error) {
            setConnectionStatus(false);
            showFeedback(formFeedback, `Se guardó, pero no se pudo actualizar la lista: ${error.message}`, true);
        }
    } catch (error) {
        showFeedback(formFeedback, error.message, true);
    }
});

cancelButton.addEventListener("click", resetForm);

loadProducts().catch((error) => {
    setConnectionStatus(false);
    showFeedback(catalogMessage, error.message, true);
});
