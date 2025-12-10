// NPM Package
const mongoose = require("mongoose");
require("dotenv").config();

const uri = process.env.MONGO_URI;

const connectDb = async () => {
  mongoose
    .connect(uri)
    .then(() => {
      console.log("Connection Created");
    })
    .catch((error) => {
      console.log("Error ocurred while connecting DB", error);
    });
};

module.exports = connectDb;
