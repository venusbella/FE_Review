
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext'; 
import Login from './components/Log';
import Register from './components/Reg';
import ReviewList from './components/ReviewList'; 
import ReviewForm from './components/ReviewForm'; 
import 'bootstrap/dist/css/bootstrap.min.css';


const PrivateRoute = () => {
    const { isAuthenticated } = useAuth();
    return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />; 
};

const App = () => {
    return (
        <AuthProvider> 
            <Router>
                <main className="container my-5"> 
                    <Routes>
                        
                        <Route path="/login" element={<Login />} />
                        <Route path="/registro" element={<Register />} />
                        
                        <Route element={<PrivateRoute />}>
                            <Route path="/" element={<Navigate to="/reseñas" replace />} />
                            <Route path="/reseñas" element={<ReviewList />} /> 
                            <Route path="/reseñas/nueva" element={<ReviewForm />} />
                            <Route path="/reseñas/editar/:id" element={<ReviewForm />} /> 
                        </Route>

                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </main>
            </Router>
        </AuthProvider>
    );
}

export default App;