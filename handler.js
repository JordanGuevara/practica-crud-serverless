const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");

const {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  ScanCommand,
  UpdateCommand,
  DeleteCommand
} = require("@aws-sdk/lib-dynamodb");

const express = require("express");
const serverless = require("serverless-http");

const app = express();

const ITEM_TABLE = process.env.ITEM_TABLE;
const USER_TABLE = process.env.USER_TABLE;
const client = new DynamoDBClient();
const docClient = DynamoDBDocumentClient.from(client);

app.use(express.json());

// Items API: metodos para manejar items

app.get("/items", async (req, res) => {
  const command = new ScanCommand({ TableName: ITEM_TABLE });
  try {
    const { Items } = await docClient.send(command);
    res.status(200).json(Items);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "No se pudieron obtener los items" });
  }
});


app.post("/items", async (req, res) => {
  const { itemId, name, price, description, userId} = req.body;
  if (typeof itemId !== "string") {
    res.status(400).json({ error: '"itemId" must be a string' });
  } else if (typeof name !== "string") {
    res.status(400).json({ error: '"name" must be a string' });
  } else if (typeof price !== "number") {
    res.status(400).json({ error: '"price" must be a number' });
  } else if (typeof description !== "string") {
    res.status(400).json({ error: '"description" must be a string' });
  }  else if (typeof userId !== "string") {
    res.status(400).json({ error: '"userId" must be a string' });
  }

  const params = {
    TableName: ITEM_TABLE,
    Item: { itemId, name, price, description, userId },
  };

  try {
    const command = new PutCommand(params);
    await docClient.send(command);
    res.json({ itemId, name, price, description, userId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not create user" });
  }
});
app.put("/items/:itemId", async (req, res) => {
  const { name, price, description } = req.body;
  if (!name) return res.status(400).json({ "Mensaje": '"name" es requerido' });
  if (!price) return res.status(400).json({ "Mensaje": '"price" es requerido' });
  if (!description) return res.status(400).json({ "Mensaje": '"description" es requerido' });
  if (!userId) return res.status(400).json({ "Mensaje": '"userId" es requerido' });
  const params = {
    TableName: ITEM_TABLE,
    Key: {itemId: req.params.itemId,},
    UpdateExpression: "set #name = :name, #price = :price, #description = :description",
    ExpressionAttributeNames: {"#name": "name", "#price": "price", "#description": "description"},
    ExpressionAttributeValues: {":name": name, ":price": price, ":description": description},
    ReturnValues: "ALL_NEW",
  };
  try {
    const command = new UpdateCommand(params);
    const result = await docClient.send(command);
    res.status(200).json(result.Attributes);
  } catch (error) {
    console.log("Error: " + error);
    res.status(500).json({ error: "No se puede actualizar item" });
  }
});

app.delete("/items/:itemId", async (req, res) => {
 const params = {
    TableName: ITEM_TABLE,
    Key: { itemId: req.params.itemId },
  };
  try {
    const command = new DeleteCommand(params);
    await docClient.send(command);
    res.status(200).json({ "Mensaje": "Item eliminado exitosamente" });
  } catch (error) {
    console.log("Error: " + error);
    res.status(500).json({ error: "No se puede eliminar item" });
  }

});

// Usuarios API: metodos para manejar usuarios
app.get("/users", async (req, res) => {
  const command = new ScanCommand({ TableName: USER_TABLE });
  try {
    const { Items } = await docClient.send(command);
    res.status(200).json(Items);
  } catch (error) {
    console.log(error);
    res.status(400).json({ error: "No se pudo extraer los datos." });
  }
});

app.post("/users", async (req, res) => {
  const { userId, name, email } = req.body;
  if (typeof userId !== "string") {
    res.status(400).json({ error: '"userId" must be a string' });
  }
  if (typeof name !== "string") {
    res.status(400).json({ error: '"name" must be a string' });
  }
  if (typeof email !== "string") {
    res.status(400).json({ error: '"email" must be a string' });
  }

  const params = {
    TableName: USER_TABLE,
    Item: { userId, name, email },
  };
  
  try {
    const command = new PutCommand(params);
    await docClient.send(command);
    res.status(201).json({ userId, name, email });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Could not create user" });
  }
});


app.put("/users/:userId", async (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ "Mensaje": '"name" es requerido' });
  const params = {
    TableName: USERS_TABLE,
    Key: {userId: req.params.userId,},
    UpdateExpression: "set #name = :name",
    ExpressionAttributeNames: {"#name": "name",},
    ExpressionAttributeValues: {":name": name,},
    ReturnValues: "ALL_NEW",
  };
  try {
    const command = new UpdateCommand(params);
    const result = await docClient.send(command);
    res.status(200).json(result.Attributes);
  } catch (error) {
    console.log("Error: " + error);
    res.status(500).json({ error: "No se puede actualizar usuario" });
  }
});

app.delete("/users/:userId", async (req, res) => {
 const params = {
    TableName: USERS_TABLE,
    Key: { userId: req.params.userId },
  };
  try {
    const command = new DeleteCommand(params);
    await docClient.send(command);
    res.status(200).json({ "Mensaje": "Usuario eliminado exitosamente" });
  } catch (error) {
    console.log("Error: " + error);
    res.status(500).json({ error: "No se puede eliminar usuario" });
  }

});


app.use((req, res, next) => {
  return res.status(404).json({
    error: "Not Found",
  });
});

exports.handler = serverless(app);
