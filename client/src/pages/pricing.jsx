import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";
import { serverUrl } from "../App";

function Pricing() {
  const navigate = useNavigate();

  const [selectedPrice, setSelectedPrice] = useState(null);
  const [paying, setPaying] = useState(false);
  const [payingAmount, setPayingAmount] = useState(null);

  const plans = [
    {
      title: "Starter",
      price: "₹99",
      amount: 99,
      credits: "100 Credits",
      features: [
        "Generate concise notes",
        "Basic diagram support",
        "Export to PDF",
      ],
      description: "Perfect for beginners",
      popular: false,
    },
    {
      title: "Pro",
      price: "₹299",
      amount: 299,
      credits: "500 Credits",
      features: [
        "Everything in Starter",
        "Priority generation speed",
        "Advanced diagrams & charts",
        "Revision mode summaries",
      ],
      description: "Most popular choice",
      popular: true,
    },
    {
      title: "Premium",
      price: "₹499",
      amount: 499,
      credits: "1000 Credits",
      features: [
        "Everything in Pro",
        "Unlimited export quality PDFs",
        "Customizable note templates",
        "Dedicated support",
      ],
      description: "Best value for power users",
      popular: false,
    },
  ];

  const handleBuy = async (amount) => {
    try {
      setPaying(true);
      setPayingAmount(amount);

      const result = await axios.post(serverUrl + "/api/credit/order",{amount},
      {withCredentials:true})

      if(result.data.url){
        window.location.href = result.data.url
      }

      setPaying(false)

      // API Call Here
      // const res = await axios.post(...)

      setTimeout(() => {
        setPaying(false);
        setPayingAmount(null);
      }, 2000);
    } catch (error) {
      console.log(error);
      setPaying(false);
      setPayingAmount(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 px-6 py-10 relative">

      <button
        onClick={() => navigate("/")}
        className="flex items-center gap-2 text-gray-600 hover:text-black mb-6"
      >
        ← Back
      </button>

      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10"
      >
        <h1 className="text-3xl font-bold">
          Buy Credits
        </h1>

        <p className="text-gray-600 mt-2">
          Choose a plan that fits your study needs
        </p>
      </motion.div>

      <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto items-stretch">
        {plans.map((plan) => (
          <PricingCard
            key={plan.amount}
            {...plan}
            selectedPrice={selectedPrice}
            setSelectedPrice={setSelectedPrice}
            onBuy={handleBuy}
            paying={paying}
            payingAmount={payingAmount}
          />
        ))}
      </div>
    </div>
  );
}

function PricingCard({
  title,
  price,
  amount,
  credits,
  features,
  description,
  popular,
  selectedPrice,
  setSelectedPrice,
  onBuy,
  paying,
  payingAmount,
}) {
  const isSelected = selectedPrice === amount;
  const isPayingThisCard =
    paying && payingAmount === amount;

  return (
    <motion.div
      onClick={() => setSelectedPrice(amount)}
      whileHover={{ y: -4 }}
      className={`
        relative cursor-pointer
        rounded-xl p-6 bg-white
        border transition
        h-full flex flex-col justify-between

        ${
          isSelected
            ? "border-black shadow-lg"
            : popular
            ? "border-indigo-500"
            : "border-gray-200"
        }
      `}
    >
      {popular && !isSelected && (
        <span className="absolute top-4 right-4 text-xs px-2 py-1 rounded bg-indigo-600 text-white">
          Popular
        </span>
      )}

      {isSelected && (
        <span className="absolute top-4 right-4 text-xs px-2 py-1 rounded bg-black text-white">
          Selected
        </span>
      )}

      <h2 className="text-xl font-semibold">
        {title}
      </h2>

      <p className="text-sm text-gray-500 mt-1">
        {description}
      </p>

      <div className="mt-4 flex-grow">
        <p className="text-3xl font-bold">
          {price}
        </p>

        <p className="text-sm text-indigo-600">
          {credits}
        </p>

        {features && features.length > 0 && (
          <ul className="mt-4 space-y-2 text-sm text-gray-600">
            {features.map((f, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-indigo-600 mt-0.5">✓</span>
                <span>{f}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <button
        disabled={isPayingThisCard}
        onClick={(e) => {
          e.stopPropagation();
          onBuy(amount);
        }}
        className={`
          w-full mt-5 py-2 rounded-lg
          font-medium transition

          ${
            isPayingThisCard
              ? "bg-gray-300 cursor-not-allowed"
              : isSelected
              ? "bg-black text-white"
              : "bg-indigo-600 text-white hover:bg-indigo-700"
          }
        `}
      >
        {isPayingThisCard
          ? "Processing..."
          : "Buy Now"}
      </button>
    </motion.div>
  );
}

export default Pricing;  