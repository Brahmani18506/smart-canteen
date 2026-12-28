import { useState, useEffect } from "react";
import "./App.css";

const API_URL =
    import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const FOOD_IMAGES = {
    "Masala Dosa":
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQZkvpQtcGsACR956fuYArfCPMtOI2ENUXsMivUV-syHrjqxR9fguzdc0Sc&s=10",
    "Idli Sambar":
        "https://img.magnific.com/premium-vector/idli-sambar-with-chutney-banana-leaves-food_369928-1228.jpg?semt=ais_hybrid&w=740&q=80",
    Poori:
        "https://static.vecteezy.com/system/resources/previews/077/734/623/non_2x/indian-traditional-breakfast-poori-with-potato-masala-or-puri-bhaji-illustration-vector.jpg",
};

const FOOD_SECTIONS = [
    {
        name: "Tiffins",
        icon: "🥞",
        foods: ["Masala Dosa", "Idli Sambar", "Poori", "Medu Vada", "Veg Upma"],
    },
    {
        name: "Rice Items",
        icon: "🍚",
        foods: ["Veg Fried Rice", "Veg Meals", "Paneer Biryani", "Curd Rice"],
    },
    {
        name: "Snacks",
        icon: "🍟",
        foods: ["Veg Sandwich", "Samosa", "French Fries", "Veg Puff"],
    },
    {
        name: "Ice Creams",
        icon: "🍨",
        foods: [
            "Vanilla Ice Cream",
            "Chocolate Ice Cream",
            "Strawberry Ice Cream",
            "Mango Ice Cream",
            "Butterscotch Ice Cream",
        ],
    },
    {
        name: "Desserts",
        icon: "🍰",
        foods: ["Gulab Jamun", "Brownie", "Rasmalai", "Chocolate Cake", "Fruit Custard"],
    },
    {
        name: "Drinks",
        icon: "🥤",
        foods: [
            "Fresh Lime Juice",
            "Mango Juice",
            "Cold Coffee",
            "Chocolate Milkshake",
            "Water Bottle",
        ],
    },
];

const FOOD_ART = {
    "Masala Dosa": "🥞",
    "Idli Sambar": "🍛",
    Poori: "🫓",
    "Medu Vada": "🍩",
    "Veg Upma": "🥣",
    "Veg Fried Rice": "🍚",
    "Veg Meals": "🍱",
    "Paneer Biryani": "🍛",
    "Curd Rice": "🥣",
    "Veg Sandwich": "🥪",
    Samosa: "🥟",
    "French Fries": "🍟",
    "Veg Puff": "🥐",
    "Vanilla Ice Cream": "🍦",
    "Chocolate Ice Cream": "🍨",
    "Strawberry Ice Cream": "🍓",
    "Mango Ice Cream": "🥭",
    "Butterscotch Ice Cream": "🍧",
    "Gulab Jamun": "🍮",
    Brownie: "🍫",
    Rasmalai: "🥛",
    "Chocolate Cake": "🍰",
    "Fruit Custard": "🍨",
    "Fresh Lime Juice": "🍋",
    "Mango Juice": "🥭",
    "Cold Coffee": "☕",
    "Chocolate Milkshake": "🥤",
    "Water Bottle": "💧",
};

const FOOD_PREFERENCES = [
    "No special preference",
    "Less spicy",
    "Extra spicy",
    "Less oil",
    "No onion",
    "No garlic",
];

const ORDER_STATUSES = [
    "Pending",
    "Preparing",
    "Ready",
    "Completed",
    "Cancelled",
];

function normalizeStatus(status) {
    if (!status) return "Pending";

    return String(status)
        .toLowerCase()
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function getStatusClass(status) {
    return normalizeStatus(status)
        .toLowerCase()
        .replace(/\s+/g, "-");
}

async function apiRequest(endpoint, options = {}, token = "") {
    const headers = {
        "Content-Type": "application/json",
        ...(options.headers || {}),
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers,
    });

    const contentType = response.headers.get("content-type") || "";
    let data;

    if (contentType.includes("application/json")) {
        data = await response.json();
    } else {
        const responseText = await response.text();

        throw new Error(
            responseText.startsWith("<")
                ? "The server returned an HTML page instead of API data. Check your API URL and backend."
                : responseText || "Unexpected server response."
        );
    }

    if (!response.ok) {
        throw new Error(
            data.message || `Request failed (${response.status}).`
        );
    }

    return data;
}

function FoodImage({ food }) {
    const [imageError, setImageError] = useState(false);

    const imageUrl =
        FOOD_IMAGES[food.name] ||
        food.image ||
        food.imageUrl;

    useEffect(() => {
        setImageError(false);
    }, [imageUrl]);

    return (
        <div className="food-image">
            {imageUrl && !imageError ? (
                <img
                    src={imageUrl}
                    alt={food.name}
                    loading="lazy"
                    onError={() => setImageError(true)}
                />
            ) : (
                <div className="food-art-circle">
                    <span>{FOOD_ART[food.name] || "🍽️"}</span>
                </div>
            )}
        </div>
    );
}

