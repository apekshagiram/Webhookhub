"use client";
import API_URL from "@/lib/api";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  console.log("WEBHOOKHUB FRONTEND LOADED");
  const [message, setMessage] = useState("Not connected yet");
  const [endpoints, setEndpoints] = useState([]);
  const [newWebhook, setNewWebhook] = useState("");
  const [requests, setRequests] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const safeHeaders = selectedRequest?.headers
    ? Object.fromEntries(
        Object.entries(selectedRequest.headers).filter(
          ([key]) =>
            !["authorization", "cookie", "x-api-key","host","connection","content-length","accept-encoding",].includes(
              key.toLowerCase(),
            ),
        ),
      )
    : {};

  console.log("SAFE HEADERS:", safeHeaders);


  const [steps, setSteps] = useState([]);
  const router = useRouter();
  const checkLogin = () => {
    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/login");
    }
  };

  const checkConnection = async () => {
    try {
      const response = await fetch("http://localhost:3000/health");

      const data = await response.text();

      setMessage(data);
    } catch (error) {
      setMessage("Backend connection failed");
    }
  };

  //it will automatically fetch the user's endpoints of webhook
  const fetchEndpoints = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(`${API_URL}/webhook/user`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log("Response Status:", response.status);

      const data = await response.json();
      if (response.status === 401) {
        localStorage.removeItem("token");
        router.push("/login");
        return;
      }
      console.log("API Response:", data);

      if (response.status === 401) {
        console.log("401 detected");
        localStorage.removeItem("token");
        console.log("Token removed");
        //router.push("/login");
        window.location.href = "/login";
        return;
      }

      // console.log("API Response:", data);
      // console.log("Is Array:", Array.isArray(data));

      console.log("My Webhook Endpoints:", data);

      setEndpoints(data.webhooks);
      console.log("Webhooks received:", data.webhooks);
      console.log("Endpoints State:", data.webhooks);
    } catch (error) {
      console.log("Error fetching endpoints:", error);
    }
  };
  //   useEffect(() => {
  //     fetchEndpoints();
  //   }, []);

  //   useEffect(() => {
  //   checkLogin();
  // }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/login");
      return;
    }

    fetchEndpoints();
  }, []);

  const createWebhook = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(`${API_URL}/webhook/create`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      console.log("Complete API Response:", data);

      // console.log("Created Webhook:", data);
      setNewWebhook(data.webhook_url);
      await fetchEndpoints();
    } catch (error) {
      console.log("Error creating webhook:", error);
    }
  };

  const fetchRequests = async (endpointId) => {
    try {
      console.log("Selected Endpoint ID:", endpointId);

      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/webhook/requests/${endpointId}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      console.log("Response Status:", response.status);

      console.log("Selected Endpoint ID:", endpointId);

      const data = await response.json();

      console.log("Request History Data:", data);

      console.log("Fetched endpoints:", data.webhooks);

      setRequests(data.requests);
    } catch (error) {
      console.log("Error fetching requests:", error);
    }
  };
  //feteches req ID,httpmethod,header,body,timestamp
  const fetchRequestDetails = async (requestId) => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(`${API_URL}/webhook/request/${requestId}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      console.log("Individual Request Details:", data);

      setSelectedRequest(data.request);
    } catch (error) {
      console.log("Error fetching request details:", error);
    }
  };

  const fetchSteps = async (requestId) => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/webhook/request/${requestId}/steps`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      console.log("Processing Steps:", data);

      setSteps(data.steps);
    } catch (error) {
      console.log("Error fetching processing steps:", error);
    }
  };

  const replayRequest = async (requestId) => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/webhook/request/${requestId}/replay`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      console.log("Replay Response:", data);

      alert(data.message);

      // ???  await fetchRequests(requests[0]?.endpoint_id);

      const currentRequest = requests.find(
        (request) => request.id === requestId,
      );

      if (currentRequest) {
        await fetchRequests(currentRequest.endpoint_id);
      }
    } catch (error) {
      console.log("Error replaying request:", error);
    }
  };

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <h1 className="text-3xl font-bold text-gray-900">WebhookHub</h1>

      <p className="mt-2 text-gray-600">
        Manage your webhook endpoints and monitor incoming requests.
      </p>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="rounded-lg bg-white p-6 shadow">
          <h2 className="text-xl font-semibold text-gray-800">
            Webhook Endpoints
          </h2>
          {endpoints.map((endpoint) => (
            <div
              key={endpoint.id}
              className="mt-4 rounded border text-black p-4"
            >
              <p>Endpoint ID: {endpoint.id}</p>

              <p>Endpoint Key: {endpoint.endpoint_key}</p>

              <button
                onClick={() => fetchRequests(endpoint.id)}
                className="mt-3 rounded bg-gray-700 px-4 py-2 text-white"
              >
                View Requests
              </button>
            </div>
          ))}

          <button
            onClick={createWebhook}
            className="mt-4 rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            Create Webhook
          </button>

          {newWebhook && (
            <div className="mt-4 rounded border bg-gray-50 p-3">
              <p className="font-semibold text-black">New Webhook URL:</p>
              <p className="break-all text-blue-600">{newWebhook}</p>
            </div>
          )}

          <p className="mt-2 text-gray-500">
            Create and manage your webhook URLs.
          </p>
        </div>

        <div className="rounded-lg bg-white p-6 shadow">
          <h2 className="text-xl font-semibold text-gray-800">
            Request History
          </h2>

          {requests.map((request) => (
            <div
              key={request.id}
              className="mt-4 rounded border p-4 text-black"
            >
              <p>Request ID: {request.id}</p>
              {request.replayed_from ? (
                <p className="text-purple-600 font-semibold">
                  Replayed from Request #{request.replayed_from}
                </p>
              ) : (
                <p className="text-green-600 font-semibold">Original Request</p>
              )}
              <p>Endpoint ID: {request.endpoint_id}</p>
              <p>Method: {request.method}</p>
              <p>Received At: {request.received_at}</p>

              <button
                onClick={() => fetchRequestDetails(request.id)}
                className="mt-3 rounded bg-blue-600 px-4 py-2 text-white"
              >
                View Details
              </button>

              <button
                onClick={() => fetchSteps(request.id)}
                className="mt-3 ml-2 rounded bg-green-600 px-4 py-2 text-white"
              >
                View Timeline
              </button>

              <button
                onClick={() => replayRequest(request.id)}
                className="mt-3 ml-2 rounded bg-purple-600 px-4 py-2 text-white"
              >
                Replay Request
              </button>
            </div>
          ))}

          {steps.length > 0 && (
            <div className="mt-4 rounded-lg border bg-white p-4 text-black">
              <h3 className="text-lg font-semibold">Processing Timeline</h3>

              {steps.map((step) => (
                <div key={step.id} className="mt-3 border-b pb-3">
                  <p className="font-semibold">{step.step_name}</p>
                  <p>Status: {step.status}</p>
                  <p className="text-sm text-gray-500">{step.created_at}</p>
                </div>
              ))}
            </div>
          )}

          {selectedRequest && (
            <div className="mt-4 rounded-lg border bg-gray-50 p-4 text-black">
              <h3 className="text-lg font-semibold">Request Details</h3>

              <p>Request ID: {selectedRequest.id}</p>
              <p>Method: {selectedRequest.method}</p>
              <p>Endpoint ID: {selectedRequest.endpoint_id}</p>
              <p>Received At: {selectedRequest.received_at}</p>

              <h4 className="mt-3 font-semibold">Headers:</h4>
              <pre>{JSON.stringify(safeHeaders, null, 2)}</pre>

              <h4 className="mt-3 font-semibold">Body:</h4>
              <pre>{JSON.stringify(selectedRequest.body, null, 2)}</pre>
            </div>
          )}

          <p className="mt-2 text-gray-500">View incoming webhook requests.</p>
        </div>

        <div className="mt-8">
          <button
            onClick={checkConnection}
            className="rounded bg-blue-600 px-5 py-2 text-white"
          >
            Test Backend Connection
          </button>

          <p className="mt-3 text-gray-700">Backend Status: {message}</p>
        </div>
      </div>
    </main>
  );
}
