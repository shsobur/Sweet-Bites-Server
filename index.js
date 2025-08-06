const express = require("express");
const app = express();
const cors = require("cors");
require("dotenv").config();
const port = process.env.PORT || 5000;
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");

// MongoDB Connection__
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.g4yea9q.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;
// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

// Middleware__
app.use(cors());
app.use(express.json());

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    // await client.connect();

    const recipesCollections = client.db("bites").collection("recipes");

    // Get all recipes__
    app.get("/all-recipes", async (req, res) => {
      try {
        const categoryName = req.query;
        let query = {};

        if (categoryName.category !== "All") {
          query = categoryName;
        }

        const result = await recipesCollections.find(query).toArray();
        res.send(result);
      } catch (error) {
        console.error("Error fetching recipes:", error);
        res.status(500).send({ message: "Internal Server Error" });
      }
    });

    // Get limited recipes__
    app.get("/top-recipes", async (req, res) => {
      try {
        const query = { like_count: -1 };
        const result = await recipesCollections
          .find()
          .sort(query)
          .limit(6)
          .toArray();
        res.send(result);
      } catch (error) {
        console.error("Error fetching top recipes:", error);
        res.status(500).send({ message: "Internal Server Error" });
      }
    });

    // Post new recipes__
    app.post("/add-recipes", async (req, res) => {
      try {
        const newRecipesData = req.body;
        const result = await recipesCollections.insertOne(newRecipesData);
        res.send(result);
      } catch (error) {
        console.error("Error adding new recipe:", error);
        res.status(500).send({ message: "Internal Server Error" });
      }
    });

    // Get use recipes__
    app.get("/my-recipes/:email", async (req, res) => {
      try {
        const email = req.params.email;
        const query = { user_email: email };
        const result = await recipesCollections.find(query).toArray();
        res.send(result);
      } catch (error) {
        console.error("Error fetching user's recipes:", error);
        res.status(500).send({ message: "Internal Server Error" });
      }
    });

    // Get recipe data__
    app.get("/recipe-data/:id", async (req, res) => {
      try {
        const id = req.params.id;
        const query = { _id: new ObjectId(id) };
        const result = await recipesCollections.findOne(query);
        res.send(result);
      } catch (error) {
        console.error("Error fetching recipe data by ID:", error);
        res.status(500).send({ message: "Internal Server Error" });
      }
    });

    // Update recipe data__
    app.put("/recipe-update-data/:id", async (req, res) => {
      try {
        const recipeId = req.params.id;
        const filter = { _id: new ObjectId(recipeId) };
        const recipeData = req.body;
        const updatedDoc = {
          $set: recipeData,
        };
        const result = await recipesCollections.updateOne(filter, updatedDoc);
        res.send(result);
      } catch (error) {
        console.error("Error updating recipe data:", error);
        res.status(500).send({ message: "Internal Server Error" });
      }
    });

    // Update recipe like__
    app.patch("/recipe-like-count/:id", async (req, res) => {
      try {
        const recipeId = req.params.id;
        const likeCount = Number(req.body.like_count);
        const filter = { _id: new ObjectId(recipeId) };
        const updatedDoc = {
          $set: { like_count: likeCount },
        };
        const result = await recipesCollections.updateOne(filter, updatedDoc);
        res.send(result);
      } catch (error) {
        console.error("Error updating like count:", error);
        res.status(500).send({ message: "Internal Server Error" });
      }
    });

    // Delete recipe__
    app.delete("/recipe-delete/:id", async (req, res) => {
      try {
        const recipeId = req.params.id;
        const query = { _id: new ObjectId(recipeId) };
        const result = await recipesCollections.deleteOne(query);
        res.send(result);
      } catch (error) {
        console.error("Error deleting recipe:", error);
        res.status(500).send({ message: "Internal Server Error" });
      }
    });

    // Send a ping to confirm a successful connection
    // await client.db("admin").command({ ping: 1 });
    // console.log(
    //   "Pinged your deployment. You successfully connected to MongoDB!"
    // );
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  const result = "Bites server is running";
  res.send(result);
});

app.listen(port, () => {
  console.log(`Bites server is running in ${port} port`);
});