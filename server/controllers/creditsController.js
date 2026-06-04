import Stripe from "stripe";
import UserModel from "../models/user.model.js";
import { clientUrl } from "../config.js";
import dotenv from "dotenv"
dotenv.config() 

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const CREDIT_MAP = {
    99: 100,
    299: 500,
    499: 1000,
};

// Create Checkout Session
export const createCreditsOrder = async (req, res) => {
    try {
        const userId = req.userId;
        const { amount } = req.body;

        if (!CREDIT_MAP[amount]) {
            return res.status(400).json({
                message: "Invalid credit plan",
            });
        }

        const session = await stripe.checkout.sessions.create({
            mode: "payment",
            payment_method_types: ["card"],

            success_url: `${clientUrl}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${clientUrl}/payment-failed`,

            line_items: [
                {
                    price_data: {
                        currency: "inr",
                        product_data: {
                            name: `${CREDIT_MAP[amount]} Credits`,
                        },
                        unit_amount: amount * 100,
                    },
                    quantity: 1,
                },
            ],

            metadata: {
                userId,
                credits: CREDIT_MAP[amount],
            },
        });

        res.status(200).json({
            url: session.url,
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: "Stripe error",
        });
    }
};

// Stripe Webhook
export const stripeWebhook = async (req, res) => {
    const sig = req.headers["stripe-signature"];

    let event;

    try {
        event = stripe.webhooks.constructEvent(
            req.body,
            sig,
            process.env.STRIPE_WEBHOOK_SECRET
        );
    } catch (error) {
        console.log(
            "❌ Webhook signature error:",
            error.message
        );

        return res.status(400).send("Webhook Error");
    }

    if (event.type === "checkout.session.completed") {
        const session = event.data.object;
        const sessionId = session.id;

        const userId = session.metadata.userId;
        const creditsToAdd = Number(
            session.metadata.credits
        );

        if (!userId || !creditsToAdd) {
            return res.status(400).json({
                message: "Invalid metadata",
            });
        }

        const user = await UserModel.findOneAndUpdate(
            {
                _id: userId,
                processedStripeSessions: { $ne: sessionId },
            },
            {
                $inc: {
                    credits: creditsToAdd,
                },
                $set: {
                    isCreditAvailable: true,
                },
                $push: {
                    processedStripeSessions: sessionId,
                },
            },
            {
                returnDocument: 'after',
            }
        );

        if (user) {
            console.log("Credits Added:", user);
        } else {
            console.log("Webhook ignored: session already processed or user missing", sessionId);
        }
    }

    res.json({
        received: true,
    });
};

export const confirmCheckoutSession = async (req, res) => {
    try {
        const sessionId = req.query.session_id;

        if (!sessionId) {
            return res.status(400).json({
                message: "Missing session_id",
            });
        }

        const session = await stripe.checkout.sessions.retrieve(sessionId);

        if (session.payment_status !== "paid") {
            return res.status(400).json({
                message: "Payment not completed",
            });
        }

        const userId = session.metadata.userId;
        const creditsToAdd = Number(session.metadata.credits);

        if (!userId || !creditsToAdd) {
            return res.status(400).json({
                message: "Invalid metadata",
            });
        }

        const user = await UserModel.findOneAndUpdate(
            {
                _id: userId,
                processedStripeSessions: { $ne: sessionId },
            },
            {
                $inc: {
                    credits: creditsToAdd,
                },
                $set: {
                    isCreditAvailable: true,
                },
                $push: {
                    processedStripeSessions: sessionId,
                },
            },
            {
                returnDocument: 'after',
            }
        );

        if (!user) {
            return res.status(200).json({
                message: "Session already processed or user not found",
            });
        }

        return res.status(200).json({
            message: "Credits updated successfully",
            user,
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Checkout confirmation error",
        });
    }
};