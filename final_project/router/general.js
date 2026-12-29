const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

const BASE_URL = process.env.BOOK_API_URL || "http://localhost:5000";

// Register a new user
public_users.post("/register", (req, res) => {
  const { username, password } = req.body || {};

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required." });
  }

  if (isValid(username)) {
    return res.status(409).json({ message: "Username already exists." });
  }

  users.push({ username, password });
  return res.status(201).json({ message: "User successfully registered. Now you can login" });
});

// Get the book list available in the shop
public_users.get('/', function (req, res) {
  return res.status(200).send(JSON.stringify({ books }, null, 4));
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  const book = books[isbn];

  if (!book) {
    return res.status(404).json({ message: `Book with ISBN ${isbn} not found.` });
  }

  return res.status(200).json(book);
});

// Get book details based on author
public_users.get('/author/:author', function (req, res) {
  const author = req.params.author.toLowerCase();
  const matches = {};

  Object.keys(books).forEach((key) => {
    if (books[key].author.toLowerCase() === author) {
      matches[key] = books[key];
    }
  });

  if (Object.keys(matches).length === 0) {
    return res.status(404).json({ message: `No books found for author: ${req.params.author}` });
  }

  return res.status(200).json({ booksbyauthor: matches });
});

// Get all books based on title
public_users.get('/title/:title', function (req, res) {
  const title = req.params.title.toLowerCase();
  const matches = {};

  Object.keys(books).forEach((key) => {
    if (books[key].title.toLowerCase() === title) {
      matches[key] = books[key];
    }
  });

  if (Object.keys(matches).length === 0) {
    return res.status(404).json({ message: `No books found with title: ${req.params.title}` });
  }

  return res.status(200).json({ booksbytitle: matches });
});

// Get book review
public_users.get('/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  const book = books[isbn];

  if (!book) {
    return res.status(404).json({ message: `Book with ISBN ${isbn} not found.` });
  }

  return res.status(200).json(book.reviews);
});

// --- Task 10: Axios Async / Promise Helpers ---

// Task 10a: Get all books using async/await with Axios
async function getAllBooksAsync() {
  const response = await axios.get(`${BASE_URL}/`);
  return response.data;
}

// Task 10b: Get book by ISBN using Promises with Axios
function getBookByISBNPromise(isbn) {
  return axios.get(`${BASE_URL}/isbn/${encodeURIComponent(isbn)}`)
    .then((response) => response.data);
}

// Task 10c: Get books by author using async/await with Axios
async function getBooksByAuthorAsync(author) {
  const response = await axios.get(`${BASE_URL}/author/${encodeURIComponent(author)}`);
  return response.data;
}

// Task 10d: Get books by title using async/await with Axios
async function getBooksByTitleAsync(title) {
  const response = await axios.get(`${BASE_URL}/title/${encodeURIComponent(title)}`);
  return response.data;
}

// Optional verification routes for the Axios helpers
public_users.get('/async/books', async (req, res) => {
  try {
    const data = await getAllBooksAsync();
    return res.status(200).json(data);
  } catch (err) {
    return res.status(err.response?.status || 500).json({ message: err.message });
  }
});

public_users.get('/async/isbn/:isbn', (req, res) => {
  getBookByISBNPromise(req.params.isbn)
    .then((data) => res.status(200).json(data))
    .catch((err) => res.status(err.response?.status || 500).json({ message: err.message }));
});

public_users.get('/async/author/:author', async (req, res) => {
  try {
    const data = await getBooksByAuthorAsync(req.params.author);
    return res.status(200).json(data);
  } catch (err) {
    return res.status(err.response?.status || 500).json({ message: err.message });
  }
});

public_users.get('/async/title/:title', async (req, res) => {
  try {
    const data = await getBooksByTitleAsync(req.params.title);
    return res.status(200).json(data);
  } catch (err) {
    return res.status(err.response?.status || 500).json({ message: err.message });
  }
});

module.exports.general = public_users;
