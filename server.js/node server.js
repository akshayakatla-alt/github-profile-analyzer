const express = require("express");
const axios = require("axios");
const mysql = require("mysql2");

const app = express();

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "github_analyzer"
});

db.connect((err) => {
  if (err) {
    console.log("Database connection failed");
  } else {
    console.log("MySQL Connected");
  }
});

app.get("/", (req, res) => {
  res.send("GitHub Profile Analyzer API Running");
});

app.get("/github/:username", async (req, res) => {
  try {
    const username = req.params.username;

    const response = await axios.get(
      `https://api.github.com/users/${username}`
    );

    const user = response.data;

    const sql = `
      INSERT INTO github_users
      (username, name, followers, following, public_repos)
      VALUES (?, ?, ?, ?, ?)
    `;

    db.query(
      sql,
      [
        user.login,
        user.name,
        user.followers,
        user.following,
        user.public_repos
      ],
      (err, result) => {
        if (err) {
          console.log(err);
        } else {
          console.log("Data inserted into MySQL");
        }
      }
    );

    res.json({
      username: user.login,
      name: user.name,
      followers: user.followers,
      following: user.following,
      public_repos: user.public_repos,
      profile_url: user.html_url,
      avatar: user.avatar_url
    });

  } catch (error) {
    res.status(500).json({
      message: "Error fetching GitHub profile"
    });
  }
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});