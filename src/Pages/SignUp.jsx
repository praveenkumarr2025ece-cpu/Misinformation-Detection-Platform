
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/axios";

import PhoneInput from "react-phone-number-input";
import "react-phone-number-input/style.css";

const signUpSchema = z.object({
    name: z.string().min(2, "Name must contain at least 2 characters"),
    email: z.email("Enter a valid email address"),
    phone: z.string().min(8, "Enter a valid phone number"),
    password: z.string().min(6, "Password must contain at least 6 characters")
});

function SignUp() {

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    async function handleSignUp(e) {
        e.preventDefault();

        setMessage("");

        const result = signUpSchema.safeParse({
            name,
            email,
            phone,
            password
        });

        if (!result.success) {
            setMessage(result.error.issues[0].message);
            return;
        }

        try {
            setLoading(true);

            const response = await API.post("/user/register", {
                name,
                email,
                phone,
                password
            });

            if (response.data.success) {

                alert("Registration Successful! Please login.");

                setName("");
                setEmail("");
                setPhone("");
                setPassword("");

                navigate("/signin");
            }

        } catch (error) {

            setMessage(
                error.response?.data?.message ||
                "Registration failed. Please try again."
            );

        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-5">
            <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-lg border">

                <h1 className="text-3xl font-bold text-center text-blue-700 mb-2">
                    Create Account
                </h1>

                <p className="text-center text-gray-500 mb-8">
                    Join TruthLens and start verifying information.
                </p>

                <form onSubmit={handleSignUp} className="space-y-4">

                    <Input
                        type="text"
                        placeholder="Enter Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                    />

                    <Input
                        type="email"
                        placeholder="Enter Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Phone Number
                        </label>

                        <PhoneInput
                            international
                            defaultCountry="IN"
                            countryCallingCodeEditable={false}
                            value={phone}
                            onChange={(value) => setPhone(value || "")}
                            placeholder="Enter phone number"
                            className="truthlens-phone-input"
                        />

                        <p className="text-xs text-gray-500 mt-2">
                            Select your country and enter your phone number.
                        </p>
                    </div>

                    <Input
                        type="password"
                        placeholder="Enter Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />

                    {message && (
                        <p className="text-sm text-red-600">
                            {message}
                        </p>
                    )}

                    <Button
                        type="submit"
                        className="w-full"
                        disabled={loading}
                    >
                        {loading ? "Creating Account..." : "Create Account"}
                    </Button>

                </form>

                <p className="text-center text-sm text-gray-600 mt-6">
                    Already have an account?{" "}
                    <Link to="/signin" className="text-blue-700 font-semibold">
                        Login
                    </Link>
                </p>

            </div>
        </div>
    );
}

export default SignUp;
