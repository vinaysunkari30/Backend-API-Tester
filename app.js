import express from "express";
const app = express();
import cors from "cors";
app.use(cors());
app.use(express.json());

import {
  signupUser,
  loginUser,
  insertGoogleUser,
  authenticateUser,
  insertCollection,
  getCollections,
  addGetCollectionRequests,
  getCollectionRequests,
  deleteCollectionRequests,
  deleteCollection,
  makeUserApiRequests,
  getRequestData,
  getHistoryData,
  getHistoryRequest,
  deleteHistoryRequest
} from "./actions.js";

const port = process.env.PORT;

app.get("/", (req, res) => {
  res.send("Backend is running");
});

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});

app.post("/signup", signupUser);

app.post("/login", loginUser);

app.post("/auth/google", insertGoogleUser);

app.post("/collections", authenticateUser, insertCollection);

app.get("/collections", authenticateUser, getCollections);

app.post("/requests", authenticateUser, addGetCollectionRequests);

app.get("/requests/:id", authenticateUser, getCollectionRequests);

app.delete("/requests/:id", authenticateUser, deleteCollectionRequests);

app.delete("/collections/:id", authenticateUser, deleteCollection);

app.post("/proxy", authenticateUser, makeUserApiRequests);

app.get("/request/:id", authenticateUser, getRequestData);

app.get("/history", authenticateUser, getHistoryData);

app.get("/history/:id", authenticateUser, getHistoryRequest);

app.delete('/history/requests/:id', authenticateUser, deleteHistoryRequest)

export default app