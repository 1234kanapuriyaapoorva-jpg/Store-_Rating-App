
import { useState } from "react";

function App() {
  const [isSignup, setIsSignup] = useState(false);
  const [user, setUser] = useState(null);
  const [ownerRatings, setOwnerRatings] = useState([]);
  const [form, setForm] = useState({
    name: "",
    email: "",
    address: "",
    password: ""
  });

  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState("");
  const [ratings, setRatings] = useState({});
  const [adminStats, setAdminStats] = useState({});
  const [adminUsers, setAdminUsers] = useState([]);
  const [adminStores, setAdminStores] = useState([]);
  const [newUser, setNewUser] = useState({
  name: "",
  email: "",
  address: "",
  password: "",
  role_id: "2"
});
  const [newStore, setNewStore] = useState({
  name: "",
  email: "",
  address: "",
  owner_id: ""
});

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const url = isSignup
      ? "http://localhost:5000/api/auth/register"
      : "http://localhost:5000/api/auth/login";

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(form)
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Something went wrong");
        return;
      }

      if (isSignup) {
        alert("Registration successful! Please log in.");
        setIsSignup(false);
        return;
      }

      const loginResponse = await fetch(
        "http://localhost:5000/api/auth/me",
        { credentials: "include" }
      );

      const userData = await loginResponse.json();

      if (loginResponse.ok) {
        setUser(userData.user || userData);
      } else {
        alert("Unable to load user details");
      }

    } catch {
      alert("Server connection failed");
    }
  };

  const loadStores = async (searchText = "") => {
  const response = await fetch(
    `http://localhost:5000/api/user/stores?search=${encodeURIComponent(searchText)}`,
    { credentials: "include" }
  );

  const data = await response.json();
  if (response.ok) setStores(data);
};

const submitRating = async (store_id) => {
  const rating = ratings[store_id];

  if (!rating) {
    alert("Please select a rating");
    return;
  }

  const response = await fetch("http://localhost:5000/api/user/ratings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ store_id, rating })
  });

  const data = await response.json();
  alert(data.message);

  if (response.ok) loadStores(search);
};

const loadOwnerRatings = async () => {
  const response = await fetch(
    "http://localhost:5000/api/owner/ratings",
    { credentials: "include" }
  );

  const data = await response.json();

  if (response.ok) {
    setOwnerRatings(data);
  } else {
    alert(data.message);
  }
};

const loadAdminData = async () => {
  try {
    const [dashboard, users, stores] = await Promise.all([
      fetch("http://localhost:5000/api/admin/dashboard", {
        credentials: "include"
      }),
      fetch("http://localhost:5000/api/admin/users", {
        credentials: "include"
      }),
      fetch("http://localhost:5000/api/admin/stores", {
        credentials: "include"
      })
    ]);

    setAdminStats(await dashboard.json());
    setAdminUsers(await users.json());
    setAdminStores(await stores.json());
  } catch {
    alert("Unable to load admin data");
  }
};

const addUser = async (e) => {
  e.preventDefault();

  try {
    const response = await fetch("http://localhost:5000/api/admin/users", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      credentials: "include",
      body: JSON.stringify(newUser)
    });

    const data = await response.json();
    alert(data.message);

    if (response.ok) {
      setNewUser({
        name: "",
        email: "",
        address: "",
        password: "",
        role_id: "2"
      });

      loadAdminData();
    }
  } catch {
    alert("Unable to add user");
  }
};

