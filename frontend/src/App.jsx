import AppRoutes from './routes/index.jsx'
import { ToastContainer } from "react-toastify";
import '@ant-design/v5-patch-for-react-19';
import "animate.css";
import { AuthProvider } from './contexts/AuthContext.jsx';

const App = () => {
  return (
    
      <AuthProvider>
        <ToastContainer position="top-right" autoClose={2000} theme="colored" />
        <AppRoutes />
      </AuthProvider>
    
  )
}

export default App
