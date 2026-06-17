const axios = require("axios");

async function testCompanyLogin() {
    try {
        const res = await axios.post("http://localhost:5001/api/auth/login", {
            email: "company@notarix.com",
            password: "password123"
        });
        console.log("SUCCESS:", JSON.stringify(res.data, null, 2));
    } catch (err) {
        console.error("FAILED:", err.response?.status, err.response?.data);
    }
}

testCompanyLogin();
