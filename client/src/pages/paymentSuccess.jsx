import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { FiCheckCircle } from "react-icons/fi";
import { getCurrentUser } from "../services/api";
import { useDispatch } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import { serverUrl } from "../App";

function PaymentSuccess() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [status, setStatus] = useState("Refreshing your account...");

    useEffect(() => {
        const sessionId = searchParams.get("session_id");
        let timeoutId;

        const refreshCredits = async () => {
            try {
                if (sessionId) {
                    setStatus("Confirming payment with Stripe...");
                    await axios.get(`${serverUrl}/api/credit/confirm`, {
                        params: { session_id: sessionId },
                        withCredentials: true,
                    });
                }

                setStatus("Refreshing your account...");
                await getCurrentUser(dispatch);
            } catch (error) {
                console.log(error);
                setStatus("Unable to refresh credits automatically. Please refresh if needed.");
            }

            timeoutId = setTimeout(() => {
                navigate("/");
            }, 5000);
        };

        refreshCredits();

        return () => {
            if (timeoutId) clearTimeout(timeoutId);
        };
    }, [dispatch, navigate, searchParams]);

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4 gap-4">

            <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 360 }}
                transition={{
                    duration: 0.8,
                    ease: "easeOut",
                }}
                className="text-green-500 text-6xl"
            >
                <FiCheckCircle />
            </motion.div>

            <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-2xl font-bold text-green-600"
            >
                Payment Successful! Credits Added
            </motion.h1>

            <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="text-gray-500 text-sm text-center max-w-md"
            >
                {status}
                <br />
                Redirecting to home page in a few seconds...
            </motion.p>

        </div>
    );
}

export default PaymentSuccess;