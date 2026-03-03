let contacts = [];
let editingId = null;
let searchTerm = "";

// DOM Elements
const contactForm = document.getElementById("contactForm");
const formTitle = document.getElementById("formTitle");
const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");
const editIdInput = document.getElementById("editId");
const searchInput = document.getElementById("searchInput");
const contactsList = document.getElementById("contactsList");
const contactsCount = document.getElementById("contactsCount");
const noContacts = document.getElementById("noContacts");
const message = document.getElementById("message");

// ------------------ Mock Fetch API Layer ------------------

async function apiGetContacts() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([...contacts]);
    }, 400);
  });
}

async function apiCreateContact(contactData) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const newContact = {
        id: Date.now(),
        ...contactData,
        createdAt: new Date().toISOString(),
      };
      contacts.unshift(newContact);
      resolve(newContact);
    }, 400);
  });
}

async function apiUpdateContact(id, contactData) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const index = contacts.findIndex((c) => c.id === id);
      if (index === -1) {
        reject(new Error("Contact not found"));
        return;
      }
      contacts[index] = {
        ...contacts[index],
        ...contactData,
        updatedAt: new Date().toISOString(),
      };
      resolve(contacts[index]);
    }, 400);
  });
}

async function apiDeleteContact(id) {
  return new Promise((resolve) => {
    setTimeout(() => {
      contacts = contacts.filter((c) => c.id !== id);
      resolve();
    }, 400);
  });
}

// ------------------ App Init ------------------
document.addEventListener("DOMContentLoaded", function () {
  loadContacts();
  contactForm.addEventListener("submit", handleFormSubmit);
  searchInput.addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
      e.preventDefault();
      searchContacts();
    }
  });
});

// ------------------ View All Contacts Function ------------------
function viewAllContacts() {
  searchInput.value = "";
  searchTerm = "";
  showMessage("Showing all contacts", "success");
  loadContacts();
}

// ------------------ Helpers ------------------
function showMessage(text, type = "success") {
  message.textContent = text;
  message.className = `message ${type}`;
  message.style.display = "block";
  setTimeout(() => {
    message.style.display = "none";
  }, 2000);
}

// ------------------ Load & Display ------------------
async function loadContacts() {
  try {
    const allContacts = await apiGetContacts();
    const filteredContacts = searchTerm
      ? allContacts.filter(
          (contact) =>
            contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            contact.phone.includes(searchTerm),
        )
      : allContacts;

    displayContacts(filteredContacts);
    updateContactsCount(filteredContacts.length);
  } catch (error) {
    console.error("Error loading contacts:", error);
    showMessage("Error loading contacts", "error");
  }
}

function displayContacts(contactsToShow) {
  if (contactsToShow.length === 0) {
    contactsList.innerHTML = "";
    noContacts.style.display = "block";
    return;
  }

  noContacts.style.display = "none";
  contactsList.innerHTML = contactsToShow
    .map(
      (contact) => `
        <div class="contact-card" data-id="${contact.id}">
            <div class="contact-name">${contact.name}</div>
            <div class="contact-phone">${contact.phone}</div>
            ${
              contact.email
                ? `<div class="contact-email">${contact.email}</div>`
                : ""
            }
            <div class="contact-actions">
                <button class="edit-btn" onclick="editContact(${contact.id})"> Edit</button>
                <button class="delete-btn" onclick="deleteContact(${contact.id})">Delete</button>
            </div>
        </div>
    `,
    )
    .join("");
}

function updateContactsCount(count) {
  contactsCount.textContent = count;
}

// ------------------ Form Submit ------------------
async function handleFormSubmit(e) {
  e.preventDefault();

  const name = document.getElementById("name").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const email = document.getElementById("email").value.trim();

  if (!name || !phone) {
    showMessage("Please fill name and phone", "error");
    return;
  }

  if (phone.length < 10) {
    showMessage("Phone number must be at least 10 digits", "error");
    return;
  }

  const contactData = { name, phone, email };

  try {
    if (editingId) {
      await apiUpdateContact(editingId, contactData);
      showMessage("Contact updated successfully!");
    } else {
      await apiCreateContact(contactData);
      showMessage("Contact added successfully!");
    }

    resetForm();
    loadContacts();
  } catch (error) {
    console.error("Error saving contact:", error);
    showMessage("Error saving contact", "error");
  }
}

// ------------------ CRUD Operations ------------------
function editContact(id) {
  const contact = contacts.find((c) => c.id === id);
  if (contact) {
    editingId = id;
    document.getElementById("name").value = contact.name;
    document.getElementById("phone").value = contact.phone;
    document.getElementById("email").value = contact.email || "";
    editIdInput.value = id;

    formTitle.textContent = "Edit Contact";
    submitBtn.textContent = "Update Contact";
    cancelBtn.style.display = "inline-block";
    document.getElementById("name").focus();
  }
}

function cancelEdit() {
  resetForm();
}

function resetForm() {
  editingId = null;
  contactForm.reset();
  editIdInput.value = "";
  formTitle.textContent = "Add New Contact";
  submitBtn.textContent = "Add Contact";
  cancelBtn.style.display = "none";
}

async function deleteContact(id) {
  if (!confirm("Are you sure you want to delete this contact?")) {
    return;
  }

  try {
    await apiDeleteContact(id);
    showMessage("Contact deleted successfully!");
    loadContacts();
  } catch (error) {
    console.error("Error deleting contact:", error);
    showMessage("Error deleting contact", "error");
  }
}

// ------------------ Search Functions ------------------
function searchContacts() {
  searchTerm = searchInput.value.trim();
  if (searchTerm) {
    loadContacts();
  } else {
    viewAllContacts();
  }
}

function clearSearch() {
  searchInput.value = "";
  searchTerm = "";
  loadContacts();
}
