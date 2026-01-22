import supabase from "./supabase.js";

export const signupUser = async (req, res) => {
  const { name, email, password } = req.body;
  const { data: user, error: userError } = await supabase
    .from("users")
    .select("*")
    .eq("email", email)
    .single();
  if (user === null) {
    if (password.length < 6) {
      res.status(400).json({ error: "password must be 8 characters" });
    }
    const { data: signUpData, error: signUpError } = await supabase.auth.signUp(
      {
        email,
        password,
      }
    );
    const { data: insertData, error: insertError } = await supabase
      .from("users")
      .insert([
        {
          name,
          email,
        },
      ])
      .select();
    if (insertError) {
      res.status(400).json({
        error: insertError.message,
      });
    }
    res.status(200).json({ success: "Account Created Successfully...!" });
  } else {
    res.status(403).json({ error: "User all ready registered" });
  }
};

export const loginUser = async (req, res) => {
  const { email, password } = req.body;
  const { data: userData } = await supabase
    .from("users")
    .select("*")
    .eq("email", email)
    .single();
  if (!userData) {
    return res.status(403).json({ message: "Invalid user/User not exists" });
  }
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) {
    return res.status(400).json({ message: "Invalid credentials" });
  }
  const { access_token, refresh_token } = data.session;
  return res.status(200).json({
    access_token,
    refresh_token,
  });
};

export const insertGoogleUser = async (req, res) => {
  const { name, email, id } = req.body;
  const { data: userData, error: userError } = await supabase
    .from("users")
    .select("*")
    .eq("email", email)
    .single();
  if (userData !== null) {
    res.status(400).json({ message: "User already exists" });
  } else {
    const { data: insertedData, error: insertedError } = await supabase
      .from("users")
      .insert([{ id: id, name: name, email: email }]);
    res.status(200).json({ success: "User created successfully" });
  }
};

export const authenticateUser = async (req, res, next) => {
  const token = req.headers.authorization?.replace("Bearer ", "");

  if (!token) {
    return res.status(401).json({ error: "Invalid User" });
  }
  const { data, error } = await supabase.auth.getUser(token);

  if (error || !data?.user) {
    return res.status(401).json({ error: "Invalid User" });
  }

  req.user = data.user;
  next();
};

export const insertCollection = async (req, res) => {
  const userId = req.user.id;
  const collection = req.body.newCollection;
  const { data, error } = await supabase
    .from("collections")
    .insert([{ user_id: userId, collection: collection }])
    .select();
  if (error) res.status(400).json(error);
  res.status(200).json({ data });
};

export const getCollections = async (req, res) => {
  const userId = req.user.id;
  const { data: collections, error: collections_error } = await supabase
    .from("collections")
    .select("*")
    .eq("user_id", userId);
  if (!collections) res.send(403).json({ message: "Empty collections list" });
  if (collections_error) res.status(400).json(collections_error);
  res.status(200).json({ collections });
};

export const addGetCollectionRequests = async (req, res) => {
  const userId = req.user.id;
  const { id, requestName, api } = req.body;
  const { data: request, error: requestError } = await supabase
    .from("collection_requests")
    .insert([
      {
        user_id: userId,
        collection_id: id,
        request_name: requestName,
        request_url: api,
      },
    ])
    .select();
  if (requestError) res.send(400).json(requestError);
  res.status(200).json({ request });
};

export const getCollectionRequests = async (req, res) => {
  const collectionId = req.params.id;
  const { data, error } = await supabase
    .from("collection_requests")
    .select("*")
    .eq("collection_id", collectionId);
  if (!data) res.status(403).json({ message: "Empty Requests List" });
  if (error) res.status(400).json(error);
  res.status(200).json({ data });
};

export const deleteCollectionRequests = async (req, res) => {
  const itemId = req.params.id;
  const { data, error } = await supabase
    .from("collection_requests")
    .delete()
    .eq("id", itemId);
  const { data: existUsers, error: existsUsersError } = await supabase
    .from("collection_requests")
    .select("*");
  if (!existUsers) res.status(403).json({ message: "No Requests exists" });
  if (existsUsersError) res.status(400).json(existsUsersError);
  res.status(200).json({ existUsers });
};

