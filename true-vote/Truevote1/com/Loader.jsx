import { motion } from "framer-motion";
import { FaVideo } from "react-icons/fa";

export default function Loader() {
  return (
    <div className="flex justify-center items-center h-screen">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
      >
        <FaVideo className="text-pink-500 text-5xl" />
      </motion.div>
    </div>
  );
}
