import React from "react";
import axios from "axios"
import {motion} from "motion/react"
import { FcGoogle } from "react-icons/fc";
import { signInWithPopup } from "firebase/auth";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { setUserData } from "../Redux/userSlice";
import { auth,provider } from "../utils/firebase";
import { serverUrl } from "../App";
import { setAccessToken } from "../services/api";
function Auth() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [isSubmitting, setIsSubmitting] = React.useState(false);
    const popupStartedRef = React.useRef(false);

    React.useEffect(() => {
      const handleWindowFocus = () => {
        // If the popup was closed manually, Firebase can take time to reject.
        // Reset the button when focus returns so the user can try again.
        if (popupStartedRef.current) {
          window.setTimeout(() => {
            setIsSubmitting(false);
            popupStartedRef.current = false;
          }, 300);
        }
      };

      window.addEventListener("focus", handleWindowFocus);

      return () => {
        window.removeEventListener("focus", handleWindowFocus);
      };
    }, []);
    
    const handleGoogleAuth = async()=>{
      if (isSubmitting) return;

      try {
        setIsSubmitting(true);
        popupStartedRef.current = true;

        const  response = await signInWithPopup(auth,provider)
        const User = response.user
        const name = User.displayName
        const email = User.email

        const result = await axios.post(serverUrl + "/api/auth/google",{name,email},{
          withCredentials:true,
        })
        const { accessToken, ...user } = result.data
        setAccessToken(accessToken)
        dispatch(setUserData(user));
        navigate("/");


      } catch (error) {
        console.log(error);
      } finally {
        popupStartedRef.current = false;
        setIsSubmitting(false);
      }

    }





  return (
    <div className="min-h-screen overflow-hidden bg-white text-black px-8">
      
      <motion.header
      initial = {{opacity:0,y:-15}}
      animate = {{opacity:1,y:0}}
      transition= {{duration:1.5}}
        className="max-w-7xl mx-auto mt-8
        rounded-2xl
        bg-black/80 backdrop-blur-xl
        border border-white/10
        px-8 py-6
        shadow-[0_2px_45px_rgba(0,0,0,0.6)]"
      >
        <h1 className="text-2xl font-bold 
        bg-gradient-to-r from-white via-gray-300 to-white 
        bg-clip-text text-transparent">
            ExamNotes AI
        </h1>
        <p className="text-sm text-gray-300 mt-1">
            AI-powered exam-oriented notes & revision
        </p>
        
      </motion.header>
 { /* apply grid in small medium grid col1 and in large grid col2*/ }
      <main className="max-w-7xl mx-auto py-10 grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          
          {/* left content */}
          <motion.div 
          initial = {{opacity:0,x:-60}}
          animate = {{opacity:1,x:0}}
          transition={{duration:0.7}}
          >
            <h1 className="text-5xl lg:text-6xl font-extrabold leading-tight
                        bg-gradient-to-br from-black/90 via-black/60 to-black/90
                          bg-clip-text text-transparent">
                            Unlock Smart <br/> AI Notes

            </h1>
            <motion.button

            onClick={handleGoogleAuth}
            disabled={isSubmitting}
            whileHover={{
                y:-10,
                rotateX:8,
                rotateY:-8,
                scale:isSubmitting ? 1 : 1.07,
                 } }
                
            whileTap={{scale:0.97}}  
            transition={{type:"spring",stiffness:"200",damping:"18"}}   
            
            className="mt-10 px-10 py-3 rounded-xl
            flex items-center gap-3
            bg-gradient-to-br from-black/90 via-black/80 to-black/90 
            border border-white/10
            text-white font-semibold text-lg
            shadow-[0_25px_60px_rgba(0,0,0,0.7)]
            disabled:cursor-not-allowed disabled:opacity-70">
                <FcGoogle size={22}/>
            
              {isSubmitting ? "Opening Google..." : "continue with Google"}
                
                 </motion.button>

            <p className=" mt-6 max-w-xl text-lg
                           bg-gradient-to-br from-gray-700 via-gray-500/80 to-gray-700
                           bg-clip-text text-transparent">
                
                you get <span className="font-semibold">50 Free Credit</span> to create 
                exam notes, project notes, charts, graphs and downlaod clean PDFs - instantly using AI

            </p>
            <p className="mt-4 text-sm text-gray-500">
                Start with 50 free credits • Upgrade anytime for more credits • Instant access
            </p>


            
          </motion.div>

          {/* right content */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            <Feature icon="🎁" title="50 Free Credits" des="Start with 50 credits to generate notes without paying."></Feature>

            <Feature icon="📒" title="Exam Notes" des="High-yield, revision-ready exam oriented notes."></Feature>

            <Feature icon="📂" title="Project Notes" des="Well-structured documentation for assignments & projects"></Feature>

            <Feature icon="📊" title="Charts & Graphs" des="Auto-generated diagrams, charts and flow graphs."></Feature>

            <Feature icon="⬇️" title="Free PDF Downlaod" des="Download clean, printable PDFs "></Feature>

          </div>
          

      </main>

    </div>
  );
}
function Feature({ icon, title, des }) {
  return (
    <motion.div
      whileHover={{ y: -12, rotateX: 8, rotateY: -8, scale: 1.05 }}
      transition={{ type: "spring", stiffness: 200, damping: 13 }}
      className="
        relative rounded-2xl p-6
        bg-gradient-to-br from-black/90 via-black/80 to-black/90
        backdrop-blur-2xl
        border border-white/10
        shadow-[0_30px_80px_rgba(0,0,0,0.7)]
        text-white
      "
      style={{ transformStyle: "preserve-3d" }}
    >
      
      <div
        className="relative z-10"
        style={{ transform: "translateZ(30px)" }}
      >
        <div className="mb-4 text-4xl">{icon}</div>

        <h3 className="text-xl font-bold mb-3">{title}</h3>

        <p className="text-gray-300 leading-relaxed">
          {des} 
        </p>
      </div>
    </motion.div>
  );
}

export default Auth