export const deleteCollection = async (req, res) => {
  const itemId = req.params.id;
  const { data, error } = await supabase
    .from("collections")
    .delete()
    .eq("id", itemId);
  const { data: exists, error: existsUsersError } = await supabase
    .from("collections")
    .select("*");
  if (!exists) res.status(403).json({ message: "No collections exists" });
  if (existsUsersError) res.status(400).json(existsUsersError);
  res.status(200).json({ exists });
};

export const makeUserApiRequests = async (req, res) => {
  const {
    method,
    url,
    paramsList,
    body,
    externalAuth,
    contentType,
    requestId,
    requestItem,
  } = req.body;
  let authorization;
  if (externalAuth?.type === "Basic Auth") {
    authorization = externalAuth.value;
  }
  if (externalAuth?.type === "Bearer Token") {
    authorization = externalAuth.value;
  }
  if (externalAuth?.type === "Api Key") {
    authorization = `Token ${externalAuth.value}`;
  }
  let finalUrl = url;
  paramsList?.forEach((p) => {
    finalUrl = finalUrl.replace(`:${p.key}`, p.value);
  });
  const options = {
    method,
    headers: {
      "Content-Type": contentType,
      Authorization: authorization,
    },
    body,
  };
  if (["POST", "PUT"].includes(method) && body) {
    options.body = body;
  }
  try {
    const response = await fetch(finalUrl, options);
    const data = await response.json();
    const savingData = {
      api: url,
      method: method,
      params: paramsList,
      body: body,
      headers: {
        "Content-Type": contentType,
      },
      requestId: requestId,
      response: data,
      userID: req.user.id,
      status: response.status,
      requestItem: requestItem,
    };
    const saveResponse = await saveRequestInDb(savingData);
    const { data: responseData, error: error } = saveResponse;
    if (!saveResponse.data) res.status(403).json({ message: "No Response" });
    if (saveResponse.error) res.status(400).json(error);
    res.status(200).json({ saveResponse, data });
  } catch (err) {
    return res
      .status(400)
      .json({ message: "Failed API call", error: err.message });
  }
};

const saveRequestInDb = async (requestData) => {
  const {
    api,
    method,
    headers,
    params,
    body,
    requestId,
    response,
    userID,
    status,
    requestItem,
  } = requestData;
  const { data, error } = await supabase
    .from("request_items")
    .insert([
      {
        user_id: userID,
        url: api,
        method: method,
        headers: headers,
        body: body,
        request_id: requestId,
        params: params,
        response: response,
        status: status,
      },
    ])
    .select();
  const { userId, collectionId, collection, requestName, requestUrl } =
    requestItem;
  const saveResponse1 = await supabase
    .from("history")
    .insert([
      {
        user_id: userId,
        collection_id: collectionId,
        collection: collection,
        request_id: requestId,
        request_name: requestName,
        request_url: requestUrl,
        url: api,
        method: method,
        headers: headers,
        body: body,
        params: params,
        response: response,
        status: status,
      },
    ])
    .select();
  return { data, error };
};

export const getRequestData = async (req, res) => {
  const requestId = req.params.id;
  const { data, error } = await supabase
    .from("request_items")
    .select("*")
    .eq("request_id", requestId)
    .order("created_at", { ascending: false })
    .limit(1)
    .single();
  if (data === null) {
    return res.status(403).json({ message: "No Requests Found" });
  }
  if (error) res.status(400).json(error);
  res.status(200).json({ message: data });
};

export const getHistoryData = async (req, res) => {
  const userId = req.user.id;
  const { data, error } = await supabase
    .from("history")
    .select("*")
    .eq("user_id", userId);
  if (data === null) {
    res.status(403).json({ message: "No History Found" });
  }
  if (error) res.status(400).json(error);
  res.status(200).json({ data });
};

export const getHistoryRequest = async (req, res) => {
  const requestId = req.params.id;
  const { data, error } = await supabase
    .from("history")
    .select("*")
    .eq("request_id", requestId);
  if (!data) res.status(403).json({ message: "No History Found" });
  if (error) res.status(400).json(error);
  res.status(200).json({ data });
};

export const deleteHistoryRequest = async (req, res) => {
  const requestId = req.params.id;
  const { data, error } = await supabase
    .from("history")
    .delete()
    .eq("id", requestId);
  const { data: existUsers, error: existsUsersError } = await supabase
    .from("history")
    .select("*");
  if (!existUsers)
    res.status(403).json({ message: "No History Found. Something went wrong" });
  if (existsUsersError) res.status(400).json(existsUsersError);
  res.status(200).json({ existUsers });
};
