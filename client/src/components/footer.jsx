import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import logo from "../assets/logo.png";
import axios from "axios";
import { serverUrl } from "../App";
import { clearAccessToken } from "../services/api";
import { getAccessToken } from "../services/authTokens";
import { setUserData } from "../Redux/userSlice";
import { signOut } from "firebase/auth";
import { auth } from "../utils/firebase";


function Footer() {
  const navigate = useNavigate();
  const dispatch = useDispatch()
    

  const handleSignOut = async()=>{
        try {
            await Promise.allSettled([
                axios.get(serverUrl+ "/api/auth/logout",{
                    withCredentials:true,
                    headers: getAccessToken()
                        ? { Authorization: `Bearer ${getAccessToken()}` }
                        : {},
                }),
                signOut(auth),
            ])
            clearAccessToken()
            dispatch(setUserData(null));
            navigate("/auth")
            
        } catch (error) {
            console.log(error);
            
        }
    }

  const quickLinks = [
    { name: "Notes", path: "/notes" },
    { name: "History", path: "/history" },
    { name: "Add Credits", path: "/pricing" },
  ];

  const supportLinks = [
    "Sign Out",
    "support@examnotes.com"
  ];

  return (
    <motion.footer
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="
        mx-6 mt-24 mb-6
        rounded-3xl
        border border-white/10
        bg-black
        px-8 py-10
        shadow-[0_25px_60px_rgba(0,0,0,0.6)]
      "
    >
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10">

        {/* Left */}
        <div>
          <div
            onClick={() => navigate("/")}
            className="flex items-center gap-3 mb-4 cursor-pointer"
          >
            <img
              src={logo}
              alt="ExamNotesAI Logo"
              className="h-10 w-10 object-contain"
            />

            <h1 className="text-xl font-bold text-white">
              ExamNotes
              <span className="text-gray-400">AI</span>
            </h1>
          </div>

          <p className="text-gray-400 text-sm leading-relaxed max-w-sm">
            ExamNotes AI helps students generate exam-focused notes,
            revision material, diagrams, and printable PDFs using AI.
          </p>
        </div>

        {/* Center */}
        <div className="md:text-center">
          <h2 className="text-white font-semibold mb-4">
            Quick Links
          </h2>

          <ul className="space-y-3">
            {quickLinks.map((link) => (
              <li
                key={link.name}
                onClick={() => navigate(link.path)}
                className="
                  text-gray-400
                  hover:text-white
                  hover:translate-x-1
                  transition-all
                  duration-200
                  cursor-pointer
                "
              >
                {link.name}
              </li>
            ))}
          </ul>
        </div>

        {/* Right */}
        <div className="md:text-right">
          <h2 className="text-white font-semibold mb-4">
            Support & Account
          </h2>

          <ul className="space-y-3">
            {supportLinks.map((item) => (
              <li
                key={item}
                 onClick={item === "Sign Out" ? handleSignOut : undefined}
                className="
                  text-gray-400
                  hover:text-white
                  hover:translate-x-1
                  transition-all
                  duration-200
                  cursor-pointer
                "
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Bottom */}
      <div className="border-t border-white/10 mt-10 pt-6 text-center">
        <p className="text-xs text-gray-500">
          © {new Date().getFullYear()} ExamNotesAI. All rights reserved.
        </p>
      </div>
    </motion.footer>
  );
}

export default Footer;
