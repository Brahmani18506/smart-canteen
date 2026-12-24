
const mongoose = require("mongoose");
require("dotenv").config();

const Food = require("./models/food");

const foods = [
    // TIFFIN
    {
        name: "Masala Dosa",
        price: 60,
        category: "Tiffin",
        description: "Crispy dosa served with potato masala",
        image: "https://images.unsplash.com/photo-1743517894265-c86ab035adef"
    },
    {
        name: "Idli Sambar",
        price: 40,
        category: "Tiffin",
        description: "Soft idlis served with hot sambar",
        image: "https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy%2Cf_auto%2Cq_auto%2Cw_300%2Ch_300%2Ce_grayscale%2Cc_fit/FOOD_CATALOG/IMAGES/CMS/2025/2/16/dde749d2-67b2-42b8-a877-3fc05071dba3_2a5a1119-588e-451b-a939-07c438a97741.jpg"
    },
    {
        name: "Poori",
        price: 50,
        category: "Tiffin",
        description: "Fluffy pooris served with potato curry",
        image: "https://image.cdn.shpy.in/360704/pooriwithsabji-1737971345316.jpeg?format=webp"
    },
    {
        name: "Medu Vada",
        price: 35,
        category: "Tiffin",
        description: "Crispy South Indian lentil vadas",
        image: "https://b.zmtcdn.com/data/dish_photos/b2e/0607da4896ce46f24e11392bb068bb2e.jpg"
    },
    {
        name: "Veg Upma",
        price: 35,
        category: "Tiffin",
        description: "Traditional upma with vegetables",
        image: "https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy%2Cf_auto%2Cq_auto%2Cw_300%2Ch_300%2Ce_grayscale%2Cc_fit/h3xvytpo4dxkiebnrtfu"
    },

    // LUNCH
    {
        name: "Veg Fried Rice",
        price: 80,
        category: "Lunch",
        description: "Fresh vegetable fried rice",
        image: "https://images.unsplash.com/photo-1512058564366-18510be2db19"
    },
    {
        name: "Veg Meals",
        price: 100,
        category: "Lunch",
        description: "Complete meal with rice, curry and dal",
        image: "https://images.unsplash.com/photo-1547592180-85f173990554"
    },
    {
        name: "Paneer Biryani",
        price: 120,
        category: "Lunch",
        description: "Aromatic biryani with paneer",
        image: "https://tb-static.uber.com/prod/image-proc/processed_images/98ec53b0ca445b91000d08091802eda7/bc9c318a9c96996e2d990faf2b0c65f6.jpeg"
    },
    {
        name: "Curd Rice",
        price: 60,
        category: "Lunch",
        description: "Cooling curd rice with seasoning",
        image: "https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy%2Cf_auto%2Cq_auto%2Cw_300%2Ch_300%2Cc_fit/FOOD_CATALOG/IMAGES/CMS/2025/1/31/c4aab00f-05e6-4bae-8730-21fbcafa16ad_4aafeca8-2109-438d-a06d-07047dff5946.jpg"
    },

    // SNACKS
    {
        name: "Veg Sandwich",
        price: 50,
        category: "Snacks",
        description: "Fresh vegetable sandwich",
        image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af"
    },
    {
        name: "Samosa",
        price: 20,
        category: "Snacks",
        description: "Crispy samosa with spicy potato filling",
        image: "https://images.unsplash.com/photo-1601050690597-df0568f70950"
    },
    {
        name: "French Fries",
        price: 60,
        category: "Snacks",
        description: "Golden crispy potato fries",
        image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877"
    },
    {
        name: "Veg Puff",
        price: 25,
        category: "Snacks",
        description: "Flaky puff pastry with vegetable filling",
        image: "https://cdn.zyrosite.com/cdn-ecommerce/store_01K9P5M4X266R30WVZQP2VTZ8D/assets/c7898156-da5e-4acf-8ad6-b3306eca662a.webp"
    },

    // ICE CREAMS
    {
        name: "Vanilla Ice Cream",
        price: 40,
        category: "Ice Creams",
        description: "Classic creamy vanilla ice cream",
        image: "https://cakexclusive.be/cdn/shop/files/ijs_2.jpg?v=1733861800&width=1946"
    },
    {
        name: "Chocolate Ice Cream",
        price: 50,
        category: "Ice Creams",
        description: "Rich chocolate flavoured ice cream",
        image: "https://imgix.bustle.com/uploads/image/2019/8/14/74c88f21-0415-41e3-add7-0e8b593ea067-shutterstock_98108381.jpg"
    },
    {
        name: "Strawberry Ice Cream",
        price: 50,
        category: "Ice Creams",
        description: "Sweet strawberry ice cream",
        image: "https://images.unsplash.com/photo-1497034825429-c343d7c6a68f"
    },
    {
        name: "Mango Ice Cream",
        price: 55,
        category: "Ice Creams",
        description: "Creamy mango flavoured ice cream",
        image: "https://b.zmtcdn.com/data/dish_photos/528/74dcc641b7ffb795b3c9d0e74d8cd528.jpeg"
    },
    {
        name: "Butterscotch Ice Cream",
        price: 60,
        category: "Ice Creams",
        description: "Butterscotch ice cream with crunchy bits",
        image: "https://images.unsplash.com/photo-1516559828984-fb3b99548b21"
    },

    // DESSERTS
    {
        name: "Gulab Jamun",
        price: 35,
        category: "Desserts",
        description: "Soft milk dumplings in sugar syrup",
        image: "https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy%2Cf_auto%2Cq_auto%2Cw_400/oyusmirujwwiwtw9fu0m"
    },
    {
        name: "Brownie",
        price: 60,
        category: "Desserts",
        description: "Rich and fudgy chocolate brownie",
        image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c"
    },
    {
        name: "Rasmalai",
        price: 45,
        category: "Desserts",
        description: "Soft paneer sweets in creamy milk",
        image: "https://static.wixstatic.com/media/631137_f61f3ab0e8844976b95fdf3515d81c22~mv2.jpg/v1/fill/w_980%2Ch_1198%2Cal_c%2Cq_85%2Cusm_0.66_1.00_0.01%2Cenc_avif%2Cquality_auto/Artboard%201%20%281%29.jpg"
    },
    {
        name: "Chocolate Cake",
        price: 70,
        category: "Desserts",
        description: "Soft chocolate cake slice",
        image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587"
    },
    {
        name: "Fruit Custard",
        price: 50,
        category: "Desserts",
        description: "Fresh fruits mixed with creamy custard",
        image: "https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea"
    },

    // DRINKS
    {
        name: "Fresh Lime Juice",
        price: 30,
        category: "Drinks",
        description: "Refreshing fresh lime drink",
        image: "https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy%2Cf_auto%2Cq_auto/4cfdd92708968f3d9ed0513d7685d7d7"
    },
    {
        name: "Mango Juice",
        price: 40,
        category: "Drinks",
        description: "Sweet and refreshing mango juice",
        image: "https://images.unsplash.com/photo-1546173159-315724a31696"
    },
    {
        name: "Cold Coffee",
        price: 60,
        category: "Drinks",
        description: "Chilled coffee with milk",
        image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735"
    },
    {
        name: "Chocolate Milkshake",
        price: 70,
        category: "Drinks",
        description: "Thick chocolate milkshake",
        image: "https://images.unsplash.com/photo-1572490122747-3968b75cc699"
    },
    {
        name: "Water Bottle",
        price: 20,
        category: "Drinks",
        description: "Packaged drinking water",
        image: "https://images.unsplash.com/photo-1523362628745-0c100150b504"
    }
];

const seedFoods = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB Connected!");

        // Remove unwanted food items
        await Food.deleteMany({
            name: { $in: ["Paneer Roll", "Veg Pulao"] }
        });

        // Update or insert all 28 food items
        for (const food of foods) {
            await Food.findOneAndUpdate(
                { name: food.name },
                {
                    ...food,
                    isAvailable: true
                },
                {
                    upsert: true,
                    new: true,
                    runValidators: true
                }
            );
        }

        console.log("28 food items updated successfully!");
        console.log("Paneer Roll and Veg Pulao removed successfully!");

    } catch (error) {
        console.log("Error:", error.message);
    } finally {
        await mongoose.connection.close();
    }
};

seedFoods();
