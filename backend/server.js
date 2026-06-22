const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const db = require("./db");

const app = express();

app.use(cors());
app.use(bodyParser.json());

/* Home Route */
app.get("/", (req, res) => {
    res.send("ShopSphere Server Running");
});

/* Register User */
app.post("/register", (req, res) => {

    const { name, email, password } = req.body;

    const checkSql =
    "SELECT * FROM users WHERE email = ?";

    db.query(checkSql, [email], (err, result) => {

        if(err){
            return res.status(500).json({
                message:"Database Error"
            });
        }

        if(result.length > 0){
            return res.json({
                success:false,
                message:"Email Already Registered"
            });
        }

        const sql =
        "INSERT INTO users(name,email,password) VALUES(?,?,?)";

        db.query(
            sql,
            [name,email,password],
            (err,data)=>{

                if(err){
                    return res.status(500).json({
                        message:"Registration Failed"
                    });
                }

                res.json({
                    success:true,
                    message:"Registration Successful"
                });

            }
        );

    });

});

/* Login User */
app.post("/login", (req, res) => {

    const { email, password } = req.body;

    const sql =
    "SELECT * FROM users WHERE email = ? AND password = ?";

    db.query(
        sql,
        [email,password],
        (err,result)=>{

            if(err){
                return res.status(500).json({
                    message:"Database Error"
                });
            }

            if(result.length > 0){

                res.json({
                    success:true,
                    userId:result[0].id,
                    message:"Login Successful"
                });

            }
            else{

                res.json({
                    success:false,
                    message:"Invalid Email Or Password"
                });

            }

        }
    );

});

/* Get All Users */
app.get("/users", (req, res) => {

    db.query(
        "SELECT * FROM users",
        (err,result)=>{

            if(err){
                return res.status(500).json(err);
            }

            res.json(result);

        }
    );

});

/* Get Products */
app.get("/products", (req, res) => {

    db.query(
        "SELECT * FROM products",
        (err,result)=>{

            if(err){
                return res.status(500).json(err);
            }

            res.json(result);

        }
    );

});

/* Add Product */
app.post("/add-product", (req, res) => {

    const {
        name,
        price,
        image,
        description
    } = req.body;

    const sql =
    `INSERT INTO products
    (name,price,image,description)
    VALUES(?,?,?,?)`;

    db.query(
        sql,
        [name,price,image,description],
        (err,result)=>{

            if(err){
                return res.status(500).json({
                    message:"Failed"
                });
            }

            res.json({
                success:true,
                message:"Product Added"
            });

        }
    );

});

/* Add To Cart */
app.post("/add-cart", (req, res) => {

    const {
        user_id,
        product_id
    } = req.body;

    const sql =
    `INSERT INTO cart
    (user_id,product_id,quantity)
    VALUES(?,?,1)`;

    db.query(
        sql,
        [user_id,product_id],
        (err,result)=>{

            if(err){
                return res.status(500).json({
                    message:"Failed"
                });
            }

            res.json({
                success:true,
                message:"Added To Cart"
            });

        }
    );

});

/* View Cart */
app.get("/cart/:userId", (req, res) => {

    const userId =
    req.params.userId;

    const sql = `
    SELECT
    cart.id,
    products.name,
    products.price,
    products.image,
    cart.quantity
    FROM cart
    JOIN products
    ON cart.product_id = products.id
    WHERE cart.user_id = ?
    `;

    db.query(
        sql,
        [userId],
        (err,result)=>{

            if(err){
                return res.status(500).json(err);
            }

            res.json(result);

        }
    );

});

/* Remove Cart Item */
app.get("/remove-cart/:id", (req, res) => {

    const id =
    req.params.id;

    const sql =
    "DELETE FROM cart WHERE id = ?";

    db.query(
        sql,
        [id],
        (err,result)=>{

            if(err){
                return res.status(500).json({
                    message:"Failed"
                });
            }

            res.json({
                success:true,
                message:"Removed"
            });

        }
    );

});

/* Place Order */
app.post("/place-order", (req, res) => {

    const {
        user_id,
        total
    } = req.body;

    const sql =
    `INSERT INTO orders
    (user_id,total)
    VALUES(?,?)`;

    db.query(
        sql,
        [user_id,total],
        (err,result)=>{

            if(err){
                return res.status(500).json({
                    message:"Order Failed"
                });
            }

            db.query(
                "DELETE FROM cart WHERE user_id=?",
                [user_id]
            );

            res.json({
                success:true,
                message:"Order Placed Successfully"
            });

        }
    );

});

/* View Orders */
app.get("/orders/:userId", (req, res) => {

    const userId =
    req.params.userId;

    const sql =
    "SELECT * FROM orders WHERE user_id=?";

    db.query(
        sql,
        [userId],
        (err,result)=>{

            if(err){
                return res.status(500).json(err);
            }

            res.json(result);

        }
    );

});

app.listen(5000, () => {
    console.log("Server running on port 5000");
});