const express = require("express");
const cors = require("cors");
require("dotenv").config();
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB URI
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASSWORD}@cluster0.3lourmh.mongodb.net/?appName=Cluster0`;

// MongoDB Client
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

app.get("/", (req, res) => {
  res.send("Smart Server is Running !");
});

async function run() {
  try {
    await client.connect();

    const db = client.db("smart_db");
    const productsCollection = db.collection("products");
    const bidsCollection = db.collection("bids");
    const usersCollection = db.collection("users");

    // Users APIs Post
    app.post("/users", async (req, res) => {
      const newUser = req.body;
      console.log(newUser);
      const email = req.body.email;
      const query = { email: email };
      const existingUser = await usersCollection.findOne(query);
      if (existingUser) {
        res.send({
          message: "User already exits. Do not need to insert again",
        });
      } else {
        const result = await usersCollection.insertOne(newUser);
        res.send(result);
      }
      // const result = await usersCollection.insertOne(newUser);
      // res.send(result);
    });

    // Create Product APIs Get
    app.get("/products", async (req, res) => {
      //   const projectFields = { title: 1, price_min: 1, Price_max: 1, image: 1 };
      //   const projectFields = { _id: 0, title: 1 };
      //   const cursor = productsCollection.find();
      //   const cursor = productsCollection.find().sort({ price_min: 1 });
      //   const cursor = productsCollection.find().sort({ price_min: -1 });
      //   const cursor = productsCollection.find().sort({ price_min: -1 }).limit(5);
      //   const cursor = productsCollection
      //     .find()
      //     .sort({ price_min: -1 })
      //     .skip(3)
      //     .limit(3)
      //     .project(projectFields);
      console.log(req.query);
      const email = req.query.email;
      const query = {};
      if (email) {
        query.email = email;
      }

      const cursor = productsCollection.find(query);
      const result = await cursor.toArray();
      res.send(result);
    });

    // Create latest Product APIs Get
    app.get("/latest-products", async (req, res) => {
      const cursor = productsCollection
        .find()
        .sort({
          created_at: -1,
        })
        .limit(8);
      const result = await cursor.toArray();
      res.send(result);
    });

    // Create Product APIs Get ( Find Single Documents )
    app.get("/products/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await productsCollection.findOne(query);
      res.send(result);
    });

    // Create Product APIs Post
    app.post("/products", async (req, res) => {
      const newProduct = req.body;
      const result = await productsCollection.insertOne(newProduct);
      res.send(result);
    });

    // Create Product APIs Patch
    app.patch("/products/:id", async (req, res) => {
      const id = req.params.id;
      const updatedProduct = req.body;
      const query = { _id: new ObjectId(id) };
      const update = {
        // $set: updatedProduct, all change
        $set: {
          name: updatedProduct.name,
          price: updatedProduct.price,
        },
      };
      const options = {};
      const result = await productsCollection.updateOne(query, update, options);
      res.send(result);
    });

    // Create Product APIs Delete
    app.delete("/products/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await productsCollection.deleteOne(query);
      res.send(result);
    });

    // Bids Api => Create Get
    app.get("/bids", async (req, res) => {
      const email = req.query.email;
      const query = {};
      if (email) {
        query.buyer_email = email;
      }

      const cursor = bidsCollection.find(query);
      const result = await cursor.toArray();
      res.send(result);
    });

    //
    // app.get("/bids", async (req, res) => {
    //   const query = {};
    //   if (query.email) {
    //     query.buyer_email = email;
    //   }

      const cursor = bidsCollection.find(query);
      const result = await cursor.toArray();
      res.send(result);
    });

    //
    app.get("/products/bids/:productId", async (req, res) => {
      const productId = req.params.productId;
      const query = { product: productId };
      // const cursor = bidsCollection.find(query);
      const cursor = bidsCollection.find(query).sort({ bid_price: -1 });
      const result = await cursor.toArray();
      res.send(result);
    });

    // Bids Api => Create Post
    app.post("/bids", async (req, res) => {
      const newBid = req.body;
      newBid.bid_price = parseFloat(newBid.bid_price);
      const result = await bidsCollection.insertOne(newBid);
      res.send(result);
    });

    // Bids Api => Create Patch

    // Bids Api => Create Delete
    app.delete("/bids/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await bidsCollection.deleteOne(query);
      res.send(result);
    });

    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
    // await client.close();
  }
}
run().catch(console.dir);

app.listen(port, () => {
  console.log(`Server is Running on port ${port}`);
});

//
// client
//   .connect()
//   .then(() => {
//     app.listen(port, () => {
//       console.log(`Server is Running now on port ${port}`);
//     });
//   })
//   .catch(console.dir);