const addStore = async (e) => {
  e.preventDefault();

  try {
    const response = await fetch("http://localhost:5000/api/admin/stores", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      credentials: "include",
      body: JSON.stringify(newStore)
    });

    const data = await response.json();
    alert(data.message);

    if (response.ok) {
      setNewStore({
        name: "",
        email: "",
        address: "",
        owner_id: ""
      });

      loadAdminData();
    }
  } catch {
    alert("Unable to add store");
  }
};

  const logout = async () => {
    await fetch("http://localhost:5000/api/auth/logout", {
      method: "POST",
      credentials: "include"
    });
    setUser(null);
  };

  if (user) {
    return (
      <div>
        <h2>Welcome, {user.name}</h2>

        {user.role_id === 1 && (
  <div>
    <h2>Admin Dashboard</h2>

    <button onClick={loadAdminData}>
      Load Dashboard Data
    </button>

    <hr />

<h3>Add New User</h3>

<form onSubmit={addUser}>
  <input
    type="text"
    placeholder="Name"
    value={newUser.name}
    onChange={(e) =>
      setNewUser({ ...newUser, name: e.target.value })
    }
    required
  />

  <input
    type="email"
    placeholder="Email"
    value={newUser.email}
    onChange={(e) =>
      setNewUser({ ...newUser, email: e.target.value })
    }
    required
  />

  <input
    type="text"
    placeholder="Address"
    value={newUser.address}
    onChange={(e) =>
      setNewUser({ ...newUser, address: e.target.value })
    }
    required
  />

  <input
    type="password"
    placeholder="Password"
    value={newUser.password}
    onChange={(e) =>
      setNewUser({ ...newUser, password: e.target.value })
    }
    required
  />

  <select
    value={newUser.role_id}
    onChange={(e) =>
      setNewUser({ ...newUser, role_id: e.target.value })
    }
  >
    <option value="2">Normal User</option>
    <option value="3">Store Owner</option>
    <option value="1">System Administrator</option>
  </select>

  <button type="submit">Add User</button>
</form>

    <h3>Statistics</h3>
    <p>Total Users: {adminStats.total_users || 0}</p>
    <p>Total Stores: {adminStats.total_stores || 0}</p>
    <p>Total Ratings: {adminStats.total_ratings || 0}</p>
    <hr />

<h3>Add New User</h3>

<form onSubmit={addUser}>
  <input
    type="text"
    placeholder="Name"
    value={newUser.name}
    onChange={(e) =>
      setNewUser({ ...newUser, name: e.target.value })
    }
    required
  />

  <input
    type="email"
    placeholder="Email"
    value={newUser.email}
    onChange={(e) =>
      setNewUser({ ...newUser, email: e.target.value })
    }
    required
  />

  <input
    type="text"
    placeholder="Address"
    value={newUser.address}
    onChange={(e) =>
      setNewUser({ ...newUser, address: e.target.value })
    }
    required
  />

  <input
    type="password"
    placeholder="Password"
    value={newUser.password}
    onChange={(e) =>
      setNewUser({ ...newUser, password: e.target.value })
    }
    required
  />

  <select
    value={newUser.role_id}
    onChange={(e) =>
      setNewUser({ ...newUser, role_id: e.target.value })
    }
  >
    <option value="2">Normal User</option>
    <option value="3">Store Owner</option>
    <option value="1">System Administrator</option>
  </select>

  <button type="submit">Add User</button>
</form>

    <hr />

    <h3>Users</h3>
    {adminUsers.map((u) => (
      <div key={u.user_id}>
        <p>{u.name} | {u.email} | {u.role_name}</p>
      </div>
    ))}

    <hr />

    <h3>Stores</h3>
    {adminStores.map((s) => (
      <div key={s.store_id}>
        <p>{s.name} | {s.email} | {s.address}</p>
        <p>Average Rating: {s.average_rating || 0}</p>
      </div>
    ))}
  </div>
)}
        {user.role_id === 2 && (
  <div>
    <h3>Normal User Dashboard</h3>

    <input
      type="text"
      placeholder="Search store by name or address"
      value={search}
      onChange={(e) => {
        setSearch(e.target.value);
        loadStores(e.target.value);
      }}
    />

    <button onClick={() => loadStores(search)}>
      Search
    </button>

    <button onClick={() => loadStores("")}>
      Show All
    </button>

    {stores.map((store) => (
      <div key={store.store_id} style={{ border: "1px solid gray", padding: "15px", margin: "10px" }}>
        <h4>{store.name}</h4>
        <p>{store.address}</p>
        <p>Average Rating: {store.average_rating} / 5</p>
        <p>Your Rating: {store.user_rating || "Not rated"}</p>

        <select
          value={ratings[store.store_id] || ""}
          onChange={(e) =>
            setRatings({
              ...ratings,
              [store.store_id]: e.target.value
            })
          }
        >
          <option value="">Select Rating</option>
          {[1, 2, 3, 4, 5].map((n) => (
            <option key={n} value={n}>{n}</option>
          ))}
        </select>

        <button onClick={() => submitRating(store.store_id)}>
          Submit Rating
        </button>
      </div>
    ))}
  </div>
)}
       {user.role_id === 3 && (
  <div>
    <h3>Store Owner Dashboard</h3>

    <button onClick={loadOwnerRatings}>
      View Store Ratings
    </button>

    {ownerRatings.map((item, index) => (
      <div
        key={index}
        style={{ border: "1px solid gray", padding: "15px", margin: "10px" }}
      >
        <h4>{item.store_name}</h4>
        <p>Average Rating: {item.average_rating} / 5</p>

        <p>User: {item.user_name || "No ratings yet"}</p>
        {item.user_email && <p>Email: {item.user_email}</p>}
        {item.rating && <p>Rating: {item.rating} / 5</p>}
      </div>
    ))}
  </div>
)}

        <button onClick={logout}>Logout</button>
      </div>
    );
  }

  return (
    <div style={{ width: "350px", margin: "60px auto" }}>
      <h2>Store Rating App</h2>
      <h3>{isSignup ? "Sign Up" : "Login"}</h3>

      <form onSubmit={handleSubmit}>
        {isSignup && (
          <>
            <input name="name" placeholder="Full Name" onChange={handleChange} required />
            <br /><br />
            <input name="address" placeholder="Address" onChange={handleChange} required />
            <br /><br />
          </>
        )}

        <input name="email" type="email" placeholder="Email" onChange={handleChange} required />
        <br /><br />

        <input name="password" type="password" placeholder="Password" onChange={handleChange} required />
        <br /><br />

        <button type="submit">{isSignup ? "Sign Up" : "Login"}</button>
      </form>

      <p>
        {isSignup ? "Already registered?" : "New user?"}{" "}
        <button onClick={() => setIsSignup(!isSignup)}>
          {isSignup ? "Login" : "Sign Up"}
        </button>
      </p>
    </div>
  );
}

export default App;
