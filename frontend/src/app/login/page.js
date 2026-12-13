"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import API_URL from "@/lib/api";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e) => {
  e.preventDefault();

  try {
    console.log("API URL:", `${API_URL}/auth/login`);
    const response = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: email,
        password: password,
      }),
    });

    const data = await response.json();

    //console.log(data); same as below
    if (response.ok) {
  localStorage.setItem("token", data.token);
  router.push("/");
  alert("Login successful!");
} else {
  alert(data.message);
}

  } catch (error) {
    console.log("Login failed:", error);
  }
};

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-100">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow">
        <h1 className="mb-2 text-3xl font-bold text-gray-900">
          WebhookHub
        </h1>

        <p className="mb-6 text-gray-500">
          Login to your account
        </p>

        <form onSubmit={handleLogin}>
          <label className="mb-2 block text-black">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mb-4 w-full rounded border p-3 text-gray-950"
            placeholder="Enter your email"
          />

          <label className="mb-2 block text-black">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mb-6 w-full rounded border p-3 text-gray-500"
            placeholder="Enter your password"
          />

          <button
            type="submit"
            className="w-full rounded bg-blue-600 p-3 text-white hover:bg-blue-700"
          >
            Login
          </button>
        </form>
      </div>
    </main>
  );
}
