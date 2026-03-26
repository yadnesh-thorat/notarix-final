const axios = require("axios");

async function testLogin() {
    try {
        const res = await axios.post("http://localhost:5001/api/auth/login", {
            email: "admin@notarix.com",
            password: "password123"
        });
        console.log("Login Success:", res.data.user.email || res.data.user.role);
    } catch (err) {
        console.log("Login Failed:", err.response?.status, err.response?.data);
    }
}

testLogin();