function App() {
    // AUTHENTICATION
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(
        localStorage.getItem("canteenToken") || ""
    );

    const [authMode, setAuthMode] = useState("login");
    const [authType, setAuthType] = useState("student");
    const [authLoading, setAuthLoading] = useState(false);
    const [authError, setAuthError] = useState("");

    const [authForm, setAuthForm] = useState({
        name: "",
        rollNumber: "",
        phone: "",
        username: "",
        password: "",
    });

    // FOOD
    const [foods, setFoods] = useState([]);
    const [loadingFoods, setLoadingFoods] = useState(true);
    const [foodError, setFoodError] = useState("");

    // CART
    const [cart, setCart] = useState([]);
    const [cartOpen, setCartOpen] = useState(false);

    // ORDERS
    const [orders, setOrders] = useState([]);
    const [loadingOrders, setLoadingOrders] = useState(false);

    // NAVIGATION
    const [activeTab, setActiveTab] = useState("home");
    const [activeCategory, setActiveCategory] = useState("Tiffins");
    const [search, setSearch] = useState("");

    // STUDENT DETAILS
    const [studentDetails, setStudentDetails] = useState({
        studentName: "",
        rollNumber: "",
        phone: "",
    });

    // CHECKOUT
    const [preferences, setPreferences] = useState(
        "No special preference"
    );
    const [specialInstructions, setSpecialInstructions] = useState("");
    const [checkout, setCheckout] = useState(false);
    const [confirmedOrder, setConfirmedOrder] = useState(null);

    // GENERAL MESSAGES
    const [message, setMessage] = useState("");

    // FETCH FOODS
    async function fetchFoods() {
        try {
            setFoodError("");

            const data = await apiRequest("/foods");

            const foodList = Array.isArray(data)
                ? data
                : data.foods || data.data || [];

            setFoods(foodList);
        } catch (error) {
            console.error("Food loading error:", error);
            setFoodError(error.message || "Unable to load food items.");
        } finally {
            setLoadingFoods(false);
        }
    }

    // FETCH ORDERS
    async function fetchOrders(authToken = token) {
        if (!authToken) return;

        try {
            setLoadingOrders(true);

            const data = await apiRequest(
                "/orders",
                { method: "GET" },
                authToken
            );

            const orderList = Array.isArray(data)
                ? data
                : data.orders || data.data || [];

            setOrders(orderList);
        } catch (error) {
            console.error("Orders loading error:", error);
        } finally {
            setLoadingOrders(false);
        }
    }

    // INITIAL FOOD LOAD
    useEffect(() => {
        fetchFoods();
    }, []);

    // RESTORE LOGIN AFTER REFRESH
    useEffect(() => {
        let cancelled = false;

        async function restoreSession() {
            if (!token) {
                setUser(null);
                return;
            }

            try {
                const data = await apiRequest(
                    "/auth/me",
                    { method: "GET" },
                    token
                );

                if (cancelled) return;

                setUser(data.user);

                setStudentDetails({
                    studentName: data.user.name || "",
                    rollNumber: data.user.rollNumber || "",
                    phone: data.user.phone || "",
                });

                setActiveTab(
                    data.user.role === "manager" ? "dashboard" : "home"
                );

                if (data.user.role === "manager") {
                    await fetchOrders(token);
                }
            } catch (error) {
                console.error("Session restoration failed:", error);

                if (!cancelled) {
                    localStorage.removeItem("canteenToken");
                    setToken("");
                    setUser(null);
                }
            }
        }

        restoreSession();

        return () => {
            cancelled = true;
        };
    }, [token]);

    // UPDATE AUTH FORM
    function handleAuthChange(e) {
        const { name, value } = e.target;

        setAuthForm((previous) => ({
            ...previous,
            [name]: name === "phone"
                ? value.replace(/\D/g, "").slice(0, 10)
                : value,
        }));

        if (authError) setAuthError("");
    }

    // AUTHENTICATION WITH VALIDATION
    async function handleAuthentication(e) {
        e.preventDefault();
        setAuthError("");

        const password = authForm.password;

        // MANAGER VALIDATION
        if (authType === "manager") {
            if (!authForm.username.trim()) {
                setAuthError("Please enter your manager username.");
                return;
            }

            if (!password) {
                setAuthError("Please enter your manager password.");
                return;
            }
        }

        // STUDENT VALIDATION
        if (authType === "student") {
            if (!authForm.rollNumber.trim()) {
                setAuthError("Please enter your roll number.");
                return;
            }

            if (!password) {
                setAuthError("Please enter your password.");
                return;
            }

            if (authMode === "signup") {
                if (!authForm.name.trim()) {
                    setAuthError("Please enter your full name.");
                    return;
                }

                if (!/^[0-9]{10}$/.test(authForm.phone.trim())) {
                    setAuthError("Please enter a valid 10-digit phone number.");
                    return;
                }

                if (password.length < 6) {
                    setAuthError("Password must contain at least 6 characters.");
                    return;
                }
            }
        }

        setAuthLoading(true);

        try {
            let endpoint = "";

            if (authType === "manager") {
                endpoint = "/auth/manager-login";
            } else if (authMode === "signup") {
                endpoint = "/auth/signup";
            } else {
                endpoint = "/auth/login";
            }

            const requestBody =
                authType === "manager"
                    ? {
                        username: authForm.username.trim(),
                        password,
                    }
                    : authMode === "signup"
                        ? {
                            name: authForm.name.trim(),
                            rollNumber: authForm.rollNumber.trim().toUpperCase(),
                            phone: authForm.phone.trim(),
                            password,
                        }
                        : {
                            rollNumber: authForm.rollNumber.trim().toUpperCase(),
                            password,
                        };

            const data = await apiRequest(endpoint, {
                method: "POST",
                body: JSON.stringify(requestBody),
            });

            if (!data.token || !data.user) {
                throw new Error("Invalid response from server.");
            }

            localStorage.setItem("canteenToken", data.token);

            setToken(data.token);
            setUser(data.user);
            setAuthError("");

            setAuthForm({
                name: "",
                rollNumber: "",
                phone: "",
                username: "",
                password: "",
            });

            setStudentDetails({
                studentName: data.user.name || "",
                rollNumber: data.user.rollNumber || "",
                phone: data.user.phone || "",
            });

            setActiveTab(
                data.user.role === "manager" ? "dashboard" : "home"
            );

            setCart([]);
            setCheckout(false);
            setConfirmedOrder(null);

            await fetchFoods();

            if (data.user.role === "manager") {
                await fetchOrders(data.token);
            }
        } catch (error) {
            console.error("Authentication error:", error);

            setAuthError(
                error.message || "Invalid credentials. Please try again."
            );
        } finally {
            setAuthLoading(false);
        }
    }

    // LOGOUT
    function handleLogout() {
        localStorage.removeItem("canteenToken");

        setToken("");
        setUser(null);
        setCart([]);
        setOrders([]);
        setCartOpen(false);
        setCheckout(false);
        setConfirmedOrder(null);

        setAuthMode("login");
        setAuthType("student");
        setAuthError("");

        setAuthForm({
            name: "",
            rollNumber: "",
            phone: "",
            username: "",
            password: "",
        });

        setActiveTab("home");
    }

    // CART FUNCTIONS
    function addToCart(food) {
        if (food.isAvailable === false) {
            setMessage("Sorry, this food item is unavailable.");
            return;
        }

        setCart((previous) => {
            const existing = previous.find(
                (item) => item._id === food._id
            );

            if (existing) {
                return previous.map((item) =>
                    item._id === food._id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            }

            return [...previous, { ...food, quantity: 1 }];
        });

        setMessage(`${food.name} added to cart!`);
    }

    function changeQuantity(foodId, amount) {
        setCart((previous) =>
            previous
                .map((item) =>
                    item._id === foodId
                        ? { ...item, quantity: item.quantity + amount }
                        : item
                )
                .filter((item) => item.quantity > 0)
        );
    }

    function removeFromCart(foodId) {
        setCart((previous) =>
            previous.filter((item) => item._id !== foodId)
        );
    }

    const cartCount = cart.reduce(
        (total, item) => total + item.quantity,
        0
    );

    const cartTotal = cart.reduce(
        (total, item) =>
            total + Number(item.price || 0) * item.quantity,
        0
    );

    // STUDENT DETAILS
    function handleStudentDetails(e) {
        const { name, value } = e.target;

        setStudentDetails((previous) => ({
            ...previous,
            [name]: name === "phone"
                ? value.replace(/\D/g, "").slice(0, 10)
                : value,
        }));
    }

    // PLACE ORDER
    async function placeOrder(e) {
        e.preventDefault();

        if (!cart.length) {
            setMessage("Your cart is empty.");
            return;
        }

        if (
            !studentDetails.studentName.trim() ||
            !studentDetails.rollNumber.trim() ||
            !studentDetails.phone.trim()
        ) {
            setMessage("Please fill in all student details.");
            return;
        }

        if (!/^[0-9]{10}$/.test(studentDetails.phone.trim())) {
            setMessage("Enter a valid 10-digit phone number.");
            return;
        }

        const orderData = {
            studentName: studentDetails.studentName.trim(),
            rollNumber: studentDetails.rollNumber.trim().toUpperCase(),
            phone: studentDetails.phone.trim(),
            items: cart.map((item) => ({
                foodId: item._id,
                name: item.name,
                price: Number(item.price),
                quantity: item.quantity,
            })),
            totalAmount: cartTotal,
            preferences,
            specialInstructions,
        };

        try {
            const data = await apiRequest(
                "/orders",
                {
                    method: "POST",
                    body: JSON.stringify(orderData),
                },
                token
            );

            const newOrder = data.order || data;

            setConfirmedOrder(newOrder);
            setCart([]);
            setCheckout(false);
            setCartOpen(false);
            setSpecialInstructions("");
            setPreferences("No special preference");
            setMessage("Your order has been placed successfully!");

            await fetchOrders(token);
        } catch (error) {
            console.error("Order placement error:", error);
            setMessage(error.message || "Unable to place your order.");
        }
    }

    // UPDATE ORDER STATUS - MANAGER
    async function updateOrderStatus(orderId, status) {
        try {
            await apiRequest(
                `/orders/${orderId}/status`,
                {
                    method: "PATCH",
                    body: JSON.stringify({ status }),
                },
                token
            );

            setMessage("Order status updated successfully!");
            await fetchOrders(token);
        } catch (error) {
            console.error("Status update error:", error);
            setMessage(error.message || "Unable to update order status.");
        }
    }

    // UPDATE FOOD AVAILABILITY - MANAGER
    async function toggleAvailability(food) {
        try {
            await apiRequest(
                `/foods/${food._id}/availability`,
                {
                    method: "PATCH",
                    body: JSON.stringify({
                        isAvailable: !food.isAvailable,
                    }),
                },
                token
            );

            setFoods((previous) =>
                previous.map((item) =>
                    item._id === food._id
                        ? {
                            ...item,
                            isAvailable: !item.isAvailable,
                        }
                        : item
                )
            );

            setMessage("Food availability updated!");
        } catch (error) {
            console.error("Availability update error:", error);
            setMessage(error.message || "Unable to update availability.");
        }
    }

    // CATEGORY FILTER
    const selectedCategory = FOOD_SECTIONS.find(
        (section) => section.name === activeCategory
    );

    const filteredFoods = foods.filter((food) => {
        const matchesSearch = food.name
            ?.toLowerCase()
            .includes(search.toLowerCase());

        const categoryNames = selectedCategory?.foods || [];

        const matchesCategory =
            categoryNames.includes(food.name) ||
            food.category === activeCategory;

        return matchesSearch && matchesCategory;
    });

    // MANAGER STATISTICS
    const totalRevenue = orders
        .filter(
            (order) => normalizeStatus(order.status) !== "Cancelled"
        )
        .reduce(
            (total, order) =>
                total + Number(order.totalAmount || 0),
            0
        );

    const pendingOrders = orders.filter(
        (order) => normalizeStatus(order.status) === "Pending"
    ).length;

    const availableFoods = foods.filter(
        (food) => food.isAvailable !== false
    ).length;

    // AUTH SCREEN
    if (!user) {
        return (
            <div className="auth-page">
                <div className="auth-background">
                    <div className="auth-decoration auth-decoration-one"></div>
                    <div className="auth-decoration auth-decoration-two"></div>
                </div>

                <div className="auth-container">
                    <div className="auth-brand">
                        <div className="brand-icon">🍽️</div>
                        <h1>Smart Canteen</h1>
                        <p>Fresh food. Easy ordering. Happy moments.</p>
                    </div>

                    <div className="auth-card">
                        <div className="auth-type-switch">
                            <button
                                type="button"
                                className={authType === "student" ? "active" : ""}
                                onClick={() => {
                                    setAuthType("student");
                                    setAuthMode("login");
                                    setAuthError("");
                                    setAuthForm((previous) => ({
                                        ...previous,
                                        password: "",
                                    }));
                                }}
                            >
                                Student
                            </button>

                            <button
                                type="button"
                                className={authType === "manager" ? "active" : ""}
                                onClick={() => {
                                    setAuthType("manager");
                                    setAuthMode("login");
                                    setAuthError("");
                                    setAuthForm((previous) => ({
                                        ...previous,
                                        password: "",
                                    }));
                                }}
                            >
                                Manager
                            </button>
                        </div>

                        <div className="auth-heading">
                            <h2>
                                {authType === "manager"
                                    ? "Welcome, Manager!"
                                    : authMode === "signup"
                                        ? "Create Account"
                                        : "Welcome Back!"}
                            </h2>

                            <p>
                                {authType === "manager"
                                    ? "Sign in to manage your canteen."
                                    : authMode === "signup"
                                        ? "Create your student account to get started."
                                        : "Sign in to order your favourite food."}
                            </p>
                        </div>

                        {authError && (
                            <div className="auth-error">
                                {authError}
                            </div>
                        )}

                        <form onSubmit={handleAuthentication}>
                            {authType === "manager" ? (
                                <>
                                    <div className="form-group">
                                        <label>Manager Username</label>
                                        <input
                                            type="text"
                                            name="username"
                                            placeholder="Enter username"
                                            value={authForm.username}
                                            onChange={handleAuthChange}
                                            autoComplete="username"
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Password</label>
                                        <input
                                            type="password"
                                            name="password"
                                            placeholder="Enter password"
                                            value={authForm.password}
                                            onChange={handleAuthChange}
                                            autoComplete="current-password"
                                            required
                                        />
                                    </div>
                                </>
                            ) : (
                                <>
                                    {authMode === "signup" && (
                                        <>
                                            <div className="form-group">
                                                <label>Full Name</label>
                                                <input
                                                    type="text"
                                                    name="name"
                                                    placeholder="Enter your name"
                                                    value={authForm.name}
                                                    onChange={handleAuthChange}
                                                    autoComplete="name"
                                                    required
                                                />
                                            </div>

                                            <div className="form-group">
                                                <label>Phone Number</label>
                                                <input
                                                    type="tel"
                                                    name="phone"
                                                    placeholder="10-digit phone number"
                                                    maxLength="10"
                                                    value={authForm.phone}
                                                    onChange={handleAuthChange}
                                                    required
                                                />
                                            </div>
                                        </>
                                    )}

                                    <div className="form-group">
                                        <label>Roll Number</label>
                                        <input
                                            type="text"
                                            name="rollNumber"
                                            placeholder="Enter your roll number"
                                            value={authForm.rollNumber}
                                            onChange={handleAuthChange}
                                            autoComplete="username"
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Password</label>
                                        <input
                                            type="password"
                                            name="password"
                                            placeholder="Enter your password"
                                            value={authForm.password}
                                            onChange={handleAuthChange}
                                            minLength="6"
                                            autoComplete={
                                                authMode === "signup"
                                                    ? "new-password"
                                                    : "current-password"
                                            }
                                            required
                                        />
                                    </div>
                                </>
                            )}

                            <button
                                type="submit"
                                className="auth-submit-btn"
                                disabled={authLoading}
                            >
                                {authLoading
                                    ? "Please wait..."
                                    : authType === "manager"
                                        ? "Manager Login"
                                        : authMode === "signup"
                                            ? "Create Account"
                                            : "Login"}
                            </button>
                        </form>

                        {authType === "student" && (
                            <div className="auth-switch">
                                {authMode === "login" ? (
                                    <>
                                        Don't have an account?{" "}
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setAuthMode("signup");
                                                setAuthError("");
                                                setAuthForm((previous) => ({
                                                    ...previous,
                                                    password: "",
                                                }));
                                            }}
                                        >
                                            Sign Up
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        Already have an account?{" "}
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setAuthMode("login");
                                                setAuthError("");
                                                setAuthForm((previous) => ({
                                                    ...previous,
                                                    password: "",
                                                }));
                                            }}
                                        >
                                            Login
                                        </button>
                                    </>
                                )}
                            </div>
                        )}
                    </div>

                    <p className="auth-footer">
                        © 2026 Smart Canteen. Made with ❤️
                    </p>
                </div>
            </div>
        );
    }

    // MANAGER DASHBOARD
    if (user.role === "manager") {
        return (
            <div className="app-container manager-app">
                <header className="main-header">
                    <div className="header-brand">
                        <span className="brand-icon">🍽️</span>
                        <div>
                            <h2>Smart Canteen</h2>
                            <span>Manager Dashboard</span>
                        </div>
                    </div>

                    <div className="header-actions">
                        <span className="user-welcome">Hello, Manager</span>

                        <button className="logout-btn" onClick={handleLogout}>
                            Logout
                        </button>
                    </div>
                </header>

                <main className="manager-content">
                    <section className="manager-welcome">
                        <div>
                            <p className="eyebrow">MANAGEMENT PANEL</p>
                            <h1>Dashboard Overview</h1>
                            <p>Manage orders and food availability.</p>
                        </div>

                        <button
                            className="refresh-btn"
                            onClick={() => {
                                fetchFoods();
                                fetchOrders(token);
                            }}
                        >
                            ↻ Refresh
                        </button>
                    </section>

                    <section className="manager-stats">
                        <div className="stat-card">
                            <span className="stat-icon">📦</span>
                            <div>
                                <p>Total Orders</p>
                                <h2>{orders.length}</h2>
                            </div>
                        </div>

                        <div className="stat-card">
                            <span className="stat-icon">⏳</span>
                            <div>
                                <p>Pending Orders</p>
                                <h2>{pendingOrders}</h2>
                            </div>
                        </div>

                        <div className="stat-card">
                            <span className="stat-icon">💰</span>
                            <div>
                                <p>Total Revenue</p>
                                <h2>₹{totalRevenue.toFixed(2)}</h2>
                            </div>
                        </div>

                        <div className="stat-card">
                            <span className="stat-icon">🍱</span>
                            <div>
                                <p>Available Foods</p>
                                <h2>{availableFoods}</h2>
                            </div>
                        </div>
                    </section>

                    <section className="manager-section">
                        <div className="section-heading">
                            <div>
                                <p className="eyebrow">ORDER MANAGEMENT</p>
                                <h2>Customer Orders</h2>
                            </div>
                            <span className="section-count">
                                {orders.length} orders
                            </span>
                        </div>

                        {loadingOrders ? (
                            <div className="loading-state">Loading orders...</div>
                        ) : orders.length === 0 ? (
                            <div className="empty-state">
                                <span>📦</span>
                                <h3>No orders yet</h3>
                                <p>New customer orders will appear here.</p>
                            </div>
                        ) : (
                            <div className="manager-orders">
                                {orders.map((order) => (
                                    <div className="manager-order-card" key={order._id}>
                                        <div className="manager-order-top">
                                            <div>
                                                <h3>
                                                    Order #
                                                    {String(order._id).slice(-6).toUpperCase()}
                                                </h3>
                                                <p>
                                                    {order.studentName ||
                                                        order.user?.name ||
                                                        "Student"}
                                                </p>
                                            </div>

                                            <span className={`status-badge ${getStatusClass(order.status)}`}>
                                                {normalizeStatus(order.status)}
                                            </span>
                                        </div>

                                        <div className="manager-order-details">
                                            <p>
                                                <strong>Roll Number:</strong>{" "}
                                                {order.rollNumber || "—"}
                                            </p>
                                            <p>
                                                <strong>Phone:</strong>{" "}
                                                {order.phone || "—"}
                                            </p>
                                            <p>
                                                <strong>Total:</strong>{" "}
                                                ₹{Number(order.totalAmount || 0).toFixed(2)}
                                            </p>
                                            <p>
                                                <strong>Preference:</strong>{" "}
                                                {order.preferences || "None"}
                                            </p>

                                            {order.specialInstructions && (
                                                <p>
                                                    <strong>Instructions:</strong>{" "}
                                                    {order.specialInstructions}
                                                </p>
                                            )}
                                        </div>

                                        <div className="manager-order-items">
                                            <strong>Items:</strong>
                                            {(order.items || []).map((item, index) => (
                                                <span key={index}>
                                                    {item.name} × {item.quantity}
                                                </span>
                                            ))}
                                        </div>

                                        <div className="manager-order-bottom">
                                            <span>
                                                Pickup PIN:{" "}
                                                <strong>
                                                    {order.pickupPin || order.pickupCode || "—"}
                                                </strong>
                                            </span>

                                            <select
                                                value={normalizeStatus(order.status)}
                                                onChange={(e) =>
                                                    updateOrderStatus(order._id, e.target.value)
                                                }
                                            >
                                                {ORDER_STATUSES.map((status) => (
                                                    <option key={status} value={status}>
                                                        {status}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                    <section className="manager-section">
                        <div className="section-heading">
                            <div>
                                <p className="eyebrow">MENU CONTROL</p>
                                <h2>Food Availability</h2>
                            </div>
                        </div>

                        {loadingFoods ? (
                            <div className="loading-state">Loading food items...</div>
                        ) : foodError ? (
                            <div className="error-message">{foodError}</div>
                        ) : (
                            <div className="availability-list">
                                {foods.map((food) => (
                                    <div className="availability-item" key={food._id}>
                                        <div className="availability-food">
                                            <span>{FOOD_ART[food.name] || "🍽️"}</span>
                                            <div>
                                                <h3>{food.name}</h3>
                                                <p>₹{food.price}</p>
                                            </div>
                                        </div>

                                        <div className="availability-control">
                                            <span
                                                className={
                                                    food.isAvailable !== false
                                                        ? "available-text"
                                                        : "unavailable-text"
                                                }
                                            >
                                                {food.isAvailable !== false
                                                    ? "Available"
                                                    : "Unavailable"}
                                            </span>

                                            <button
                                                type="button"
                                                className={
                                                    food.isAvailable !== false
                                                        ? "availability-toggle available"
                                                        : "availability-toggle unavailable"
                                                }
                                                onClick={() => toggleAvailability(food)}
                                            >
                                                {food.isAvailable !== false
                                                    ? "Turn Off"
                                                    : "Turn On"}
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                </main>

                <footer className="main-footer">
                    <p>Smart Canteen Management System</p>
                </footer>

                {message && (
                    <div className="toast-message">
                        {message}
                        <button onClick={() => setMessage("")}>×</button>
                    </div>
                )}
            </div>
        );
    }

    // STUDENT APPLICATION
    return (
        <div className="app-container">
            <header className="main-header">
                <div className="header-brand">
                    <span className="brand-icon">🍽️</span>
                    <div>
                        <h2>Smart Canteen</h2>
                        <span>Fresh food, happy you!</span>
                    </div>
                </div>

                <nav className="desktop-nav">
                    <button
                        className={activeTab === "home" ? "active" : ""}
                        onClick={() => setActiveTab("home")}
                    >
                        Home
                    </button>
                    <button
                        className={activeTab === "menu" ? "active" : ""}
                        onClick={() => setActiveTab("menu")}
                    >
                        Menu
                    </button>
                    <button
                        className={activeTab === "orders" ? "active" : ""}
                        onClick={() => {
                            setActiveTab("orders");
                            fetchOrders(token);
                        }}
                    >
                        My Orders
                    </button>
                </nav>

                <div className="header-actions">
                    <button
                        className="cart-header-btn"
                        onClick={() => setCartOpen(true)}
                    >
                        🛒
                        <span>Cart</span>
                        {cartCount > 0 && (
                            <span className="cart-count">{cartCount}</span>
                        )}
                    </button>

                    <div className="user-menu">
                        <span className="user-welcome">
                            Hi, {user.name?.split(" ")[0] || "Student"}
                        </span>
                        <button className="logout-btn" onClick={handleLogout}>
                            Logout
                        </button>
                    </div>
                </div>
            </header>

            <main>
                {/* HOME */}
                {activeTab === "home" && (
                    <>
                        <section className="hero-section">
                            <div className="hero-content">
                                <p className="eyebrow">WELCOME TO SMART CANTEEN</p>
                                <h1>
                                    Delicious food,
                                    <br />
                                    <span>just a click away.</span>
                                </h1>
                                <p className="hero-description">
                                    Skip the queue and enjoy your favourite meals.
                                    Order online and collect them fresh from your
                                    campus canteen.
                                </p>
                                <button
                                    className="primary-btn"
                                    onClick={() => setActiveTab("menu")}
                                >
                                    Explore Menu →
                                </button>
                            </div>

                            <div className="hero-visual">
                                <div className="hero-food-circle">
                                    <span>🍛</span>
                                </div>
                                <span className="hero-floating hero-float-one">🥞</span>
                                <span className="hero-floating hero-float-two">🍹</span>
                                <span className="hero-floating hero-float-three">🍰</span>
                            </div>
                        </section>

                        <section className="home-categories">
                            <div className="section-heading">
                                <div>
                                    <p className="eyebrow">WHAT ARE YOU CRAVING?</p>
                                    <h2>Explore Categories</h2>
                                    <p>
                                        Choose a category to discover delicious dishes.
                                    </p>
                                </div>
                            </div>

                            <div className="category-grid">
                                {FOOD_SECTIONS.map((section) => (
                                    <button
                                        className="category-card"
                                        key={section.name}
                                        onClick={() => {
                                            setActiveCategory(section.name);
                                            setSearch("");
                                            setActiveTab("menu");
                                        }}
                                    >
                                        <span className="category-icon">
                                            {section.icon}
                                        </span>
                                        <h3>{section.name}</h3>
                                        <p>{section.foods.length} delicious items</p>
                                        <span className="category-arrow">→</span>
                                    </button>
                                ))}
                            </div>
                        </section>

                        <section className="home-bottom-banner">
                            <div>
                                <p className="eyebrow">ORDER SMARTER</p>
                                <h2>Your favourite food is waiting!</h2>
                                <p>Order now and avoid waiting in long queues.</p>
                            </div>
                            <button
                                className="primary-btn"
                                onClick={() => setActiveTab("menu")}
                            >
                                Order Now →
                            </button>
                        </section>
                    </>
                )}

                {/* MENU */}
                {activeTab === "menu" && (
                    <section className="menu-page">
                        <div className="page-heading">
                            <div>
                                <p className="eyebrow">OUR FOOD COLLECTION</p>
                                <h1>Explore Our Menu</h1>
                                <p>Freshly prepared food for every craving.</p>
                            </div>
                        </div>

                        <div className="menu-search">
                            <span>🔍</span>
                            <input
                                type="text"
                                placeholder="Search your favourite food..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                            {search && (
                                <button onClick={() => setSearch("")}>×</button>
                            )}
                        </div>

                        <div className="category-tabs">
                            {FOOD_SECTIONS.map((section) => (
                                <button
                                    key={section.name}
                                    className={activeCategory === section.name ? "active" : ""}
                                    onClick={() => setActiveCategory(section.name)}
                                >
                                    <span>{section.icon}</span>
                                    {section.name}
                                </button>
                            ))}
                        </div>

                        <div className="menu-section-heading">
                            <div>
                                <h2>
                                    {selectedCategory?.icon} {activeCategory}
                                </h2>
                                <p>
                                    {search
                                        ? `Search results in ${activeCategory}`
                                        : "Choose your favourite dish"}
                                </p>
                            </div>
                        </div>

                        {loadingFoods ? (
                            <div className="loading-state">
                                Loading delicious food...
                            </div>
                        ) : foodError ? (
                            <div className="error-message">
                                {foodError}
                                <button onClick={fetchFoods}>Try Again</button>
                            </div>
                        ) : filteredFoods.length === 0 ? (
                            <div className="empty-state">
                                <span>🍽️</span>
                                <h3>No food items found</h3>
                                <p>
                                    Try another search or select a different category.
                                </p>
                            </div>
                        ) : (
                            <div className="food-grid">
                                {filteredFoods.map((food) => {
                                    const quantity =
                                        cart.find((item) => item._id === food._id)
                                            ?.quantity || 0;

                                    return (
                                        <article className="food-card" key={food._id}>
                                            <div className="food-image-wrap">
                                                <FoodImage food={food} />
                                                <span className="food-category-label">
                                                    {activeCategory}
                                                </span>
                                                {food.isAvailable === false && (
                                                    <span className="unavailable-overlay">
                                                        Currently Unavailable
                                                    </span>
                                                )}
                                            </div>

                                            <div className="food-card-content">
                                                <div className="food-card-title">
                                                    <h3>{food.name}</h3>
                                                    <span className="food-price">
                                                        ₹{food.price}
                                                    </span>
                                                </div>

                                                <p className="food-description">
                                                    {food.description ||
                                                        "Freshly prepared and delicious."}
                                                </p>

                                                {food.isAvailable === false ? (
                                                    <button
                                                        className="add-cart-btn disabled"
                                                        disabled
                                                    >
                                                        Currently Unavailable
                                                    </button>
                                                ) : quantity > 0 ? (
                                                    <div className="food-quantity-control">
                                                        <button
                                                            onClick={() =>
                                                                changeQuantity(food._id, -1)
                                                            }
                                                        >
                                                            −
                                                        </button>
                                                        <span>{quantity}</span>
                                                        <button
                                                            onClick={() =>
                                                                changeQuantity(food._id, 1)
                                                            }
                                                        >
                                                            +
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <button
                                                        className="add-cart-btn"
                                                        onClick={() => addToCart(food)}
                                                    >
                                                        + Add to Cart
                                                    </button>
                                                )}
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        )}
                    </section>
                )}

                {/* MY ORDERS */}
                {activeTab === "orders" && (
                    <section className="orders-page">
                        <div className="page-heading">
                            <div>
                                <p className="eyebrow">YOUR FOOD JOURNEY</p>
                                <h1>My Orders</h1>
                                <p>Track your orders and check their status.</p>
                            </div>
                            <button
                                className="refresh-btn"
                                onClick={() => fetchOrders(token)}
                            >
                                ↻ Refresh
                            </button>
                        </div>

                        {loadingOrders ? (
                            <div className="loading-state">
                                Loading your orders...
                            </div>
                        ) : orders.filter(
                            (order) =>
                                String(order.rollNumber || "").toUpperCase() ===
                                String(user.rollNumber || "").toUpperCase()
                        ).length === 0 ? (
                            <div className="empty-state">
                                <span>🛍️</span>
                                <h3>No orders yet</h3>
                                <p>Your placed orders will appear here.</p>
                                <button
                                    className="primary-btn"
                                    onClick={() => setActiveTab("menu")}
                                >
                                    Explore Menu
                                </button>
                            </div>
                        ) : (
                            <div className="student-orders">
                                {orders
                                    .filter(
                                        (order) =>
                                            String(order.rollNumber || "").toUpperCase() ===
                                            String(user.rollNumber || "").toUpperCase()
                                    )
                                    .map((order) => (
                                        <div
                                            className="student-order-card"
                                            key={order._id}
                                        >
                                            <div className="student-order-header">
                                                <div>
                                                    <p className="eyebrow">ORDER ID</p>
                                                    <h3>
                                                        #
                                                        {String(order._id)
                                                            .slice(-8)
                                                            .toUpperCase()}
                                                    </h3>
                                                </div>
                                                <span
                                                    className={`status-badge ${getStatusClass(order.status)}`}
                                                >
                                                    {normalizeStatus(order.status)}
                                                </span>
                                            </div>

                                            <div className="student-order-items">
                                                {(order.items || []).map((item, index) => (
                                                    <div
                                                        key={index}
                                                        className="student-order-item"
                                                    >
                                                        <span>
                                                            {FOOD_ART[item.name] || "🍽️"}{" "}
                                                            {item.name} × {item.quantity}
                                                        </span>
                                                        <span>
                                                            ₹
                                                            {Number(item.price || 0) *
                                                                Number(item.quantity || 0)}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>

                                            <div className="student-order-footer">
                                                <div>
                                                    <p>Total Amount</p>
                                                    <h3>
                                                        ₹
                                                        {Number(
                                                            order.totalAmount || 0
                                                        ).toFixed(2)}
                                                    </h3>
                                                </div>
                                                <div className="pickup-pin">
                                                    <p>Pickup PIN</p>
                                                    <strong>
                                                        {order.pickupPin ||
                                                            order.pickupCode ||
                                                            "—"}
                                                    </strong>
                                                </div>
                                            </div>

                                            {order.specialInstructions && (
                                                <p className="order-instructions">
                                                    <strong>Instructions:</strong>{" "}
                                                    {order.specialInstructions}
                                                </p>
                                            )}
                                        </div>
                                    ))}
                            </div>
                        )}
                    </section>
                )}
            </main>

            {/* CART DRAWER */}
            {cartOpen && (
                <div
                    className="drawer-backdrop"
                    onClick={() => setCartOpen(false)}
                >
                    <aside
                        className="cart-drawer"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="drawer-header">
                            <div>
                                <p className="eyebrow">YOUR SELECTION</p>
                                <h2>My Cart ({cartCount})</h2>
                            </div>
                            <button
                                className="close-btn"
                                onClick={() => setCartOpen(false)}
                            >
                                ×
                            </button>
                        </div>

                        {cart.length === 0 ? (
                            <div className="empty-cart">
                                <span>🛒</span>
                                <h3>Your cart is empty</h3>
                                <p>Add some delicious food to get started.</p>
                                <button
                                    className="primary-btn"
                                    onClick={() => {
                                        setCartOpen(false);
                                        setActiveTab("menu");
                                    }}
                                >
                                    Explore Menu
                                </button>
                            </div>
                        ) : (
                            <>
                                <div className="cart-items">
                                    {cart.map((item) => (
                                        <div className="cart-item" key={item._id}>
                                            <div className="cart-item-image">
                                                {FOOD_ART[item.name] || "🍽️"}
                                            </div>

                                            <div className="cart-item-info">
                                                <h3>{item.name}</h3>
                                                <p>
                                                    ₹
                                                    {Number(item.price || 0).toFixed(2)}
                                                </p>
                                                <div className="cart-quantity">
                                                    <button
                                                        onClick={() =>
                                                            changeQuantity(item._id, -1)
                                                        }
                                                    >
                                                        −
                                                    </button>
                                                    <span>{item.quantity}</span>
                                                    <button
                                                        onClick={() =>
                                                            changeQuantity(item._id, 1)
                                                        }
                                                    >
                                                        +
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="cart-item-end">
                                                <strong>
                                                    ₹
                                                    {(
                                                        Number(item.price || 0) *
                                                        item.quantity
                                                    ).toFixed(2)}
                                                </strong>
                                                <button
                                                    className="remove-item"
                                                    onClick={() =>
                                                        removeFromCart(item._id)
                                                    }
                                                >
                                                    Remove
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="cart-summary">
                                    <div>
                                        <span>Subtotal</span>
                                        <strong>₹{cartTotal.toFixed(2)}</strong>
                                    </div>
                                    <div className="cart-total">
                                        <span>Total Amount</span>
                                        <strong>₹{cartTotal.toFixed(2)}</strong>
                                    </div>
                                    <button
                                        className="checkout-btn"
                                        onClick={() => {
                                            setCartOpen(false);
                                            setCheckout(true);
                                        }}
                                    >
                                        Proceed to Checkout →
                                    </button>
                                </div>
                            </>
                        )}
                    </aside>
                </div>
            )}

            {/* CHECKOUT MODAL */}
            {checkout && (
                <div
                    className="modal-backdrop"
                    onClick={() => setCheckout(false)}
                >
                    <div
                        className="checkout-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-header">
                            <div>
                                <p className="eyebrow">ALMOST THERE</p>
                                <h2>Complete Your Order</h2>
                            </div>
                            <button
                                className="close-btn"
                                onClick={() => setCheckout(false)}
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={placeOrder}>
                            <div className="form-group">
                                <label>Student Name</label>
                                <input
                                    type="text"
                                    name="studentName"
                                    value={studentDetails.studentName}
                                    onChange={handleStudentDetails}
                                    placeholder="Enter your name"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Roll Number</label>
                                <input
                                    type="text"
                                    name="rollNumber"
                                    value={studentDetails.rollNumber}
                                    onChange={handleStudentDetails}
                                    placeholder="Enter your roll number"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Phone Number</label>
                                <input
                                    type="tel"
                                    name="phone"
                                    maxLength="10"
                                    value={studentDetails.phone}
                                    onChange={handleStudentDetails}
                                    placeholder="10-digit phone number"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Food Preference</label>
                                <select
                                    value={preferences}
                                    onChange={(e) => setPreferences(e.target.value)}
                                >
                                    {FOOD_PREFERENCES.map((preference) => (
                                        <option key={preference} value={preference}>
                                            {preference}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Special Instructions (Optional)</label>
                                <textarea
                                    rows="3"
                                    value={specialInstructions}
                                    onChange={(e) =>
                                        setSpecialInstructions(e.target.value)
                                    }
                                    placeholder="Any additional instructions?"
                                />
                            </div>

                            <div className="checkout-total">
                                <span>Total Amount</span>
                                <strong>₹{cartTotal.toFixed(2)}</strong>
                            </div>

                            <button type="submit" className="checkout-btn">
                                Place Order →
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* ORDER CONFIRMATION */}
            {confirmedOrder && (
                <div className="modal-backdrop">
                    <div className="confirmation-modal">
                        <div className="confirmation-icon">✓</div>
                        <p className="eyebrow">ORDER CONFIRMED</p>
                        <h2>Thank You!</h2>
                        <p>Your order has been placed successfully.</p>

                        <div className="confirmation-pin">
                            <span>Your Pickup PIN</span>
                            <strong>
                                {confirmedOrder.pickupPin ||
                                    confirmedOrder.pickupCode ||
                                    "Check My Orders"}
                            </strong>
                        </div>

                        <p className="confirmation-note">
                            Show your pickup PIN at the canteen counter when
                            collecting your order.
                        </p>

                        <button
                            className="primary-btn"
                            onClick={() => {
                                setConfirmedOrder(null);
                                setActiveTab("orders");
                                fetchOrders(token);
                            }}
                        >
                            View My Orders
                        </button>

                        <button
                            className="secondary-btn"
                            onClick={() => setConfirmedOrder(null)}
                        >
                            Continue Shopping
                        </button>
                    </div>
                </div>
            )}

            <footer className="main-footer">
                <p>© 2026 Smart Canteen. Made with ❤️ for students.</p>
            </footer>

            {/* TOAST MESSAGE */}
            {message && (
                <div className="toast-message">
                    {message}
                    <button onClick={() => setMessage("")}>×</button>
                </div>
            )}

            {/* MOBILE NAVIGATION */}
            <nav className="mobile-nav">
                <button
                    className={activeTab === "home" ? "active" : ""}
                    onClick={() => setActiveTab("home")}
                >
                    <span>🏠</span>
                    Home
                </button>
                <button
                    className={activeTab === "menu" ? "active" : ""}
                    onClick={() => setActiveTab("menu")}
                >
                    <span>🍽️</span>
                    Menu
                </button>
                <button onClick={() => setCartOpen(true)}>
                    <span>🛒</span>
                    Cart
                    {cartCount > 0 && (
                        <span className="mobile-cart-count">{cartCount}</span>
                    )}
                </button>
                <button
                    className={activeTab === "orders" ? "active" : ""}
                    onClick={() => {
                        setActiveTab("orders");
                        fetchOrders(token);
                    }}
                >
                    <span>📦</span>
                    Orders
                </button>
            </nav>
        </div>
    );
}

export default App;