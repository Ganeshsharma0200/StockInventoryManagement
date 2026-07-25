function validateForm() {
    // Reset error messages
    document.getElementById("user").innerHTML = "";
    document.getElementById("passError").innerHTML = "";
    document.getElementById("emailError").innerHTML = "";
    document.getElementById("phoneError").innerHTML = "";

    // Validate Name
    var name = document.getElementById("user").value;
    if (name.trim() === "") {
        document.getElementById("user").innerHTML = "Name is required";
        return false;
    }

    // Validate Password
    var password = document.getElementById("pass").value;
    if (password.length < 6) {
        document.getElementById("passError").innerHTML = "Password should not be less than 6 characters length";
        return false;
    }

    // Validate Email
    var email = document.getElementById("email").value;
    var emailPattern = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/;
    if (!emailPattern.test(email)) {
        document.getElementById("emailError").innerHTML = "Invalid email format";
        return false;
    }

    // Validate Phone Number
    var phone = document.getElementById("phone").value;
    if (phone.length !== 10 || isNaN(phone)) {
        document.getElementById("phoneError").innerHTML = "Phone number should contain 10 digits only.";
        return false;
    }

    return true;
}