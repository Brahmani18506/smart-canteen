
import { useState, useEffect } from "react";

// Replace this with your actual Render backend URL
const API_URL = import.meta.env.VITE_API_URL;

function App() {
    // FOOD MENU
    const [foods, setFoods] = useState([]);
    const [loadingFoods, setLoadingFoods] = useState(true);
    const [foodError, setFoodError] = useState("");

    // CART
    const [cart, setCart] = useState([]);
    const [showCart, setShowCart] = useState(false);
    const [showCheckout, setShowCheckout] = useState(false);

    // STUDENT DETAILS
    const [studentName, setStudentName] = useState("");
    const [rollNumber, setRollNumber] = useState("");
    const [phone, setPhone] = useState("");

    // ORDERS
    const [orders, setOrders] = useState([]);
    const [placedOrder, setPlacedOrder] = useState(null);

    // PAGE
    const [view, setView] = useState("student");

    // LOADING AND ERROR STATES
    const [placingOrder, setPlacingOrder] = useState(false);
    const [orderError, setOrderError] = useState("");

    // FETCH FOOD ITEMS
    const fetchFoods = async () => {
        try {
            setLoadingFoods(true);

            const response = await fetch(`${API_URL}/foods`);

            if (!response.ok) {
                throw new Error("Unable to fetch food items");
            }

            const data = await response.json();

            const formattedFoods = data.map((food) => ({
                ...food,
                id: food._id,
                available: food.isAvailable,
                emoji: "🍽️"
            }));

            setFoods(formattedFoods);
            setFoodError("");

        } catch (error) {
            console.error(error);
            setFoodError("Unable to load food items. Please try again.");

        } finally {
            setLoadingFoods(false);
        }
    };

    // FETCH ORDERS
    const fetchOrders = async () => {
        try {
            const response = await fetch(`${API_URL}/orders`);

            if (!response.ok) {
                throw new Error("Unable to fetch orders");
            }

            const data = await response.json();

            const formattedOrders = data.map((order) => ({
                ...order,
                orderId: order._id,
                total: order.totalAmount,
                status: order.status
            }));

            setOrders(formattedOrders);

        } catch (error) {
            console.error("Order fetching error:", error);
        }
    };

    useEffect(() => {
        fetchFoods();
        fetchOrders();
    }, []);

    // SCROLL TO CART
    useEffect(() => {
        if (showCart && view === "student") {
            document.getElementById("cart-section")?.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }
    }, [showCart, view]);

    // ADD TO CART
    const addToCart = (food) => {
        if (!food.available) return;

        setPlacedOrder(null);

        const existingItem = cart.find(
            (item) => item.id === food.id
        );

        if (existingItem) {
            setCart(
                cart.map((item) =>
                    item.id === food.id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                )
            );

        } else {
            setCart([
                ...cart,
                { ...food, quantity: 1 }
            ]);
        }
    };

    // INCREASE QUANTITY
    const increaseQuantity = (id) => {
        setCart(
            cart.map((item) =>
                item.id === id
                    ? { ...item, quantity: item.quantity + 1 }
                    : item
            )
        );
    };

    // DECREASE QUANTITY
    const decreaseQuantity = (id) => {
        setCart(
            cart
                .map((item) =>
                    item.id === id
                        ? { ...item, quantity: item.quantity - 1 }
                        : item
                )
                .filter((item) => item.quantity > 0)
        );
    };

    // TOTAL ITEMS
    const totalItems = cart.reduce(
        (total, item) => total + item.quantity,
        0
    );

    // TOTAL PRICE
    const totalPrice = cart.reduce(
        (total, item) => total + item.price * item.quantity,
        0
    );

    // PLACE ORDER
    const placeOrder = async (e) => {
        e.preventDefault();

        if (cart.length === 0) {
            setOrderError("Your cart is empty.");
            return;
        }

        try {
            setPlacingOrder(true);
            setOrderError("");

            const orderData = {
                studentName,
                rollNumber,
                phone,
                items: cart.map((item) => ({
                    foodId: item.id,
                    quantity: item.quantity
                }))
            };

            const response = await fetch(`${API_URL}/orders`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(orderData)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Order could not be placed");
            }

            const newOrder = {
                ...result,
                orderId: result._id,
                pickupPin: result.pickupPin,
                rollNumber,
                phone,
                total: result.totalAmount,
                status: result.status
            };

            setPlacedOrder(newOrder);

            setCart([]);
            setShowCheckout(false);
            setShowCart(false);

            setStudentName("");
            setRollNumber("");
            setPhone("");

            await fetchOrders();

        } catch (error) {
            console.error(error);
            setOrderError(error.message);

        } finally {
            setPlacingOrder(false);
        }
    };

    // UPDATE ORDER STATUS
    const updateOrderStatus = async (orderId, newStatus) => {
        try {
            const statusMap = {
                "Pending": "Order Placed",
                "Order Placed": "Order Placed",
                "Preparing": "Preparing",
                "Ready": "Ready for Pickup",
                "Ready for Pickup": "Ready for Pickup",
                "Completed": "Collected",
                "Collected": "Collected",
                "Cancelled": "Cancelled"
            };

            const backendStatus = statusMap[newStatus];

            if (!backendStatus) {
                throw new Error("Invalid order status");
            }

            const response = await fetch(
                `${API_URL}/orders/${orderId}/status`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        status: backendStatus
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Status update failed");
            }

            const updatedOrder = result.order;

            setOrders((previousOrders) =>
                previousOrders.map((order) =>
                    order.orderId === orderId
                        ? {
                            ...order,
                            status: updatedOrder.status
                        }
                        : order
                )
            );

            setPlacedOrder((previousOrder) =>
                previousOrder && previousOrder.orderId === orderId
                    ? {
                        ...previousOrder,
                        status: updatedOrder.status
                    }
                    : previousOrder
            );

        } catch (error) {
            alert(error.message);
        }
    };

    // CHANGE FOOD AVAILABILITY
    const toggleAvailability = async (id) => {
        const food = foods.find((item) => item.id === id);

        if (!food) return;

        try {
            const response = await fetch(
                `${API_URL}/foods/${id}/availability`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        isAvailable: !food.available
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Update failed");
            }

            setFoods((previousFoods) =>
                previousFoods.map((item) =>
                    item.id === id
                        ? {
                            ...item,
                            available: result.isAvailable,
                            isAvailable: result.isAvailable
                        }
                        : item
                )
            );

        } catch (error) {
            alert(error.message);
        }
    };

    // ORDER COUNTS
    const pendingOrders = orders.filter(
        (order) =>
            order.status === "Order Placed" ||
            order.status === "Preparing" ||
            order.status === "Ready for Pickup"
    ).length;

    const completedOrders = orders.filter(
        (order) => order.status === "Collected"
    ).length;

    return (
        <div className="app">

            <style>{`
                * {
                    margin: 0;
                    padding: 0;
                    box-sizing: border-box;
                }

                html {
                    scroll-behavior: smooth;
                }

                body {
                    font-family: Arial, sans-serif;
                    background: #fffaf5;
                    color: #333;
                }

                button, select {
                    cursor: pointer;
                    border: none;
                    border-radius: 7px;
                }

                button:disabled {
                    cursor: not-allowed;
                    opacity: 0.6;
                }

                .navbar {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 20px 7%;
                    background: white;
                    box-shadow: 0 2px 10px rgba(0,0,0,0.08);
                    flex-wrap: wrap;
                    gap: 15px;
                    position: sticky;
                    top: 0;
                    z-index: 10;
                }

                .navbar h2 {
                    color: #e76f00;
                }

                .nav-links {
                    display: flex;
                    gap: 20px;
                    flex-wrap: wrap;
                }

                .nav-links button {
                    background: none;
                    color: #333;
                    font-weight: bold;
                    font-size: 15px;
                }

                .nav-links button:hover {
                    color: #e76f00;
                }

                .manager-btn, .cart-btn, .order-btn {
                    background: #e76f00;
                    color: white;
                    padding: 12px 20px;
                }

                .hero {
                    margin: 30px 7%;
                    padding: 75px 30px;
                    background: #ffead6;
                    border-radius: 18px;
                    text-align: center;
                }

                .hero h1 {
                    font-size: 40px;
                    color: #b94f00;
                    margin-bottom: 15px;
                }

                .hero p {
                    margin-bottom: 25px;
                    font-size: 18px;
                }

                .menu {
                    padding: 35px 7%;
                    text-align: center;
                }

                .menu h2 {
                    font-size: 30px;
                    margin-bottom: 10px;
                }

                .menu > p {
                    color: gray;
                    margin-bottom: 30px;
                }

                .food-container {
                    display: flex;
                    justify-content: center;
                    gap: 25px;
                    flex-wrap: wrap;
                }

                .food-card {
                    background: white;
                    padding: 22px;
                    width: 230px;
                    border-radius: 15px;
                    box-shadow: 0 3px 12px rgba(0,0,0,0.08);
                }

                .food-image {
                    width: 100%;
                    height: 150px;
                    object-fit: cover;
                    border-radius: 10px;
                    margin-bottom: 15px;
                    display: block;
                    background: #fff0e3;
                }

                .food-card h3 {
                    margin-bottom: 10px;
                }

                .food-card p {
                    margin-bottom: 12px;
                    font-weight: bold;
                }

                .available {
                    color: green;
                    display: block;
                    margin-bottom: 15px;
                }

                .unavailable {
                    color: red;
                    display: block;
                    margin-bottom: 15px;
                }

                .food-card button {
                    background: #e76f00;
                    color: white;
                    width: 100%;
                    padding: 11px;
                }

                .food-card button:disabled {
                    background: gray;
                }

                .unavailable-card {
                    opacity: 0.45;
                }

                .cart-section, .checkout-section,
                .confirmation-section {
                    max-width: 850px;
                    margin: 40px auto;
                    padding: 30px;
                    background: white;
                    border-radius: 15px;
                    box-shadow: 0 3px 12px rgba(0,0,0,0.08);
                    scroll-margin-top: 100px;
                }

                .cart-section h2, .checkout-section h2 {
                    color: #b94f00;
                    margin-bottom: 25px;
                }

                .cart-item {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 15px;
                    padding: 20px 0;
                    border-bottom: 1px solid #eee;
                }

                .cart-item p {
                    color: gray;
                    margin-top: 5px;
                }

                .quantity-controls {
                    display: flex;
                    align-items: center;
                    gap: 15px;
                }

                .quantity-controls button {
                    background: #e76f00;
                    color: white;
                    width: 30px;
                    height: 30px;
                }

                .cart-total {
                    text-align: right;
                    margin-top: 25px;
                }

                .checkout-btn {
                    background: #e76f00;
                    color: white;
                    padding: 13px 25px;
                    margin-top: 15px;
                }

                .checkout-section {
                    max-width: 550px;
                }

                .checkout-section form {
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                }

                .checkout-section label {
                    font-weight: bold;
                }

                .checkout-section input {
                    padding: 13px;
                    border: 1px solid #ddd;
                    border-radius: 7px;
                    font-size: 15px;
                }

                .confirmation-section {
                    max-width: 550px;
                    text-align: center;
                }

                .confirmation-section h2 {
                    color: green;
                    margin-bottom: 15px;
                }

                .order-details {
                    margin-top: 25px;
                    padding: 20px;
                    background: #fff7ed;
                    border-radius: 12px;
                    line-height: 2;
                }

                .pickup-pin {
                    background: #ffead6;
                    padding: 20px;
                    margin: 20px 0;
                    border-radius: 10px;
                }

                .pickup-pin h2 {
                    color: #e76f00;
                    font-size: 35px;
                    letter-spacing: 6px;
                }

                .dashboard {
                    padding: 35px 7%;
                }

                .dashboard h1 {
                    color: #b94f00;
                    margin-bottom: 10px;
                }

                .dashboard-subtitle {
                    color: gray;
                    margin-bottom: 30px;
                }

                .stats-container {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 20px;
                    margin-bottom: 35px;
                }

                .stat-card {
                    background: white;
                    padding: 25px;
                    border-radius: 12px;
                    box-shadow: 0 3px 12px rgba(0,0,0,0.07);
                    text-align: center;
                }

                .stat-card h2 {
                    font-size: 32px;
                    color: #e76f00;
                    margin-bottom: 8px;
                }

                .stat-card p {
                    color: gray;
                }

                .dashboard-heading {
                    margin: 30px 0 20px;
                    color: #333;
                }

                .manager-food-list {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
                    gap: 20px;
                }

                .manager-food-card {
                    background: white;
                    padding: 22px;
                    border-radius: 12px;
                    box-shadow: 0 3px 12px rgba(0,0,0,0.07);
                }

                .manager-food-card h3 {
                    margin: 10px 0;
                }

                .availability-btn {
                    width: 100%;
                    padding: 12px;
                    margin-top: 15px;
                    color: white;
                }

                .on-btn {
                    background: green;
                }

                .off-btn {
                    background: #777;
                }

                .order-card {
                    background: white;
                    padding: 25px;
                    border-radius: 12px;
                    margin-bottom: 20px;
                    box-shadow: 0 3px 12px rgba(0,0,0,0.07);
                }

                .order-card h3 {
                    color: #b94f00;
                    margin-bottom: 15px;
                }

                .order-card p {
                    margin: 10px 0;
                    line-height: 1.5;
                }

                .status-select {
                    padding: 12px;
                    border: 1px solid #ddd;
                    margin-top: 10px;
                    width: 100%;
                    max-width: 300px;
                    background: #fffaf5;
                }

                .empty-orders {
                    background: white;
                    padding: 35px;
                    text-align: center;
                    border-radius: 12px;
                    color: gray;
                }

                .error-message {
                    color: red;
                    margin: 15px 0;
                }

                .success-message {
                    color: green;
                    margin: 15px 0;
                }

                @media(max-width: 650px) {
                    .navbar {
                        flex-direction: column;
                    }

                    .hero h1 {
                        font-size: 29px;
                    }

                    .stats-container {
                        grid-template-columns: 1fr;
                    }

                    .cart-item {
                        flex-wrap: wrap;
                    }

                    .cart-section, .checkout-section,
                    .confirmation-section {
                        margin: 20px;
                    }
                }
            `}</style>

            {/* NAVBAR */}
            <nav className="navbar">
                <h2>🍴 Smart Canteen</h2>

                <div className="nav-links">
                    <button onClick={() => {
                        setView("student");
                        setShowCart(false);
                        setShowCheckout(false);
                    }}>
                        Student Home
                    </button>

                    <button onClick={() => {
                        setView("manager");
                        setShowCart(false);
                        setShowCheckout(false);
                        fetchFoods();
                        fetchOrders();
                    }}>
                        Manager Dashboard
                    </button>
                </div>

                {view === "student" && (
                    <button
                        className="cart-btn"
                        onClick={() => {
                            setShowCart((previous) => !previous);
                            setShowCheckout(false);
                        }}
                    >
                        🛒 Cart ({totalItems})
                    </button>
                )}
            </nav>

            {/* STUDENT INTERFACE */}
            {view === "student" && (
                <>
                    <section className="hero">
                        <h1>Hungry? Skip the Queue!</h1>

                        <p>
                            Order your favourite food online
                            and collect it when it's ready.
                        </p>

                        <button
                            className="order-btn"
                            onClick={() =>
                                document.getElementById("menu").scrollIntoView({
                                    behavior: "smooth"
                                })
                            }
                        >
                            Explore Menu
                        </button>
                    </section>

                    {/* FOOD MENU */}
                    <section className="menu" id="menu">
                        <h2>Today's Menu</h2>
                        <p>Fresh food, just a few clicks away!</p>

                        {loadingFoods && <p>Loading food items...</p>}

                        {foodError && (
                            <div className="error-message">
                                {foodError}
                                <br />
                                <button
                                    className="checkout-btn"
                                    onClick={fetchFoods}
                                >
                                    Try Again
                                </button>
                            </div>
                        )}

                        {!loadingFoods && !foodError && foods.length === 0 && (
                            <p>No food items available.</p>
                        )}

                        <div className="food-container">
                            {foods.map((food) => (
                                <div
                                    className={`food-card ${
                                        !food.available ? "unavailable-card" : ""
                                    }`}
                                    key={food.id}
                                >
                                    <img
                                        className="food-image"
                                        src={food.image || "https://placehold.co/600x400/fff0e3/b94f00?text=Food+Image"}
                                        alt={food.name}
                                        onError={(e) => {
                                            e.currentTarget.onerror = null;
                                            e.currentTarget.src = "https://placehold.co/600x400/fff0e3/b94f00?text=Food+Image";
                                        }}
                                    />

                                    <h3>{food.name}</h3>
                                    <p>₹{food.price}</p>

                                    <span className={
                                        food.available ? "available" : "unavailable"
                                    }>
                                        {food.available ? "Available" : "Out of Stock"}
                                    </span>

                                    <button
                                        disabled={!food.available}
                                        onClick={() => addToCart(food)}
                                    >
                                        {food.available ? "Add to Cart" : "Unavailable"}
                                    </button>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* CART */}
                    {showCart && (
                        <section className="cart-section" id="cart-section">
                            <h2>My Shopping Cart 🛒</h2>

                            {cart.length === 0 ? (
                                <p>Your cart is empty!</p>
                            ) : (
                                <>
                                    {cart.map((item) => (
                                        <div className="cart-item" key={item.id}>
                                            <div>
                                                <h3>{item.emoji} {item.name}</h3>
                                                <p>₹{item.price} each</p>
                                            </div>

                                            <div className="quantity-controls">
                                                <button onClick={() => decreaseQuantity(item.id)}>
                                                    -
                                                </button>

                                                <span>{item.quantity}</span>

                                                <button onClick={() => increaseQuantity(item.id)}>
                                                    +
                                                </button>
                                            </div>

                                            <strong>
                                                ₹{item.price * item.quantity}
                                            </strong>
                                        </div>
                                    ))}

                                    <div className="cart-total">
                                        <h3>Total: ₹{totalPrice}</h3>

                                        <button
                                            className="checkout-btn"
                                            onClick={() => {
                                                setShowCheckout(true);
                                                setShowCart(false);
                                                setOrderError("");
                                            }}
                                        >
                                            Proceed to Checkout
                                        </button>
                                    </div>
                                </>
                            )}
                        </section>
                    )}

                    {/* CHECKOUT */}
                    {showCheckout && (
                        <section className="checkout-section">
                            <h2>Complete Your Order 🛒</h2>

                            <form onSubmit={placeOrder}>
                                <label>Student Name</label>

                                <input
                                    type="text"
                                    placeholder="Enter your name"
                                    value={studentName}
                                    onChange={(e) => setStudentName(e.target.value)}
                                    required
                                />

                                <label>Roll Number</label>

                                <input
                                    type="text"
                                    placeholder="Enter your roll number"
                                    value={rollNumber}
                                    onChange={(e) => setRollNumber(e.target.value)}
                                    required
                                />

                                <label>Phone Number</label>

                                <input
                                    type="tel"
                                    placeholder="Enter phone number"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    pattern="[0-9]{10}"
                                    maxLength="10"
                                    required
                                />

                                <h3>Order Total: ₹{totalPrice}</h3>

                                {orderError && (
                                    <p className="error-message">{orderError}</p>
                                )}

                                <button
                                    type="submit"
                                    className="checkout-btn"
                                    disabled={placingOrder}
                                >
                                    {placingOrder ? "Placing Order..." : "Confirm Order"}
                                </button>
                            </form>
                        </section>
                    )}

                    {/* ORDER CONFIRMATION */}
                    {placedOrder && (
                        <section className="confirmation-section">
                            <h2>🎉 Order Placed Successfully!</h2>

                            <p>Thank you, {placedOrder.studentName}!</p>

                            <div className="order-details">
                                <h3>Order Details</h3>

                                <p>Order ID: {placedOrder.orderId}</p>
                                <p>Roll Number: {placedOrder.rollNumber}</p>

                                {placedOrder.items.map((item, index) => (
                                    <p key={index}>
                                        {item.name} × {item.quantity}
                                    </p>
                                ))}

                                <p>Total Amount: ₹{placedOrder.total}</p>

                                <div className="pickup-pin">
                                    <h2>{placedOrder.pickupPin}</h2>
                                    <p>Your Pickup PIN</p>
                                </div>

                                <p>Status: {placedOrder.status}</p>
                            </div>
                        </section>
                    )}

                    {/* MY ORDERS */}
                    <section className="menu">
                        <h2>My Orders</h2>

                        {orders.length === 0 ? (
                            <p>You haven't placed any orders yet.</p>
                        ) : (
                            orders.map((order) => (
                                <div className="order-card" key={order.orderId}>
                                    <h3>Order ID: {order.orderId}</h3>
                                    <p>Total: ₹{order.total}</p>
                                    <p>
                                        Status: <strong>{order.status}</strong>
                                    </p>
                                </div>
                            ))
                        )}
                    </section>
                </>
            )}

            {/* MANAGER DASHBOARD */}
            {view === "manager" && (
                <section className="dashboard">
                    <h1>Welcome, Canteen Manager 👨‍🍳</h1>

                    <p className="dashboard-subtitle">
                        Manage incoming orders and food availability.
                    </p>

                    <button
                        className="checkout-btn"
                        onClick={() => {
                            fetchFoods();
                            fetchOrders();
                        }}
                    >
                        Refresh Dashboard
                    </button>

                    {/* STATISTICS */}
                    <div className="stats-container">
                        <div className="stat-card">
                            <h2>{orders.length}</h2>
                            <p>Total Orders</p>
                        </div>

                        <div className="stat-card">
                            <h2>{pendingOrders}</h2>
                            <p>Pending Orders</p>
                        </div>

                        <div className="stat-card">
                            <h2>{completedOrders}</h2>
                            <p>Completed Orders</p>
                        </div>
                    </div>

                    {/* FOOD AVAILABILITY */}
                    <h2 className="dashboard-heading">
                        Food Availability Management
                    </h2>

                    {loadingFoods ? (
                        <p>Loading foods...</p>
                    ) : (
                        <div className="manager-food-list">
                            {foods.map((food) => (
                                <div className="manager-food-card" key={food.id}>
                                    <img
                                        className="food-image"
                                        src={food.image || "https://placehold.co/600x400/fff0e3/b94f00?text=Food+Image"}
                                        alt={food.name}
                                        onError={(e) => {
                                            e.currentTarget.onerror = null;
                                            e.currentTarget.src = "https://placehold.co/600x400/fff0e3/b94f00?text=Food+Image";
                                        }}
                                    />

                                    <h3>{food.name}</h3>
                                    <p>Price: ₹{food.price}</p>

                                    <p>
                                        Status: {food.available ? "Available" : "Unavailable"}
                                    </p>

                                    <button
                                        className={`availability-btn ${
                                            food.available ? "on-btn" : "off-btn"
                                        }`}
                                        onClick={() => toggleAvailability(food.id)}
                                    >
                                        {food.available
                                            ? "Mark as Unavailable"
                                            : "Make Available"}
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* INCOMING ORDERS */}
                    <h2 className="dashboard-heading">
                        Incoming Student Orders 📋
                    </h2>

                    <p className="dashboard-subtitle">
                        Orders currently in the system: {orders.length}
                    </p>

                    {orders.length === 0 ? (
                        <div className="empty-orders">
                            <h3>No orders yet!</h3>
                            <p>Student orders will appear here.</p>
                        </div>
                    ) : (
                        orders.map((order) => (
                            <div className="order-card" key={order.orderId}>
                                <h3>Order ID: {order.orderId}</h3>

                                <p>
                                    Student Name: <strong>{order.studentName}</strong>
                                </p>

                                <p>Roll Number: {order.rollNumber || "Not saved yet"}</p>

                                <p>Phone Number: {order.phone || "Not saved yet"}</p>

                                <p><strong>Ordered Items:</strong></p>

                                {order.items.map((item, index) => (
                                    <p key={index}>
                                        {item.name} × {item.quantity}
                                    </p>
                                ))}

                                <p>
                                    Total Amount: <strong>₹{order.total}</strong>
                                </p>

                                <p>
                                    Current Status: <strong>{order.status}</strong>
                                </p>

                                <label>
                                    <strong>Update Order Status:</strong>
                                </label>

                                <br />

                                <select
                                    className="status-select"
                                    value={order.status}
                                    onChange={(e) =>
                                        updateOrderStatus(order.orderId, e.target.value)
                                    }
                                >
                                    <option value="Order Placed">Order Placed</option>
                                    <option value="Preparing">Preparing</option>
                                    <option value="Ready for Pickup">Ready for Pickup</option>
                                    <option value="Collected">Completed</option>
                                    <option value="Cancelled">Cancelled</option>
                                </select>
                            </div>
                        ))
                    )}
                </section>
            )}
        </div>
    );
}

export default App;
